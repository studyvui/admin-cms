import { apiGet, apiPost } from "@/lib/api-client";
import type { BankTransferConfirmResult, BankTransferLookup } from "@/lib/bank-transfer/bank-transfer";

// [PLAN.md muc 103 dot 2] API admin: tra don chuyen khoan theo ma + xac nhan DA NHAN tien (chi vai tro admin o backend).
export const bankTransferApi = {
  lookup: (code: string) => apiGet<BankTransferLookup>(`/admin/payments/bank-transfer/${encodeURIComponent(code)}`),
  confirm: (code: string, receivedAmountVnd: number) =>
    apiPost<BankTransferConfirmResult>(`/admin/payments/bank-transfer/${encodeURIComponent(code)}/confirm`, {
      receivedAmountVnd,
    }),
};
