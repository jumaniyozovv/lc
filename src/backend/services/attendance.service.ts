import { AttendanceStatus } from "@prisma/client";
import * as attendanceRepo from "@/backend/repositories/attendance.repository";
import type {
  AuthActor,
  DailyClassItem,
  ListDailyClassesParams,
  ListSessionHistoryParams,
  OpenOrCreateSessionInput,
  SaveAttendanceInput,
  ServiceResponse,
  SessionDetailData,
  SessionHistoryItem,
} from "@/backend/types/attendance.types";

const DATE_REGEX = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

function getTodayDateString(): string {
  return new Date().toISOString().slice(0, 10);
}

async function resolveTeacherScope(
  actor: AuthActor,
  requestedTeacherId?: string,
): Promise<{ teacherId?: string; error?: ServiceResponse<never> }> {
  if (actor.role !== "TEACHER") {
    return { teacherId: requestedTeacherId || undefined };
  }

  const teacher = await attendanceRepo.findTeacherByUserId(actor.userId);
  if (!teacher) {
    return {
      error: {
        success: false,
        statusCode: 403,
        error: "Teacher profile not found",
      },
    };
  }

  return { teacherId: teacher.id };
}

export async function listDailyClasses(
  actor: AuthActor,
  params: ListDailyClassesParams,
): Promise<ServiceResponse<DailyClassItem[]>> {
  const date = params.date || getTodayDateString();
  if (!DATE_REGEX.test(date)) {
    return {
      success: false,
      statusCode: 400,
      error: "Invalid date format. Expected YYYY-MM-DD",
    };
  }

  const scope = await resolveTeacherScope(actor, params.teacherId);
  if (scope.error) return scope.error;

  const items = await attendanceRepo.findDailyClasses({
    date,
    groupId: params.groupId || undefined,
    teacherId: scope.teacherId,
    tzOffsetMinutes: params.tzOffsetMinutes ?? 0,
  });

  return {
    success: true,
    statusCode: 200,
    data: items,
  };
}

export async function openOrCreateSession(
  actor: AuthActor,
  input: OpenOrCreateSessionInput,
): Promise<ServiceResponse<SessionDetailData>> {
  const scope = await resolveTeacherScope(actor, input.teacherId);
  if (scope.error) return scope.error;

  // Mode 1: Open (or lazily create) a session from a recurring Schedule
  if (input.scheduleId) {
    const date = input.date || getTodayDateString();
    if (!DATE_REGEX.test(date)) {
      return {
        success: false,
        statusCode: 400,
        error: "Invalid date format. Expected YYYY-MM-DD",
      };
    }

    const schedule = await attendanceRepo.findScheduleById(input.scheduleId);
    if (!schedule) {
      return { success: false, statusCode: 404, error: "Schedule not found" };
    }

    if (actor.role === "TEACHER" && schedule.teacherId !== scope.teacherId) {
      return {
        success: false,
        statusCode: 403,
        error: "You can only take attendance for your own classes",
      };
    }

    const tzOffset = input.tzOffsetMinutes ?? 0;
    const { dayStart, dayEnd } = attendanceRepo.getLocalDayBounds(
      date,
      tzOffset,
    );

    const existing = await attendanceRepo.findSessionByScheduleAndDate(
      schedule.id,
      dayStart,
      dayEnd,
    );

    if (existing) {
      const detail = await attendanceRepo.findSessionDetailById(existing.id);
      return { success: true, statusCode: 200, data: detail! };
    }

    const timestamps = attendanceRepo.buildScheduledTimestamps(
      date,
      schedule.startMinute,
      schedule.endMinute,
      tzOffset,
    );

    const created = await attendanceRepo.createLessonSessionRecord({
      groupId: schedule.groupId,
      teacherId: schedule.teacherId,
      scheduleId: schedule.id,
      startsAt: timestamps.startsAt,
      endsAt: timestamps.endsAt,
      notes: input.notes?.trim() || null,
      createdById: actor.userId,
    });

    const detail = await attendanceRepo.findSessionDetailById(created.id);
    return {
      success: true,
      statusCode: 201,
      message: "Session opened successfully",
      data: detail!,
    };
  }

  // Mode 2: Create an ad-hoc / extra session
  if (!input.groupId || !input.startsAt || !input.endsAt) {
    return {
      success: false,
      statusCode: 400,
      error: "groupId, startsAt, and endsAt are required for an extra session",
    };
  }

  const group = await attendanceRepo.findGroupForSession(input.groupId);
  if (!group) {
    return { success: false, statusCode: 404, error: "Group not found" };
  }

  const teacherId =
    actor.role === "TEACHER"
      ? scope.teacherId!
      : input.teacherId || group.teacherId;

  if (!teacherId) {
    return {
      success: false,
      statusCode: 400,
      error: "A teacher must be assigned to create a session",
    };
  }

  if (
    actor.role === "TEACHER" &&
    group.teacherId &&
    group.teacherId !== scope.teacherId
  ) {
    return {
      success: false,
      statusCode: 403,
      error: "You can only create sessions for your own groups",
    };
  }

  const startsAt = new Date(input.startsAt);
  const endsAt = new Date(input.endsAt);
  if (Number.isNaN(startsAt.getTime()) || Number.isNaN(endsAt.getTime())) {
    return { success: false, statusCode: 400, error: "Invalid session time" };
  }

  if (endsAt <= startsAt) {
    return {
      success: false,
      statusCode: 400,
      error: "End time must be after start time",
    };
  }

  const created = await attendanceRepo.createLessonSessionRecord({
    groupId: group.id,
    teacherId,
    scheduleId: null,
    startsAt,
    endsAt,
    notes: input.notes?.trim() || null,
    createdById: actor.userId,
  });

  const detail = await attendanceRepo.findSessionDetailById(created.id);
  return {
    success: true,
    statusCode: 201,
    message: "Extra session created successfully",
    data: detail!,
  };
}

