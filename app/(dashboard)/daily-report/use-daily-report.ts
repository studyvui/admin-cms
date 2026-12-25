"use client";

import { useQuery } from "@tanstack/react-query";
import { analyticsApi } from "@/lib/api/analytics";

export function useDailyReport(day: string, enabled: boolean) {
  return useQuery({
    queryKey: ["admin-analytics", "daily-report", day],
    queryFn: () => analyticsApi.dailyReport(day),
    enabled,
    staleTime: 15 * 60 * 1000, // khớp TTL cache ở backend
  });
}
