import { prisma } from "@/backend/lib/prisma";
import { getMonthDateBounds } from "@/backend/repositories/payment.repository";
import type {
  AttendanceTrendPoint,
  DashboardCounts,
  RevenueTrendPoint,
  SubjectDistributionPoint,
} from "@/backend/types/dashboard.types";

function formatLocalDate(date: Date, tzOffsetMinutes = 0): string {
  const shifted = new Date(date.getTime() - tzOffsetMinutes * 60_000);
  return shifted.toISOString().slice(0, 10);
}

function formatMonthLabel(periodMonth: string): string {
  const [y, m] = periodMonth.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleString("en-US", {
    month: "short",
    year: "2-digit",
    timeZone: "UTC",
  });
}

function getLastNPeriodMonths(count: number, tzOffsetMinutes = 0): string[] {
  const nowShifted = new Date(Date.now() - tzOffsetMinutes * 60_000);
  const baseYear = nowShifted.getUTCFullYear();
  const baseMonth = nowShifted.getUTCMonth();

  const months: string[] = [];
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(Date.UTC(baseYear, baseMonth - i, 1));
    const year = d.getUTCFullYear();
    const month = String(d.getUTCMonth() + 1).padStart(2, "0");
    months.push(`${year}-${month}`);
  }
  return months;
}

export async function getAdminCounts(): Promise<DashboardCounts> {
  const [
    activeStudents,
    totalStudents,
    activeGroups,
    totalSubjects,
    totalRooms,
    teachersCount,
    staffCount,
    adminsCount,
  ] = await Promise.all([
    prisma.student.count({ where: { status: "ACTIVE" } }),
    prisma.student.count(),
    prisma.group.count({ where: { status: "ACTIVE" } }),
    prisma.subject.count(),
    prisma.room.count(),
    prisma.teacher.count(),
    prisma.staff.count(),
    prisma.user.count({ where: { role: "ADMIN" } }),
  ]);

  return {
    activeStudents,
    totalStudents,
    activeGroups,
    totalSubjects,
    totalRooms,
    teachersCount,
    staffCount,
    adminsCount,
    totalEmployees: teachersCount + staffCount + adminsCount,
  };
}

export async function getTeacherCounts(
  teacherId: string,
): Promise<DashboardCounts> {
  const [activeGroups, activeEnrollments] = await Promise.all([
    prisma.group.count({
      where: { teacherId, status: "ACTIVE" },
    }),
    prisma.enrollment.findMany({
      where: {
        status: "ACTIVE",
        group: { teacherId, status: "ACTIVE" },
      },
      distinct: ["studentId"],
      select: { studentId: true },
    }),
  ]);

  return {
    activeStudents: activeEnrollments.length,
    totalStudents: activeEnrollments.length,
    activeGroups,
    totalSubjects: 0,
    totalRooms: 0,
    teachersCount: 1,
    staffCount: 0,
    adminsCount: 0,
    totalEmployees: 0,
  };
}

export async function getRevenueTrend(
  monthsCount = 6,
  tzOffsetMinutes = 0,
): Promise<RevenueTrendPoint[]> {
  const periodMonths = getLastNPeriodMonths(monthsCount, tzOffsetMinutes);
  const firstBounds = getMonthDateBounds(periodMonths[0]);
  const lastBounds = getMonthDateBounds(periodMonths[periodMonths.length - 1]);

  const [payments, enrollments] = await Promise.all([
    prisma.payment.findMany({
      where: {
        periodMonth: {
          gte: firstBounds.monthStart,
          lte: lastBounds.monthEnd,
        },
      },
      select: {
        periodMonth: true,
        amount: true,
      },
    }),
    prisma.enrollment.findMany({
      where: {
        enrolledAt: { lte: lastBounds.monthEnd },
        OR: [{ leftAt: null }, { leftAt: { gte: firstBounds.monthStart } }],
      },
      select: {
        status: true,
        enrolledAt: true,
        leftAt: true,
        monthlyFee: true,
        group: {
          select: { monthlyFee: true },
        },
      },
    }),
  ]);

  const collectedByMonth = new Map<string, number>();
  for (const p of payments) {
    const key = p.periodMonth.toISOString().slice(0, 7);
    collectedByMonth.set(
      key,
      (collectedByMonth.get(key) ?? 0) + Number(p.amount),
    );
  }

  return periodMonths.map((pm) => {
    const { monthStart, monthEnd } = getMonthDateBounds(pm);
    let expected = 0;

    for (const e of enrollments) {
      const wasActiveInMonth =
        e.enrolledAt <= monthEnd &&
        (e.leftAt === null || e.leftAt >= monthStart) &&
        (e.status === "ACTIVE" || e.leftAt !== null);

      if (wasActiveInMonth) {
        expected += Number(e.monthlyFee ?? e.group.monthlyFee);
      }
    }

    return {
      periodMonth: pm,
      label: formatMonthLabel(pm),
      expected,
      collected: collectedByMonth.get(pm) ?? 0,
    };
  });
}

