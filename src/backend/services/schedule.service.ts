import * as scheduleRepo from "@/backend/repositories/schedule.repository";
import type {
  CreateScheduleInput,
  DayOfWeekType,
  PaginatedSchedulesResponse,
  ScheduleFilters,
  ScheduleItem,
  ServiceResponse,
  UpdateScheduleInput,
} from "@/backend/types/schedule.types";

function formatMinutes(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60)
    .toString()
    .padStart(2, "0");
  const mins = (totalMinutes % 60).toString().padStart(2, "0");
  return `${hours}:${mins}`;
}

async function checkScheduleConflicts(params: {
  groupId: string;
  teacherId: string;
  roomId: string | null;
  dayOfWeek: DayOfWeekType;
  startMinute: number;
  endMinute: number;
  effectiveFrom: Date;
  effectiveTo: Date | null;
  excludeId?: string;
}): Promise<string | null> {
  const [overlapping, activeStudentIds] = await Promise.all([
    scheduleRepo.findOverlappingSchedules({
      dayOfWeek: params.dayOfWeek,
      startMinute: params.startMinute,
      endMinute: params.endMinute,
      effectiveFrom: params.effectiveFrom,
      effectiveTo: params.effectiveTo,
      excludeId: params.excludeId,
    }),
    scheduleRepo.findActiveStudentIdsInGroup(params.groupId),
  ]);

  const activeStudentSet = new Set(activeStudentIds);

  for (const existing of overlapping) {
    const timeLabel = `${formatMinutes(existing.startMinute)}–${formatMinutes(existing.endMinute)} on ${params.dayOfWeek}`;

    if (existing.teacherId === params.teacherId) {
      return `Teacher already has "${existing.group.name}" from ${timeLabel}`;
    }

    if (params.roomId && existing.roomId === params.roomId) {
      return `Room "${existing.room?.name}" is already booked by "${existing.group.name}" from ${timeLabel}`;
    }

    if (existing.groupId === params.groupId) {
      return `This group already has a lesson scheduled from ${timeLabel}`;
    }

    const conflictedEnrollment = existing.group.enrollments.find((e) =>
      activeStudentSet.has(e.studentId),
    );
    if (conflictedEnrollment) {
      const { firstName, lastName } = conflictedEnrollment.student.user;
      return `Student ${firstName} ${lastName} already has "${existing.group.name}" from ${timeLabel}`;
    }
  }

  return null;
}

export async function getAllSchedules(
  filters: ScheduleFilters = {},
): Promise<ServiceResponse<PaginatedSchedulesResponse>> {
  const page = Math.max(1, Math.floor(Number(filters.page) || 1));
  const limit = Math.min(
    200,
    Math.max(1, Math.floor(Number(filters.limit) || 100)),
  );
  const skip = (page - 1) * limit;

  const { schedules, total } = await scheduleRepo.findManyPaginated({
    skip,
    take: limit,
    dayOfWeek: filters.dayOfWeek,
    groupId: filters.groupId,
    teacherId: filters.teacherId,
    roomId: filters.roomId,
    isActive: filters.isActive,
    sortBy: filters.sortBy || "dayOfWeek",
    sortOrder: filters.sortOrder || "asc",
  });

  return {
    success: true,
    statusCode: 200,
    data: { data: schedules, total },
  };
}

export async function createSchedules(
  data: CreateScheduleInput,
): Promise<ServiceResponse<ScheduleItem[]>> {
  const days = Array.from(new Set(data.daysOfWeek || []));
  if (days.length === 0) {
    return {
      success: false,
      statusCode: 400,
      error: "Select at least one day of the week",
    };
  }

  if (
    data.startMinute < 0 ||
    data.endMinute > 1440 ||
    data.startMinute >= data.endMinute
  ) {
    return {
      success: false,
      statusCode: 400,
      error: "End time must be after start time",
    };
  }

  const roomId = data.roomId?.trim() || null;
  const refs = await scheduleRepo.verifyReferences({
    groupId: data.groupId,
    teacherId: data.teacherId,
    roomId,
  });

  if (!refs.hasGroup) {
    return { success: false, statusCode: 404, error: "Group not found" };
  }
  if (!refs.hasTeacher) {
    return { success: false, statusCode: 404, error: "Teacher not found" };
  }
  if (!refs.hasRoom) {
    return { success: false, statusCode: 404, error: "Room not found" };
  }

  const effectiveFrom = data.effectiveFrom
    ? new Date(data.effectiveFrom)
    : new Date();
  const effectiveTo = data.effectiveTo ? new Date(data.effectiveTo) : null;

  if (effectiveTo && effectiveTo < effectiveFrom) {
    return {
      success: false,
      statusCode: 400,
      error: "Effective end date must be after start date",
    };
  }

  const isActive = data.isActive ?? true;

  if (isActive) {
    for (const dayOfWeek of days) {
      const conflict = await checkScheduleConflicts({
        groupId: data.groupId,
        teacherId: data.teacherId,
        roomId,
        dayOfWeek,
        startMinute: data.startMinute,
        endMinute: data.endMinute,
        effectiveFrom,
        effectiveTo,
      });

      if (conflict) {
        return { success: false, statusCode: 409, error: conflict };
      }
    }
  }

  const created = await scheduleRepo.createSchedulesBatch(
    days.map((dayOfWeek) => ({
      groupId: data.groupId,
      teacherId: data.teacherId,
      roomId,
      dayOfWeek,
      startMinute: data.startMinute,
      endMinute: data.endMinute,
      effectiveFrom,
      effectiveTo,
      isActive,
    })),
  );

  return {
    success: true,
    statusCode: 201,
    message: "Schedule created successfully",
    data: created,
  };
}

