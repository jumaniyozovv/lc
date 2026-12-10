import api from "@/shared/lib/axios";
import type { DashboardResponseData } from "@/features/dashboard/types";

export async function getOverview(tzOffsetMinutes: number): Promise<DashboardResponseData> {
    const { data } = await api.get<DashboardResponseData>("/api/dashboard", {
      params: { tzOffsetMinutes },
    });
    return data;
  }
