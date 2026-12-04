import { apiGet, apiPost } from "@/lib/api-client";
import type { BankTransferConfirmResult, BankTransferLookup } from "@/lib/bank-transfer/bank-transfer";

// [PLAN.md muc 103 dot 2] API admin: tra don chuyen khoan theo ma + xac nhan DA NHAN tien (chi vai tro admin o backend).
export const bankTransferApi = {
  /** Liệt kê đơn (lọc email / trạng thái / số ngày, phân trang). `params` dựng bằng `dungThamSoDanhSach`. */
  list: (params: Record<string, string>) => apiGet<unknown>("/admin/payments/bank-transfer", { params }),
  lookup: (code: string) => apiGet<BankTransferLookup>(`/admin/payments/bank-transfer/${encodeURIComponent(code)}`),
  confirm: (code: string, receivedAmountVnd: number) =>
    apiPost<BankTransferConfirmResult>(`/admin/payments/bank-transfer/${encodeURIComponent(code)}/confirm`, {
      receivedAmountVnd,
    }),
};
