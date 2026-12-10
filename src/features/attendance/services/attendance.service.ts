import api from "@/shared/lib/axios";
import type {
  DailyClassItem,
  DailyClassesFilters,
  OpenOrCreateSessionPayload,
  SaveAttendancePayload,
  SessionDetailData,
  SessionHistoryFilters,
  SessionHistoryResponse,
} from "@/features/attendance/types";

function cleanQueryParams(params: object) {
  return Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) => value !== undefined && value !== null && value !== "",
    ),
  );
}

export async function getDailyClasses(
  filters: DailyClassesFilters,
): Promise<DailyClassItem[]> {
  const { data } = await api.get<DailyClassItem[]>("/api/attendance/daily", {
    params: cleanQueryParams(filters),
  });
  return data;
}

export async function openOrCreateSession(
  payload: OpenOrCreateSessionPayload,
): Promise<{ message?: string; data: SessionDetailData }> {
  const { data } = await api.post<{
    message?: string;
    data: SessionDetailData;
  }>("/api/attendance/sessions", payload);
  return data;
}

export async function getSessionDetail(
  sessionId: string,
): Promise<SessionDetailData> {
  const { data } = await api.get<SessionDetailData>(
    `/api/attendance/sessions/${sessionId}`,
  );
  return data;
}

export async function saveAttendance(
  sessionId: string,
  payload: SaveAttendancePayload,
): Promise<{ message: string; data: SessionDetailData }> {
  const { data } = await api.put<{
    message: string;
    data: SessionDetailData;
  }>(`/api/attendance/sessions/${sessionId}`, payload);
  return data;
}

export async function deleteSession(
  sessionId: string,
): Promise<{ message: string }> {
  const { data } = await api.delete<{ message: string }>(
    `/api/attendance/sessions/${sessionId}`,
  );
  return data;
}

export async function getHistory(
  filters: SessionHistoryFilters,
): Promise<SessionHistoryResponse> {
  const { data } = await api.get<SessionHistoryResponse>(
    "/api/attendance/history",
    { params: cleanQueryParams(filters) },
  );
  return data;
}