export async function getSessionDetail(
  actor: AuthActor,
  sessionId: string,
): Promise<ServiceResponse<SessionDetailData>> {
  const detail = await attendanceRepo.findSessionDetailById(sessionId);
  if (!detail) {
    return {
      success: false,
      statusCode: 404,
      error: "Lesson session not found",
    };
  }

  if (actor.role === "TEACHER") {
    const scope = await resolveTeacherScope(actor);
    if (scope.error) return scope.error;
    if (detail.teacher.id !== scope.teacherId) {
      return { success: false, statusCode: 403, error: "Forbidden" };
    }
  }

  return { success: true, statusCode: 200, data: detail };
}

export async function saveSessionAttendance(
  actor: AuthActor,
  sessionId: string,
  input: SaveAttendanceInput,
): Promise<ServiceResponse<SessionDetailData>> {
  const session = await attendanceRepo.findSessionBasicById(sessionId);
  if (!session) {
    return {
      success: false,
      statusCode: 404,
      error: "Lesson session not found",
    };
  }

  if (actor.role === "TEACHER") {
    const scope = await resolveTeacherScope(actor);
    if (scope.error) return scope.error;
    if (session.teacherId !== scope.teacherId) {
      return {
        success: false,
        statusCode: 403,
        error: "You can only mark attendance for your own sessions",
      };
    }
  }

  const eligibleIds = await attendanceRepo.findEligibleStudentIdsForSession(
    session.id,
    session.groupId,
  );

  const validStatuses = new Set(Object.values(AttendanceStatus));
  for (const rec of input.records) {
    if (!eligibleIds.has(rec.studentId)) {
      return {
        success: false,
        statusCode: 400,
        error: `Student ${rec.studentId} is not enrolled in this group`,
      };
    }
    if (!validStatuses.has(rec.status)) {
      return {
        success: false,
        statusCode: 400,
        error: `Invalid attendance status: ${rec.status}`,
      };
    }
  }

  await attendanceRepo.saveSessionAttendanceRecords({
    sessionId: session.id,
    markedById: actor.userId,
    notes: input.notes !== undefined ? input.notes?.trim() || null : undefined,
    records: input.records.map((r) => ({
      studentId: r.studentId,
      status: r.status,
      note: r.note?.trim() || null,
    })),
  });

  const updated = await attendanceRepo.findSessionDetailById(session.id);
  return {
    success: true,
    statusCode: 200,
    message: "Attendance saved successfully",
    data: updated!,
  };
}

export async function listSessionHistory(
  actor: AuthActor,
  params: ListSessionHistoryParams,
): Promise<ServiceResponse<{ data: SessionHistoryItem[]; total: number }>> {
  const scope = await resolveTeacherScope(actor, params.teacherId);
  if (scope.error) return scope.error;

  const page = Math.max(1, params.page ?? 1);
  const limit = Math.max(1, Math.min(100, params.limit ?? 10));

  const from = params.from ? new Date(params.from) : undefined;
  const to = params.to ? new Date(params.to) : undefined;
  if (
    (from && Number.isNaN(from.getTime())) ||
    (to && Number.isNaN(to.getTime()))
  ) {
    return { success: false, statusCode: 400, error: "Invalid date range" };
  }

  const result = await attendanceRepo.findSessionHistory({
    groupId: params.groupId || undefined,
    teacherId: scope.teacherId,
    from,
    to,
    page,
    limit,
  });

  return { success: true, statusCode: 200, data: result };
}

export async function deleteSession(
  actor: AuthActor,
  sessionId: string,
): Promise<ServiceResponse<null>> {
  const session = await attendanceRepo.findSessionBasicById(sessionId);
  if (!session) {
    return {
      success: false,
      statusCode: 404,
      error: "Lesson session not found",
    };
  }

  if (actor.role === "TEACHER") {
    const scope = await resolveTeacherScope(actor);
    if (scope.error) return scope.error;
    if (session.teacherId !== scope.teacherId) {
      return { success: false, statusCode: 403, error: "Forbidden" };
    }
  }

  await attendanceRepo.deleteLessonSessionRecord(session.id);
  return {
    success: true,
    statusCode: 200,
    message: "Session deleted successfully",
    data: null,
  };
}
