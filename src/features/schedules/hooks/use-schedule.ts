// features/schedules/hooks/use-schedules.ts
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import api from "@/shared/lib/axios";
import type { Group } from "@/features/groups/types";
import type {
  CreateScheduleFormValues,
  EditScheduleFormValues,
} from "../schema/schedule.schema";
import {
  createSchedules,
  deleteSchedule,
  getSchedules,
  updateSchedule,
} from "../services/schedule.service";
import type {
  PaginatedResponse,
  ScheduleFilters,
} from "../types";

export const SCHEDULES_QUERY_KEY = "schedules";

export function useSchedules(filters: ScheduleFilters) {
  return useQuery({
    queryKey: [SCHEDULES_QUERY_KEY, filters],
    queryFn: () => getSchedules(filters),
    placeholderData: keepPreviousData,
  });
}

export function useGroupOptions() {
  return useQuery({
    queryKey: ["groups", "options"],
    queryFn: async () => {
      const res = await api.get<PaginatedResponse<Group>>("/api/groups", {
        params: { page: 1, limit: 100 },
      });
      return res.data.data;
    },
  });
}

export function useCreateSchedules() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values: CreateScheduleFormValues) => createSchedules(values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [SCHEDULES_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: ["rooms"] });
    },
  });
}

export function useUpdateSchedule() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      values,
    }: {
      id: string;
      values: EditScheduleFormValues;
    }) => updateSchedule(id, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [SCHEDULES_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: ["rooms"] });
    },
  });
}

export function useDeleteSchedule() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteSchedule,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [SCHEDULES_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: ["rooms"] });
    },
  });
}