export async function getAttendanceTrend(params: {
  daysCount?: number;
  teacherId?: string;
  tzOffsetMinutes?: number;
}): Promise<AttendanceTrendPoint[]> {
  const daysCount = params.daysCount ?? 14;
  const tzOffset = params.tzOffsetMinutes ?? 0;

  const nowLocal = new Date(Date.now() - tzOffset * 60_000);
  const dates: string[] = [];
  for (let i = daysCount - 1; i >= 0; i--) {
    const d = new Date(
      Date.UTC(
        nowLocal.getUTCFullYear(),
        nowLocal.getUTCMonth(),
        nowLocal.getUTCDate() - i,
      ),
    );
    dates.push(d.toISOString().slice(0, 10));
  }

  const [fy, fm, fd] = dates[0].split("-").map(Number);
  const [ty, tm, td] = dates[dates.length - 1].split("-").map(Number);
  const rangeStart = new Date(
    Date.UTC(fy, fm - 1, fd, 0, 0, 0, 0) + tzOffset * 60_000,
  );
  const rangeEnd = new Date(
    Date.UTC(ty, tm - 1, td, 23, 59, 59, 999) + tzOffset * 60_000,
  );

  const sessions = await prisma.lessonSession.findMany({
    where: {
      startsAt: { gte: rangeStart, lte: rangeEnd },
      ...(params.teacherId ? { teacherId: params.teacherId } : {}),
    },
    select: {
      startsAt: true,
      attendances: {
        select: { status: true },
      },
    },
  });

  const map = new Map<
    string,
    { present: number; late: number; absent: number; excused: number }
  >();
  for (const date of dates) {
    map.set(date, { present: 0, late: 0, absent: 0, excused: 0 });
  }

  for (const session of sessions) {
    const dateKey = formatLocalDate(session.startsAt, tzOffset);
    const bucket = map.get(dateKey);
    if (!bucket) continue;

    for (const att of session.attendances) {
      if (att.status === "PRESENT") bucket.present += 1;
      else if (att.status === "LATE") bucket.late += 1;
      else if (att.status === "ABSENT") bucket.absent += 1;
      else if (att.status === "EXCUSED") bucket.excused += 1;
    }
  }

  return dates.map((date) => {
    const counts = map.get(date)!;
    const [y, m, d] = date.split("-").map(Number);
    const label = new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    });

    return {
      date,
      label,
      ...counts,
    };
  });
}

export async function getSubjectDistribution(): Promise<
  SubjectDistributionPoint[]
> {
  const subjects = await prisma.subject.findMany({
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      groups: {
        where: { status: "ACTIVE" },
        select: {
          _count: {
            select: {
              enrollments: { where: { status: "ACTIVE" } },
            },
          },
        },
      },
    },
  });

  return subjects
    .map((s) => ({
      subjectId: s.id,
      subjectName: s.name,
      studentCount: s.groups.reduce((sum, g) => sum + g._count.enrollments, 0),
    }))
    .sort((a, b) => b.studentCount - a.studentCount);
}
