import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import axios from "axios";
import { toast } from "sonner";
import type {
  DailyClassesFilters,
  OpenOrCreateSessionPayload,
  SaveAttendancePayload,
  SessionHistoryFilters,
} from "@/features/attendance/types";
import { deleteSession, getDailyClasses, getHistory, getSessionDetail, openOrCreateSession, saveAttendance } from "../services/attendance.service";

export const ATTENDANCE_QUERY_KEY = "attendance";

function getErrorMessage(error: unknown, fallback: string) {
  if (axios.isAxiosError(error)) {
    return (error.response?.data as { error?: string })?.error ?? fallback;
  }
  return fallback;
}

export function useDailyClasses(filters: DailyClassesFilters) {
  return useQuery({
    queryKey: [ATTENDANCE_QUERY_KEY, "daily", filters],
    queryFn: () => getDailyClasses(filters),
  });
}

export function useSessionDetail(sessionId: string | null) {
  return useQuery({
    queryKey: [ATTENDANCE_QUERY_KEY, "session", sessionId],
    queryFn: () => getSessionDetail(sessionId!),
    enabled: Boolean(sessionId),
  });
}

export function useAttendanceHistory(filters: SessionHistoryFilters) {
  return useQuery({
    queryKey: [ATTENDANCE_QUERY_KEY, "history", filters],
    queryFn: () => getHistory(filters),
    placeholderData: keepPreviousData,
  });
}

export function useOpenOrCreateSession() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: OpenOrCreateSessionPayload) =>
      openOrCreateSession(payload),
    onSuccess: (res) => {
      queryClient.setQueryData(
        [ATTENDANCE_QUERY_KEY, "session", res.data.id],
        res.data,
      );
      queryClient.invalidateQueries({
        queryKey: [ATTENDANCE_QUERY_KEY, "daily"],
      });
      queryClient.invalidateQueries({
        queryKey: [ATTENDANCE_QUERY_KEY, "history"],
      });
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "Failed to open lesson session"));
    },
  });
}

export function useSaveAttendance() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      sessionId,
      payload,
    }: {
      sessionId: string;
      payload: SaveAttendancePayload;
    }) => saveAttendance(sessionId, payload),
    onSuccess: (res) => {
      toast.success(res.message || "Attendance saved");
      queryClient.setQueryData(
        [ATTENDANCE_QUERY_KEY, "session", res.data.id],
        res.data,
      );
      queryClient.invalidateQueries({
        queryKey: [ATTENDANCE_QUERY_KEY, "daily"],
      });
      queryClient.invalidateQueries({
        queryKey: [ATTENDANCE_QUERY_KEY, "history"],
      });
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "Failed to save attendance"));
    },
  });
}

export function useDeleteSession() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (sessionId: string) =>
      deleteSession(sessionId),
    onSuccess: (res) => {
      toast.success(res.message || "Session deleted");
      queryClient.invalidateQueries({ queryKey: [ATTENDANCE_QUERY_KEY] });
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "Failed to delete session"));
    },
  });
}