export async function updateSchedule(
  id: string,
  data: UpdateScheduleInput,
): Promise<ServiceResponse<ScheduleItem>> {
  const existing = await scheduleRepo.findScheduleById(id);
  if (!existing) {
    return { success: false, statusCode: 404, error: "Schedule not found" };
  }

  const nextGroupId = data.groupId ?? existing.groupId;
  const nextTeacherId = data.teacherId ?? existing.teacherId;
  const nextRoomId =
    data.roomId === undefined ? existing.roomId : data.roomId?.trim() || null;
  const nextDay = data.dayOfWeek ?? existing.dayOfWeek;
  const nextStart = data.startMinute ?? existing.startMinute;
  const nextEnd = data.endMinute ?? existing.endMinute;
  const nextFrom = data.effectiveFrom
    ? new Date(data.effectiveFrom)
    : existing.effectiveFrom;
  const nextTo =
    data.effectiveTo === undefined
      ? existing.effectiveTo
      : data.effectiveTo
        ? new Date(data.effectiveTo)
        : null;
  const nextActive = data.isActive ?? existing.isActive;

  if (nextStart < 0 || nextEnd > 1440 || nextStart >= nextEnd) {
    return {
      success: false,
      statusCode: 400,
      error: "End time must be after start time",
    };
  }

  if (nextTo && nextTo < nextFrom) {
    return {
      success: false,
      statusCode: 400,
      error: "Effective end date must be after start date",
    };
  }

  const refs = await scheduleRepo.verifyReferences({
    groupId: nextGroupId,
    teacherId: nextTeacherId,
    roomId: nextRoomId,
  });
  if (!refs.hasGroup)
    return { success: false, statusCode: 404, error: "Group not found" };
  if (!refs.hasTeacher)
    return { success: false, statusCode: 404, error: "Teacher not found" };
  if (!refs.hasRoom)
    return { success: false, statusCode: 404, error: "Room not found" };

  if (nextActive) {
    const conflict = await checkScheduleConflicts({
      groupId: nextGroupId,
      teacherId: nextTeacherId,
      roomId: nextRoomId,
      dayOfWeek: nextDay,
      startMinute: nextStart,
      endMinute: nextEnd,
      effectiveFrom: nextFrom,
      effectiveTo: nextTo,
      excludeId: id,
    });

    if (conflict) {
      return { success: false, statusCode: 409, error: conflict };
    }
  }

  const updated = await scheduleRepo.updateScheduleRecord(id, {
    groupId: nextGroupId,
    teacherId: nextTeacherId,
    roomId: nextRoomId,
    dayOfWeek: nextDay,
    startMinute: nextStart,
    endMinute: nextEnd,
    effectiveFrom: nextFrom,
    effectiveTo: nextTo,
    isActive: nextActive,
  });

  return {
    success: true,
    statusCode: 200,
    message: "Schedule updated successfully",
    data: updated,
  };
}

export async function deleteSchedule(
  id: string,
): Promise<ServiceResponse<{ id: string }>> {
  const existing = await scheduleRepo.findScheduleById(id);
  if (!existing) {
    return { success: false, statusCode: 404, error: "Schedule not found" };
  }

  await scheduleRepo.deleteScheduleRecord(id);

  return {
    success: true,
    statusCode: 200,
    message: "Schedule deleted successfully",
    data: { id },
  };
}
