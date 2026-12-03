"use client";

// [PLAN.md muc 103 dot 2] Hộp "Xác nhận đã nhận tiền": admin nhập LẠI số tiền thực nhận trên sao kê; chỉ khi khớp số tiền
// của đơn mới bấm được (backend cũng đối chiếu — BM-03). Mẫu giao diện: ../users/grant-vip-dialog.tsx.

import { useState } from "react";
import type { UseMutationResult } from "@tanstack/react-query";
import { extractError } from "@/lib/errors";
import { dinhDangVnd, kiemTraSoTien } from "@/lib/bank-transfer/bank-transfer";
import type { BankTransferConfirmResult, BankTransferLookup } from "@/lib/bank-transfer/bank-transfer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function ConfirmDialog({
  open,
  onOpenChange,
  don,
  confirmMut,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  don: BankTransferLookup | null;
  confirmMut: UseMutationResult<
    BankTransferConfirmResult,
    unknown,
    { code: string; receivedAmountVnd: number },
    unknown
  >;
}) {
  const [nhap, setNhap] = useState("");
  const [ketQua, setKetQua] = useState<BankTransferConfirmResult | null>(null);

  function handleClose(next: boolean) {
    if (!next) {
      setNhap("");
      setKetQua(null);
      confirmMut.reset();
    }
    onOpenChange(next);
  }

  const kt = don ? kiemTraSoTien(nhap, don.amountVnd) : { hopLe: false, soTien: null, loi: null };
  const hienLoiNhap = nhap.trim() !== "" && !kt.hopLe ? kt.loi : null;

  async function chay() {
    if (!don || !kt.hopLe || kt.soTien === null) return;
    try {
      const ra = await confirmMut.mutateAsync({ code: don.code, receivedAmountVnd: kt.soTien });
      setKetQua(ra);
    } catch {
      // Lỗi đã hiện trong hộp qua confirmMut.isError / extractError (không alert); bắt ở đây để không còn promise bị từ chối.
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Xác nhận đã nhận tiền</DialogTitle>
          <DialogDescription>
            Đơn <b>{don?.code ?? "—"}</b> · <b>{don?.user.email ?? "—"}</b>
          </DialogDescription>
        </DialogHeader>

        {ketQua ? (
          <div className="space-y-2 text-sm">
            <p className="font-semibold text-green-600">Đã kích hoạt VIP thành công.</p>
            <p>
              Hết hạn: <b>{new Date(ketQua.endsAt).toLocaleDateString("vi-VN")}</b>
            </p>
          </div>
        ) : (
          <div className="space-y-3 text-sm">
            <p className="text-muted-foreground">
              Chỉ xác nhận khi đã thấy tiền về tài khoản (đối chiếu sao kê ngân hàng theo mã đơn). Số tiền của đơn:{" "}
              <b>{don ? dinhDangVnd(don.amountVnd) : "—"}</b>.
            </p>
            <div className="space-y-1">
              <Label htmlFor="so-tien-nhan">Số tiền thực nhận trên sao kê (VNĐ):</Label>
              <Input
                id="so-tien-nhan"
                inputMode="numeric"
                autoComplete="off"
                value={nhap}
                onChange={(e) => setNhap(e.target.value)}
                placeholder="399.000"
              />
            </div>
            {hienLoiNhap && <p className="text-destructive">{hienLoiNhap}</p>}
            {confirmMut.isError && <p className="text-destructive">{extractError(confirmMut.error)}</p>}
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => handleClose(false)}>
            {ketQua ? "Đóng" : "Huỷ"}
          </Button>
          {!ketQua && (
            <Button disabled={!kt.hopLe || confirmMut.isPending} onClick={chay}>
              {confirmMut.isPending ? "Đang xác nhận…" : "Xác nhận đã nhận tiền"}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
