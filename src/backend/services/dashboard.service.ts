import * as attendanceRepo from "@/backend/repositories/attendance.repository";
import * as dashboardRepo from "@/backend/repositories/dashboard.repository";
import * as paymentService from "@/backend/services/payment.service";
import type {
  DashboardActor,
  DashboardLessonItem,
  DashboardResponseData,
  LessonLiveStatus,
  ServiceResponse,
} from "@/backend/types/dashboard.types";

function getLocalDateAndMinute(tzOffsetMinutes = 0): {
  todayDate: string;
  periodMonth: string;
  nowMinute: number;
} {
  const shifted = new Date(Date.now() - tzOffsetMinutes * 60_000);
  const todayDate = shifted.toISOString().slice(0, 10);
  const periodMonth = todayDate.slice(0, 7);
  const nowMinute = shifted.getUTCHours() * 60 + shifted.getUTCMinutes();
  return { todayDate, periodMonth, nowMinute };
}

function classifyLessonStatus(
  startMinute: number,
  endMinute: number,
  nowMinute: number,
): LessonLiveStatus {
  if (nowMinute >= startMinute && nowMinute < endMinute) return "ONGOING";
  if (nowMinute < startMinute) return "UPCOMING";
  return "COMPLETED";
}

export async function getDashboardOverview(
  actor: DashboardActor,
  tzOffsetMinutes = 0,
): Promise<ServiceResponse<DashboardResponseData>> {
  const { todayDate, periodMonth, nowMinute } =
    getLocalDateAndMinute(tzOffsetMinutes);

  let scopedTeacherId: string | undefined;
  if (actor.role === "TEACHER") {
    const teacher = await attendanceRepo.findTeacherByUserId(actor.userId);
    if (!teacher) {
      return {
        success: false,
        statusCode: 403,
        error: "Teacher profile not found",
      };
    }
    scopedTeacherId = teacher.id;
  }

  const [dailyClasses, attendanceTrend] = await Promise.all([
    attendanceRepo.findDailyClasses({
      date: todayDate,
      teacherId: scopedTeacherId,
      tzOffsetMinutes,
    }),
    dashboardRepo.getAttendanceTrend({
      daysCount: 14,
      teacherId: scopedTeacherId,
      tzOffsetMinutes,
    }),
  ]);

  const todayLessons: DashboardLessonItem[] = dailyClasses.map((lesson) => ({
    ...lesson,
    liveStatus: classifyLessonStatus(
      lesson.startMinute,
      lesson.endMinute,
      nowMinute,
    ),
  }));

  if (actor.role === "TEACHER") {
    const counts = await dashboardRepo.getTeacherCounts(scopedTeacherId!);
    return {
      success: true,
      statusCode: 200,
      data: {
        role: actor.role,
        periodMonth,
        todayDate,
        counts,
        todayLessons,
        attendanceTrend,
        paymentSummary: null,
        unpaidStudents: [],
        revenueTrend: [],
        subjectDistribution: [],
      },
    };
  }

  const [counts, billingResult, revenueTrend, subjectDistribution] =
    await Promise.all([
      dashboardRepo.getAdminCounts(),
      paymentService.listMonthlyBilling({
        periodMonth,
        page: 1,
        limit: 500,
      }),
      dashboardRepo.getRevenueTrend(6, tzOffsetMinutes),
      dashboardRepo.getSubjectDistribution(),
    ]);

  const allBillingItems = billingResult.data?.data ?? [];
  const unpaidStudents = allBillingItems
    .filter((item) => item.paymentStatus !== "PAID")
    .sort((a, b) => b.remainingAmount - a.remainingAmount)
    .slice(0, 8);

  return {
    success: true,
    statusCode: 200,
    data: {
      role: actor.role,
      periodMonth,
      todayDate,
      counts,
      todayLessons,
      attendanceTrend,
      paymentSummary: billingResult.data?.summary ?? null,
      unpaidStudents,
      revenueTrend,
      subjectDistribution,
    },
  };
}
