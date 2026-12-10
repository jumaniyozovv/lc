import { DayOfWeek, Prisma, type AttendanceStatus } from "@prisma/client";
import { prisma } from "@/backend/lib/prisma";
import type {
  AttendanceSummaryCounts,
  DailyClassItem,
  SessionDetailData,
  SessionHistoryItem,
  SessionStudentRow,
} from "@/backend/types/attendance.types";

const DAYS_BY_UTC_INDEX: DayOfWeek[] = [
  "SUNDAY",
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
];

export function getDayOfWeekFromDateString(dateStr: string): DayOfWeek {
  const [year, month, day] = dateStr.split("-").map(Number);
  const utcDay = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  return DAYS_BY_UTC_INDEX[utcDay];
}

export function toDateOnlyUtc(dateStr: string): Date {
  const [year, month, day] = dateStr.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

export function getLocalDayBounds(
  dateStr: string,
  tzOffsetMinutes = 0,
): { dayStart: Date; dayEnd: Date } {
  const [year, month, day] = dateStr.split("-").map(Number);
  const offsetMs = tzOffsetMinutes * 60_000;
  const dayStart = new Date(
    Date.UTC(year, month - 1, day, 0, 0, 0, 0) + offsetMs,
  );
  const dayEnd = new Date(
    Date.UTC(year, month - 1, day, 23, 59, 59, 999) + offsetMs,
  );
  return { dayStart, dayEnd };
}

export function buildScheduledTimestamps(
  dateStr: string,
  startMinute: number,
  endMinute: number,
  tzOffsetMinutes = 0,
): { startsAt: Date; endsAt: Date } {
  const [year, month, day] = dateStr.split("-").map(Number);
  const baseMs =
    Date.UTC(year, month - 1, day, 0, 0, 0, 0) + tzOffsetMinutes * 60_000;
  return {
    startsAt: new Date(baseMs + startMinute * 60_000),
    endsAt: new Date(baseMs + endMinute * 60_000),
  };
}

function getMinuteOfDay(date: Date, tzOffsetMinutes = 0): number {
  const shifted = new Date(date.getTime() - tzOffsetMinutes * 60_000);
  return shifted.getUTCHours() * 60 + shifted.getUTCMinutes();
}

function summarizeAttendances(
  totalStudents: number,
  attendances: Array<{ status: AttendanceStatus }>,
): AttendanceSummaryCounts {
  let presentCount = 0;
  let absentCount = 0;
  let lateCount = 0;
  let excusedCount = 0;

  for (const row of attendances) {
    if (row.status === "PRESENT") presentCount += 1;
    else if (row.status === "ABSENT") absentCount += 1;
    else if (row.status === "LATE") lateCount += 1;
    else if (row.status === "EXCUSED") excusedCount += 1;
  }

  return {
    totalStudents,
    markedCount: attendances.length,
    presentCount,
    absentCount,
    lateCount,
    excusedCount,
  };
}

export async function findTeacherByUserId(userId: string) {
  return prisma.teacher.findUnique({
    where: { userId },
    select: { id: true, userId: true },
  });
}

export async function findScheduleById(id: string) {
  return prisma.schedule.findUnique({
    where: { id },
    select: {
      id: true,
      groupId: true,
      teacherId: true,
      roomId: true,
      dayOfWeek: true,
      startMinute: true,
      endMinute: true,
      isActive: true,
      effectiveFrom: true,
      effectiveTo: true,
    },
  });
}

export async function findGroupForSession(groupId: string) {
  return prisma.group.findUnique({
    where: { id: groupId },
    select: {
      id: true,
      name: true,
      teacherId: true,
    },
  });
}

export async function findDailyClasses(params: {
  date: string;
  groupId?: string;
  teacherId?: string;
  tzOffsetMinutes?: number;
}): Promise<DailyClassItem[]> {
  const { date, groupId, teacherId, tzOffsetMinutes = 0 } = params;
  const dayOfWeek = getDayOfWeekFromDateString(date);
  const dateOnly = toDateOnlyUtc(date);
  const { dayStart, dayEnd } = getLocalDayBounds(date, tzOffsetMinutes);

  const [schedules, sessions] = await Promise.all([
    prisma.schedule.findMany({
      where: {
        isActive: true,
        dayOfWeek,
        effectiveFrom: { lte: dateOnly },
        OR: [{ effectiveTo: null }, { effectiveTo: { gte: dateOnly } }],
        ...(groupId ? { groupId } : {}),
        ...(teacherId ? { teacherId } : {}),
      },
      orderBy: { startMinute: "asc" },
      select: {
        id: true,
        dayOfWeek: true,
        startMinute: true,
        endMinute: true,
        group: {
          select: {
            id: true,
            name: true,
            subject: { select: { name: true } },
            _count: {
              select: {
                enrollments: { where: { status: "ACTIVE" } },
              },
            },
          },
        },
        teacher: {
          select: {
            id: true,
            user: { select: { firstName: true, lastName: true } },
          },
        },
        room: {
          select: { id: true, name: true },
        },
      },
    }),
    prisma.lessonSession.findMany({
      where: {
        startsAt: { gte: dayStart, lte: dayEnd },
        ...(groupId ? { groupId } : {}),
        ...(teacherId ? { teacherId } : {}),
      },
      orderBy: { startsAt: "asc" },
      select: {
        id: true,
        scheduleId: true,
        startsAt: true,
        endsAt: true,
        notes: true,
        group: {
          select: {
            id: true,
            name: true,
            subject: { select: { name: true } },
            _count: {
              select: {
                enrollments: { where: { status: "ACTIVE" } },
              },
            },
          },
        },
        teacher: {
          select: {
            id: true,
            user: { select: { firstName: true, lastName: true } },
          },
        },
        schedule: {
          select: {
            room: { select: { id: true, name: true } },
          },
        },
        attendances: {
          select: { status: true },
        },
      },
    }),
  ]);

  const sessionByScheduleId = new Map<string, (typeof sessions)[number]>();
  const extraSessions: Array<(typeof sessions)[number]> = [];

  for (const session of sessions) {
    if (session.scheduleId) {
      sessionByScheduleId.set(session.scheduleId, session);
    } else {
      extraSessions.push(session);
    }
  }

  const items: DailyClassItem[] = schedules.map((sch) => {
    const existingSession = sessionByScheduleId.get(sch.id);
    const fallbackTimes = buildScheduledTimestamps(
      date,
      sch.startMinute,
      sch.endMinute,
      tzOffsetMinutes,
    );
    const activeCount = sch.group._count.enrollments;

    return {
      key: existingSession
        ? `session:${existingSession.id}`
        : `schedule:${sch.id}:${date}`,
      source: "SCHEDULED",
      scheduleId: sch.id,
      sessionId: existingSession?.id ?? null,
      date,
      dayOfWeek: sch.dayOfWeek,
      startMinute: sch.startMinute,
      endMinute: sch.endMinute,
      startsAt: (
        existingSession?.startsAt ?? fallbackTimes.startsAt
      ).toISOString(),
      endsAt: (existingSession?.endsAt ?? fallbackTimes.endsAt).toISOString(),
      notes: existingSession?.notes ?? null,
      group: {
        id: sch.group.id,
        name: sch.group.name,
        subjectName: sch.group.subject.name,
      },
      teacher: {
        id: sch.teacher.id,
        firstName: sch.teacher.user.firstName,
        lastName: sch.teacher.user.lastName,
      },
      room: sch.room,
      summary: summarizeAttendances(
        activeCount,
        existingSession?.attendances ?? [],
      ),
    };
  });

  for (const session of extraSessions) {
    const activeCount = session.group._count.enrollments;
    items.push({
      key: `session:${session.id}`,
      source: "EXTRA",
      scheduleId: null,
      sessionId: session.id,
      date,
      dayOfWeek,
      startMinute: getMinuteOfDay(session.startsAt, tzOffsetMinutes),
      endMinute: getMinuteOfDay(session.endsAt, tzOffsetMinutes),
      startsAt: session.startsAt.toISOString(),
      endsAt: session.endsAt.toISOString(),
      notes: session.notes,
      group: {
        id: session.group.id,
        name: session.group.name,
        subjectName: session.group.subject.name,
      },
      teacher: {
        id: session.teacher.id,
        firstName: session.teacher.user.firstName,
        lastName: session.teacher.user.lastName,
      },
      room: session.schedule?.room ?? null,
      summary: summarizeAttendances(activeCount, session.attendances),
    });
  }

  return items.sort((a, b) => a.startMinute - b.startMinute);
}

export async function findSessionByScheduleAndDate(
  scheduleId: string,
  dayStart: Date,
  dayEnd: Date,
) {
  return prisma.lessonSession.findFirst({
    where: {
      scheduleId,
      startsAt: { gte: dayStart, lte: dayEnd },
    },
    select: { id: true },
  });
}

export async function createLessonSessionRecord(data: {
  groupId: string;
  teacherId: string;
  scheduleId: string | null;
  startsAt: Date;
  endsAt: Date;
  notes: string | null;
  createdById: string;
}) {
  return prisma.lessonSession.create({
    data,
    select: { id: true },
  });
}

export async function findSessionBasicById(id: string) {
  return prisma.lessonSession.findUnique({
    where: { id },
    select: {
      id: true,
      groupId: true,
      teacherId: true,
      scheduleId: true,
    },
  });
}

export async function findSessionDetailById(
  id: string,
): Promise<SessionDetailData | null> {
  const session = await prisma.lessonSession.findUnique({
    where: { id },
    select: {
      id: true,
      scheduleId: true,
      startsAt: true,
      endsAt: true,
      notes: true,
      group: {
        select: {
          id: true,
          name: true,
          subject: { select: { name: true } },
          enrollments: {
            orderBy: [
              { student: { user: { firstName: "asc" } } },
              { student: { user: { lastName: "asc" } } },
            ],
            select: {
              status: true,
              student: {
                select: {
                  id: true,
                  user: {
                    select: {
                      id: true,
                      firstName: true,
                      lastName: true,
                      phone: true,
                    },
                  },
                },
              },
            },
          },
        },
      },
      teacher: {
        select: {
          id: true,
          user: { select: { firstName: true, lastName: true } },
        },
      },
      schedule: {
        select: {
          room: { select: { id: true, name: true } },
        },
      },
      attendances: {
        select: {
          id: true,
          studentId: true,
          status: true,
          note: true,
          updatedAt: true,
          student: {
            select: {
              id: true,
              user: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
                  phone: true,
                },
              },
            },
          },
          markedBy: {
            select: { id: true, firstName: true, lastName: true },
          },
        },
      },
    },
  });

  if (!session) return null;

  const attendanceByStudentId = new Map(
    session.attendances.map((a) => [a.studentId, a]),
  );

  const studentRowsMap = new Map<string, SessionStudentRow>();

  for (const enrollment of session.group.enrollments) {
    const att = attendanceByStudentId.get(enrollment.student.id);
    if (enrollment.status !== "ACTIVE" && !att) continue;

    studentRowsMap.set(enrollment.student.id, {
      studentId: enrollment.student.id,
      userId: enrollment.student.user.id,
      firstName: enrollment.student.user.firstName,
      lastName: enrollment.student.user.lastName,
      phone: enrollment.student.user.phone,
      enrollmentStatus: enrollment.status,
      attendance: att
        ? {
            id: att.id,
            status: att.status,
            note: att.note,
            updatedAt: att.updatedAt.toISOString(),
            markedBy: att.markedBy,
          }
        : null,
    });
  }

  for (const att of session.attendances) {
    if (!studentRowsMap.has(att.studentId)) {
      studentRowsMap.set(att.studentId, {
        studentId: att.studentId,
        userId: att.student.user.id,
        firstName: att.student.user.firstName,
        lastName: att.student.user.lastName,
        phone: att.student.user.phone,
        enrollmentStatus: "WITHDRAWN",
        attendance: {
          id: att.id,
          status: att.status,
          note: att.note,
          updatedAt: att.updatedAt.toISOString(),
          markedBy: att.markedBy,
        },
      });
    }
  }

  const students = Array.from(studentRowsMap.values()).sort((a, b) =>
    `${a.firstName} ${a.lastName}`.localeCompare(
      `${b.firstName} ${b.lastName}`,
    ),
  );

  return {
    id: session.id,
    scheduleId: session.scheduleId,
    startsAt: session.startsAt.toISOString(),
    endsAt: session.endsAt.toISOString(),
    notes: session.notes,
    group: {
      id: session.group.id,
      name: session.group.name,
      subjectName: session.group.subject.name,
    },
    teacher: {
      id: session.teacher.id,
      firstName: session.teacher.user.firstName,
      lastName: session.teacher.user.lastName,
    },
    room: session.schedule?.room ?? null,
    summary: summarizeAttendances(students.length, session.attendances),
    students,
  };
}

