"use client";

import { useQuery } from "@tanstack/react-query";
import { mailHealthApi } from "@/lib/api/mail-health";

export function useMailHealth(enabled: boolean) {
  return useQuery({
    queryKey: ["admin", "mail-health"],
    queryFn: mailHealthApi.get,
    enabled,
    refetchInterval: 5 * 60 * 1000,
  });
}
