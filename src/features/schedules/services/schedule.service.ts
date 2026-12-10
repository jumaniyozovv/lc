// features/schedules/service/schedule.service.ts
import api from "@/shared/lib/axios";
import { timeToMinutes } from "../hooks/utils";
import type {
  CreateScheduleFormValues,
  EditScheduleFormValues,
} from "../schema/schedule.schema";
import type {
  PaginatedResponse,
  Schedule,
  ScheduleFilters,
} from "../types";
import { cleanQueryParams } from "@/features/groups/hooks/utils";

export async function getSchedules(
  filters: ScheduleFilters,
): Promise<PaginatedResponse<Schedule>> {
  const response = await api.get<PaginatedResponse<Schedule>>(
    "/api/schedules",
    { params: cleanQueryParams(filters) },
  );
  return response.data;
}

export async function createSchedules(
  values: CreateScheduleFormValues,
): Promise<Schedule[]> {
  const response = await api.post<Schedule[]>("/api/schedules", {
    groupId: values.groupId,
    teacherId: values.teacherId,
    roomId: values.roomId && values.roomId !== "NONE" ? values.roomId : null,
    daysOfWeek: values.daysOfWeek,
    startMinute: timeToMinutes(values.startTime),
    endMinute: timeToMinutes(values.endTime),
    effectiveFrom: values.effectiveFrom || undefined,
    effectiveTo: values.effectiveTo || null,
    isActive: values.isActive,
  });
  return response.data;
}

export async function updateSchedule(
  id: string,
  values: EditScheduleFormValues,
): Promise<Schedule> {
  const response = await api.patch<Schedule>(`/api/schedules/${id}`, {
    groupId: values.groupId,
    teacherId: values.teacherId,
    roomId: values.roomId && values.roomId !== "NONE" ? values.roomId : null,
    dayOfWeek: values.dayOfWeek,
    startMinute: timeToMinutes(values.startTime),
    endMinute: timeToMinutes(values.endTime),
    effectiveFrom: values.effectiveFrom || undefined,
    effectiveTo: values.effectiveTo || null,
    isActive: values.isActive,
  });
  return response.data;
}

export async function deleteSchedule(id: string): Promise<void> {
  await api.delete(`/api/schedules/${id}`);
}
