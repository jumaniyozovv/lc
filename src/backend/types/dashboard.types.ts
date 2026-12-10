import type { UserRole } from "@prisma/client";
import type { DailyClassItem } from "@/backend/types/attendance.types";
import type {
  MonthlyBillingItem,
  MonthlyBillingSummary,
} from "@/backend/types/payment.types";

export interface ServiceResponse<T> {
  success: boolean;
  statusCode: number;
  message?: string;
  error?: string;
  data?: T;
}

export interface DashboardActor {
  userId: string;
  role: UserRole;
}

export type LessonLiveStatus = "ONGOING" | "UPCOMING" | "COMPLETED";

export interface DashboardLessonItem extends DailyClassItem {
  liveStatus: LessonLiveStatus;
}

export interface RevenueTrendPoint {
  periodMonth: string;
  label: string;
  expected: number;
  collected: number;
}

export interface AttendanceTrendPoint {
  date: string;
  label: string;
  present: number;
  late: number;
  absent: number;
  excused: number;
}

export interface SubjectDistributionPoint {
  subjectId: string;
  subjectName: string;
  studentCount: number;
}

export interface DashboardCounts {
  activeStudents: number;
  totalStudents: number;
  activeGroups: number;
  totalSubjects: number;
  totalRooms: number;
  teachersCount: number;
  staffCount: number;
  adminsCount: number;
  totalEmployees: number;
}

export interface DashboardResponseData {
  role: UserRole;
  periodMonth: string;
  todayDate: string;
  counts: DashboardCounts;
  todayLessons: DashboardLessonItem[];
  attendanceTrend: AttendanceTrendPoint[];
  // Admin-only sections (null when logged in as TEACHER)
  paymentSummary: MonthlyBillingSummary | null;
  unpaidStudents: MonthlyBillingItem[];
  revenueTrend: RevenueTrendPoint[];
  subjectDistribution: SubjectDistributionPoint[];
}
