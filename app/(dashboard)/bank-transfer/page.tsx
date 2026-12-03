"use client";

// [PLAN.md muc 103 dot 2] Trang "Chuyển khoản": tra mã đơn (SV + 8 ký tự, nội dung chuyển khoản trên sao kê) rồi xác nhận
// ĐÃ NHẬN TIỀN để kích hoạt gói. CHỈ orchestration — logic ở lib/bank-transfer, data ở ./use-bank-transfer.

import { useState } from "react";
import { isAxiosError } from "axios";
import { extractError } from "@/lib/errors";
import { chuanHoaMa, dinhDangVnd, hopLeMa, trangThaiDon } from "@/lib/bank-transfer/bank-transfer";
import { useAuth } from "@/hooks/use-auth";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useBankTransfer, useConfirmBankTransfer } from "./use-bank-transfer";
import { ConfirmDialog } from "./confirm-dialog";

const LOI_DINH_DANG = "Mã đơn gồm SV + 8 ký tự (chữ in hoa và số, không có I, O, 0, 1).";

export default function BankTransferPage() {
  const { hasRole, hydrated } = useAuth();
  const [input, setInput] = useState("");
  const [code, setCode] = useState("");
  const [loiNhap, setLoiNhap] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const query = useBankTransfer(code);
  const confirmMut = useConfirmBankTransfer();

  if (!hydrated) return null;
  if (!hasRole("admin")) {
    return <div className="text-center text-muted-foreground">Bạn không có quyền truy cập trang này.</div>;
  }

  const tra = () => {
    const ma = chuanHoaMa(input);
    if (!hopLeMa(ma)) {
      setLoiNhap(LOI_DINH_DANG);
      setCode("");
      return;
    }
    setLoiNhap(null);
    if (ma === code) void query.refetch();
    else setCode(ma);
  };

  const don = query.data ?? null;
  const tt = don ? trangThaiDon(don) : null;
  const khongTim = isAxiosError(query.error) && query.error.response?.status === 404;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Chuyển khoản</h1>
        <p className="text-muted-foreground">
          Tra mã đơn (nội dung chuyển khoản trên sao kê) và xác nhận đã nhận tiền để kích hoạt gói VIP cho học sinh.
        </p>
      </div>

      <Card>
        <CardContent className="pt-6">
          <form
            className="flex flex-col gap-3 sm:flex-row sm:items-end"
            onSubmit={(e) => {
              e.preventDefault();
              tra();
            }}
          >
            <div className="flex-1 space-y-1">
              <Label htmlFor="ma-don">Mã đơn</Label>
              <Input
                id="ma-don"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="SV7K3M9QX2"
                autoComplete="off"
              />
            </div>
            <Button type="submit">Tra mã</Button>
          </form>
          {loiNhap && <p className="mt-2 text-sm text-destructive">{loiNhap}</p>}
        </CardContent>
      </Card>

      {query.isFetching && <p className="text-sm text-muted-foreground">Đang tra…</p>}
      {khongTim && <p className="text-sm text-destructive">Không tìm thấy đơn với mã này.</p>}
      {query.isError && !khongTim && <p className="text-sm text-destructive">{extractError(query.error)}</p>}

      {don && tt && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              <span>{don.code}</span>
              <Badge variant={tt.coTheXacNhan ? "default" : "secondary"}>{tt.nhan}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p>
              Học sinh: <b>{don.user.name}</b> — <b>{don.user.email}</b>
            </p>
            <p>
              Số tiền của đơn: <b>{dinhDangVnd(don.amountVnd)}</b>
            </p>
            <p>
              Tạo lúc: <b>{new Date(don.createdAt).toLocaleString("vi-VN")}</b>
            </p>
            {tt.canhBao && <p className="font-medium text-amber-700">{tt.canhBao}</p>}
            {tt.coTheXacNhan && (
              <Button
                onClick={() => {
                  confirmMut.reset();
                  setDialogOpen(true);
                }}
              >
                Xác nhận đã nhận tiền
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      <ConfirmDialog open={dialogOpen} onOpenChange={setDialogOpen} don={don} confirmMut={confirmMut} />
    </div>
  );
}