export async function findEligibleStudentIdsForSession(
  sessionId: string,
  groupId: string,
): Promise<Set<string>> {
  const [enrollments, existingAttendances] = await Promise.all([
    prisma.enrollment.findMany({
      where: { groupId, status: "ACTIVE" },
      select: { studentId: true },
    }),
    prisma.attendance.findMany({
      where: { sessionId },
      select: { studentId: true },
    }),
  ]);

  const ids = new Set<string>();
  for (const e of enrollments) ids.add(e.studentId);
  for (const a of existingAttendances) ids.add(a.studentId);
  return ids;
}

export async function saveSessionAttendanceRecords(params: {
  sessionId: string;
  markedById: string;
  notes?: string | null;
  records: Array<{
    studentId: string;
    status: AttendanceStatus;
    note: string | null;
  }>;
}): Promise<void> {
  await prisma.$transaction(async (tx) => {
    if (params.notes !== undefined) {
      await tx.lessonSession.update({
        where: { id: params.sessionId },
        data: { notes: params.notes },
      });
    }

    for (const rec of params.records) {
      await tx.attendance.upsert({
        where: {
          studentId_sessionId: {
            studentId: rec.studentId,
            sessionId: params.sessionId,
          },
        },
        update: {
          status: rec.status,
          note: rec.note,
          markedById: params.markedById,
        },
        create: {
          sessionId: params.sessionId,
          studentId: rec.studentId,
          status: rec.status,
          note: rec.note,
          markedById: params.markedById,
        },
      });
    }
  });
}

