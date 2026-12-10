export type AttendanceStatusType = "PRESENT" | "ABSENT" | "LATE" | "EXCUSED";

export type DayOfWeek =
  | "MONDAY"
  | "TUESDAY"
  | "WEDNESDAY"
  | "THURSDAY"
  | "FRIDAY"
  | "SATURDAY"
  | "SUNDAY";

export interface AttendanceSummaryCounts {
  totalStudents: number;
  markedCount: number;
  presentCount: number;
  absentCount: number;
  lateCount: number;
  excusedCount: number;
}

export interface DailyClassItem {
  key: string;
  source: "SCHEDULED" | "EXTRA";
  scheduleId: string | null;
  sessionId: string | null;
  date: string;
  dayOfWeek: DayOfWeek;
  startMinute: number;
  endMinute: number;
  startsAt: string;
  endsAt: string;
  notes: string | null;
  group: {
    id: string;
    name: string;
    subjectName: string;
  };
  teacher: {
    id: string;
    firstName: string;
    lastName: string;
  };
  room: {
    id: string;
    name: string;
  } | null;
  summary: AttendanceSummaryCounts;
}

export interface SessionStudentRow {
  studentId: string;
  userId: string;
  firstName: string;
  lastName: string;
  phone: string;
  enrollmentStatus: "ACTIVE" | "COMPLETED" | "WITHDRAWN";
  attendance: {
    id: string;
    status: AttendanceStatusType;
    note: string | null;
    updatedAt: string;
    markedBy: {
      id: string;
      firstName: string;
      lastName: string;
    } | null;
  } | null;
}

export interface SessionDetailData {
  id: string;
  scheduleId: string | null;
  startsAt: string;
  endsAt: string;
  notes: string | null;
  group: {
    id: string;
    name: string;
    subjectName: string;
  };
  teacher: {
    id: string;
    firstName: string;
    lastName: string;
  };
  room: {
    id: string;
    name: string;
  } | null;
  summary: AttendanceSummaryCounts;
  students: SessionStudentRow[];
}

export interface SessionHistoryItem {
  id: string;
  scheduleId: string | null;
  startsAt: string;
  endsAt: string;
  notes: string | null;
  group: {
    id: string;
    name: string;
    subjectName: string;
  };
  teacher: {
    id: string;
    firstName: string;
    lastName: string;
  };
  room: {
    id: string;
    name: string;
  } | null;
  summary: AttendanceSummaryCounts;
}

export interface DailyClassesFilters {
  date: string;
  groupId?: string;
  teacherId?: string;
  tzOffsetMinutes?: number;
}

export interface OpenOrCreateSessionPayload {
  scheduleId?: string;
  date?: string;
  groupId?: string;
  teacherId?: string;
  startsAt?: string;
  endsAt?: string;
  notes?: string | null;
  tzOffsetMinutes?: number;
}

export interface SaveAttendancePayload {
  notes?: string | null;
  records: Array<{
    studentId: string;
    status: AttendanceStatusType;
    note?: string | null;
  }>;
}

export interface SessionHistoryFilters {
  groupId?: string;
  teacherId?: string;
  from?: string;
  to?: string;
  page: number;
  limit: number;
}

export interface SessionHistoryResponse {
  data: SessionHistoryItem[];
  total: number;
}
