export type DayOfWeekType =
  | "MONDAY"
  | "TUESDAY"
  | "WEDNESDAY"
  | "THURSDAY"
  | "FRIDAY"
  | "SATURDAY"
  | "SUNDAY";

export type ScheduleSortField = "dayOfWeek" | "startMinute" | "createdAt";
export type SortOrder = "asc" | "desc";

export interface ScheduleFilters {
  page?: number;
  limit?: number;
  dayOfWeek?: DayOfWeekType;
  groupId?: string;
  teacherId?: string;
  roomId?: string;
  isActive?: boolean;
  sortBy?: ScheduleSortField;
  sortOrder?: SortOrder;
}

export interface CreateScheduleInput {
  groupId: string;
  teacherId: string;
  roomId?: string | null;
  daysOfWeek: DayOfWeekType[]; // Supports creating MON/WED/FRI together
  startMinute: number;
  endMinute: number;
  effectiveFrom?: Date | string;
  effectiveTo?: Date | string | null;
  isActive?: boolean;
}

export interface UpdateScheduleInput {
  groupId?: string;
  teacherId?: string;
  roomId?: string | null;
  dayOfWeek?: DayOfWeekType;
  startMinute?: number;
  endMinute?: number;
  effectiveFrom?: Date | string;
  effectiveTo?: Date | string | null;
  isActive?: boolean;
}

export interface ScheduleItem {
  id: string;
  groupId: string;
  teacherId: string;
  roomId: string | null;
  dayOfWeek: DayOfWeekType;
  startMinute: number;
  endMinute: number;
  effectiveFrom: Date;
  effectiveTo: Date | null;
  isActive: boolean;
  group: {
    id: string;
    name: string;
    code: string | null;
    subject: {
      id: string;
      name: string;
    };
  };
  teacher: {
    id: string;
    user: {
      id: string;
      firstName: string;
      lastName: string;
    };
  };
  room: {
    id: string;
    name: string;
    location: string | null;
  } | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface PaginatedSchedulesResponse {
  data: ScheduleItem[];
  total: number;
}

export type ServiceResponse<T> =
  | { success: true; statusCode: number; data: T; message?: string }
  | { success: false; statusCode: number; error: string };
