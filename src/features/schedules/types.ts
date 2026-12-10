// features/schedules/types/schedule.types.ts
export type DayOfWeek =
  | "MONDAY"
  | "TUESDAY"
  | "WEDNESDAY"
  | "THURSDAY"
  | "FRIDAY"
  | "SATURDAY"
  | "SUNDAY";

export interface Schedule {
  id: string;
  groupId: string;
  teacherId: string;
  roomId: string | null;
  dayOfWeek: DayOfWeek;
  startMinute: number;
  endMinute: number;
  effectiveFrom: string;
  effectiveTo: string | null;
  isActive: boolean;
  group: {
    id: string;
    name: string;
    code: string | null;
    subject: { id: string; name: string };
  };
  teacher: {
    id: string;
    user: { id: string; firstName: string; lastName: string };
  };
  room: {
    id: string;
    name: string;
    location: string | null;
  } | null;
}

export interface ScheduleFilters {
  page: number;
  limit: number;
  groupId?: string;
  teacherId?: string;
  roomId?: string;
  isActive?: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
}
