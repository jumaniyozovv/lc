import { useQuery } from "@tanstack/react-query";
import { getOverview } from "../services/dashboard-service";

export function useDashboard() {
  const tzOffsetMinutes = new Date().getTimezoneOffset();

  return useQuery({
    queryKey: ["dashboard", tzOffsetMinutes],
    queryFn: () => getOverview(tzOffsetMinutes),
    refetchInterval: 60_000, // Keeps Ongoing/Upcoming lesson statuses fresh
  });
}
