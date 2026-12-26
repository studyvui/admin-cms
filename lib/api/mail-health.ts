import { apiGet } from "@/lib/api-client";
import type { MailHealth } from "@/lib/mail-health/types";

export const mailHealthApi = {
  get: () => apiGet<MailHealth>("/admin/mail-health"),
};