export async function findSessionHistory(params: {
  groupId?: string;
  teacherId?: string;
  from?: Date;
  to?: Date;
  page: number;
  limit: number;
}): Promise<{ data: SessionHistoryItem[]; total: number }> {
  const where: Prisma.LessonSessionWhereInput = {
    ...(params.groupId ? { groupId: params.groupId } : {}),
    ...(params.teacherId ? { teacherId: params.teacherId } : {}),
    ...(params.from || params.to
      ? {
          startsAt: {
            ...(params.from ? { gte: params.from } : {}),
            ...(params.to ? { lte: params.to } : {}),
          },
        }
      : {}),
  };

  const [rows, total] = await Promise.all([
    prisma.lessonSession.findMany({
      where,
      skip: (params.page - 1) * params.limit,
      take: params.limit,
      orderBy: { startsAt: "desc" },
      select: {
        id: true,
        scheduleId: true,
        startsAt: true,
        endsAt: true,
        notes: true,
        group: {
          select: {
            id: true,
            name: true,
            subject: { select: { name: true } },
            _count: {
              select: {
                enrollments: { where: { status: "ACTIVE" } },
              },
            },
          },
        },
        teacher: {
          select: {
            id: true,
            user: { select: { firstName: true, lastName: true } },
          },
        },
        schedule: {
          select: {
            room: { select: { id: true, name: true } },
          },
        },
        attendances: {
          select: { status: true },
        },
      },
    }),
    prisma.lessonSession.count({ where }),
  ]);

  const data: SessionHistoryItem[] = rows.map((row) => ({
    id: row.id,
    scheduleId: row.scheduleId,
    startsAt: row.startsAt.toISOString(),
    endsAt: row.endsAt.toISOString(),
    notes: row.notes,
    group: {
      id: row.group.id,
      name: row.group.name,
      subjectName: row.group.subject.name,
    },
    teacher: {
      id: row.teacher.id,
      firstName: row.teacher.user.firstName,
      lastName: row.teacher.user.lastName,
    },
    room: row.schedule?.room ?? null,
    summary: summarizeAttendances(
      row.group._count.enrollments,
      row.attendances,
    ),
  }));

  return { data, total };
}

export async function deleteLessonSessionRecord(id: string): Promise<void> {
  await prisma.lessonSession.delete({ where: { id } });
}
