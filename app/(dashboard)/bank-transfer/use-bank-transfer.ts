"use client";

// Data layer cho trang Chuyển khoản. Per-entity (KHÔNG generic). Mutation chỉ lo invalidate (data concern);
// side-effect UI (đóng dialog, thông báo...) do component gắn qua per-call `.mutate(input, { onSuccess })`.

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { bankTransferApi } from "@/lib/api/bank-transfer";
import { chuanHoaDanhSach, dungThamSoDanhSach, hopLeMa } from "@/lib/bank-transfer/bank-transfer";
import type { BoLocDon } from "@/lib/bank-transfer/bank-transfer";

export const BANK_TRANSFER_KEY = "admin-bank-transfer";

/** Tra đơn theo mã. Chỉ gọi API khi mã ĐÚNG định dạng; không tự thử lại (404 là kết quả thật, không phải lỗi mạng). */
export function useBankTransfer(code: string) {
  return useQuery({
    queryKey: [BANK_TRANSFER_KEY, code],
    queryFn: () => bankTransferApi.lookup(code),
    enabled: hopLeMa(code),
    retry: false,
  });
}

/** Danh sách đơn theo bộ lọc. Phản hồi sai hình dạng coi như rỗng (chuanHoaDanhSach); 404 (backend chưa có route) vẫn là lỗi để trang báo. */
export function useBankTransferList(filters: BoLocDon) {
  return useQuery({
    queryKey: [BANK_TRANSFER_KEY, "list", filters],
    queryFn: async () => chuanHoaDanhSach(await bankTransferApi.list(dungThamSoDanhSach(filters))),
    retry: false,
  });
}

export function useConfirmBankTransfer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ code, receivedAmountVnd }: { code: string; receivedAmountVnd: number }) =>
      bankTransferApi.confirm(code, receivedAmountVnd),
    // Khoá tiền tố: phủ cả "tra mã" lẫn "danh sách" — xác nhận xong, đơn đổi trạng thái ở cả hai nơi.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [BANK_TRANSFER_KEY] }),
  });
}
