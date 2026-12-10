import { Prisma } from "@prisma/client";
import { prisma } from "@/backend/lib/prisma";
import type {
  DayOfWeekType,
  ScheduleSortField,
  SortOrder,
} from "@/backend/types/schedule.types";

const scheduleInclude = {
  group: {
    select: {
      id: true,
      name: true,
      code: true,
      subject: {
        select: { id: true, name: true },
      },
    },
  },
  teacher: {
    select: {
      id: true,
      user: {
        select: { id: true, firstName: true, lastName: true },
      },
    },
  },
  room: {
    select: {
      id: true,
      name: true,
      location: true,
    },
  },
} satisfies Prisma.ScheduleInclude;

export interface ScheduleRepoListParams {
  skip: number;
  take: number;
  dayOfWeek?: DayOfWeekType;
  groupId?: string;
  teacherId?: string;
  roomId?: string;
  isActive?: boolean;
  sortBy: ScheduleSortField;
  sortOrder: SortOrder;
}

function buildWhereClause(
  params: Omit<
    ScheduleRepoListParams,
    "skip" | "take" | "sortBy" | "sortOrder"
  >,
): Prisma.ScheduleWhereInput {
  return {
    ...(params.dayOfWeek && { dayOfWeek: params.dayOfWeek }),
    ...(params.groupId && { groupId: params.groupId }),
    ...(params.teacherId && { teacherId: params.teacherId }),
    ...(params.roomId && { roomId: params.roomId }),
    ...(params.isActive !== undefined && { isActive: params.isActive }),
  };
}

export async function findManyPaginated(params: ScheduleRepoListParams) {
  const where = buildWhereClause(params);

  const [schedules, total] = await Promise.all([
    prisma.schedule.findMany({
      where,
      skip: params.skip,
      take: params.take,
      orderBy: [{ [params.sortBy]: params.sortOrder }, { startMinute: "asc" }],
      include: scheduleInclude,
    }),
    prisma.schedule.count({ where }),
  ]);

  return { schedules, total };
}

export async function findScheduleById(id: string) {
  return prisma.schedule.findUnique({
    where: { id },
    include: scheduleInclude,
  });
}

export async function verifyReferences(params: {
  groupId: string;
  teacherId: string;
  roomId?: string | null;
}) {
  const [group, teacher, room] = await Promise.all([
    prisma.group.findUnique({
      where: { id: params.groupId },
      select: { id: true },
    }),
    prisma.teacher.findUnique({
      where: { id: params.teacherId },
      select: { id: true },
    }),
    params.roomId
      ? prisma.room.findUnique({
          where: { id: params.roomId },
          select: { id: true },
        })
      : Promise.resolve({ id: "skip" }),
  ]);

  return {
    hasGroup: Boolean(group),
    hasTeacher: Boolean(teacher),
    hasRoom: Boolean(room),
  };
}

export async function findActiveStudentIdsInGroup(groupId: string) {
  const enrollments = await prisma.enrollment.findMany({
    where: { groupId, status: "ACTIVE" },
    select: { studentId: true },
  });
  return enrollments.map((e) => e.studentId);
}

export async function findOverlappingSchedules(params: {
  dayOfWeek: DayOfWeekType;
  startMinute: number;
  endMinute: number;
  effectiveFrom: Date;
  effectiveTo: Date | null;
  excludeId?: string;
}) {
  return prisma.schedule.findMany({
    where: {
      isActive: true,
      dayOfWeek: params.dayOfWeek,
      ...(params.excludeId && { id: { not: params.excludeId } }),
      // Strict < and > so sequential back-to-back lessons are allowed
      startMinute: { lt: params.endMinute },
      endMinute: { gt: params.startMinute },
      AND: [
        ...(params.effectiveTo
          ? [{ effectiveFrom: { lte: params.effectiveTo } }]
          : []),
        {
          OR: [
            { effectiveTo: null },
            { effectiveTo: { gte: params.effectiveFrom } },
          ],
        },
      ],
    },
    include: {
      ...scheduleInclude,
      group: {
        select: {
          id: true,
          name: true,
          enrollments: {
            where: { status: "ACTIVE" },
            select: {
              studentId: true,
              student: {
                select: {
                  user: { select: { firstName: true, lastName: true } },
                },
              },
            },
          },
        },
      },
    },
  });
}

export async function createSchedulesBatch(
  items: Array<{
    groupId: string;
    teacherId: string;
    roomId: string | null;
    dayOfWeek: DayOfWeekType;
    startMinute: number;
    endMinute: number;
    effectiveFrom: Date;
    effectiveTo: Date | null;
    isActive: boolean;
  }>,
) {
  return prisma.$transaction(
    items.map((data) =>
      prisma.schedule.create({
        data,
        include: scheduleInclude,
      }),
    ),
  );
}

export async function updateScheduleRecord(
  id: string,
  data: {
    groupId?: string;
    teacherId?: string;
    roomId?: string | null;
    dayOfWeek?: DayOfWeekType;
    startMinute?: number;
    endMinute?: number;
    effectiveFrom?: Date;
    effectiveTo?: Date | null;
    isActive?: boolean;
  },
) {
  return prisma.schedule.update({
    where: { id },
    data,
    include: scheduleInclude,
  });
}

export async function deleteScheduleRecord(id: string) {
  return prisma.schedule.delete({
    where: { id },
    select: { id: true },
  });
}
