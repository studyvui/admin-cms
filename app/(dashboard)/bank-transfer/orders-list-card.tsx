"use client";

// [PLAN.md muc 103 dot 2] Thẻ "Đơn chuyển khoản": danh sách đơn (mới nhất trước) để đối chiếu sao kê rồi bấm "Xác nhận" ngay tại dòng,
// không phải gõ mã. State bộ lọc nằm ở page.tsx (CMS-04: page chỉ orchestration); thẻ này chỉ vẽ + báo sự kiện.

import type { Dispatch, SetStateAction } from "react";
import { isAxiosError } from "axios";
import { extractError } from "@/lib/errors";
import {
  LOC_NGAY,
  LOC_TRANG_THAI,
  dinhDangVnd,
  tongSoTrang,
  trangThaiDon,
} from "@/lib/bank-transfer/bank-transfer";
import type { BankTransferList, BankTransferLookup, BoLocDon, LocTrangThai } from "@/lib/bank-transfer/bank-transfer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export function OrdersListCard({
  filters,
  setFilters,
  qInput,
  setQInput,
  data,
  isLoading,
  error,
  onConfirm,
}: {
  filters: BoLocDon;
  setFilters: Dispatch<SetStateAction<BoLocDon>>;
  qInput: string;
  setQInput: (v: string) => void;
  data: BankTransferList;
  isLoading: boolean;
  error: unknown;
  onConfirm: (don: BankTransferLookup) => void;
}) {
  const soTrang = tongSoTrang(data.total, data.limit);
  const backendChuaCo = isAxiosError(error) && error.response?.status === 404;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Đơn chuyển khoản</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-3 md:grid-cols-3">
          <div>
            <Label htmlFor="loc-email" className="mb-1.5 block text-xs">
              Lọc theo email
            </Label>
            <Input
              id="loc-email"
              placeholder="Email hoặc tên học sinh…"
              value={qInput}
              onChange={(e) => setQInput(e.target.value)}
              autoComplete="off"
            />
          </div>
          <div>
            <Label className="mb-1.5 block text-xs">Trạng thái</Label>
            <Select
              value={filters.status}
              onValueChange={(v) => setFilters((f) => ({ ...f, status: v as LocTrangThai, page: 1 }))}
            >
              <SelectTrigger aria-label="Trạng thái">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {LOC_TRANG_THAI.map((o) => (
                  <SelectItem key={o.value} value={o.value}>
                    {o.nhan}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="mb-1.5 block text-xs">Khoảng thời gian</Label>
            <Select
              value={String(filters.days)}
              onValueChange={(v) => setFilters((f) => ({ ...f, days: Number(v), page: 1 }))}
            >
              <SelectTrigger aria-label="Khoảng thời gian">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {LOC_NGAY.map((o) => (
                  <SelectItem key={o.value} value={String(o.value)}>
                    {o.nhan}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {backendChuaCo && (
          <p className="text-sm text-destructive">
            Backend chưa có chức năng liệt kê đơn — chờ deploy backend. Bạn vẫn dùng được ô Tra mã ở trên.
          </p>
        )}
        {!!error && !backendChuaCo && <p className="text-sm text-destructive">{extractError(error)}</p>}
        {isLoading && <p className="text-sm text-muted-foreground">Đang tải danh sách…</p>}

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Mã</TableHead>
              <TableHead>Học sinh</TableHead>
              <TableHead>Số tiền</TableHead>
              <TableHead>Tạo lúc</TableHead>
              <TableHead>Trạng thái</TableHead>
              <TableHead className="text-right">Thao tác</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.items.map((d) => {
              const tt = trangThaiDon(d);
              return (
                <TableRow key={d.code}>
                  <TableCell className="font-mono">{d.code}</TableCell>
                  <TableCell>
                    <div className="font-medium">{d.user.email}</div>
                    <div className="text-xs text-muted-foreground">{d.user.name}</div>
                  </TableCell>
                  <TableCell>{dinhDangVnd(d.amountVnd)}</TableCell>
                  <TableCell>{new Date(d.createdAt).toLocaleString("vi-VN")}</TableCell>
                  <TableCell>
                    <Badge variant={tt.coTheXacNhan ? "default" : "secondary"}>{tt.nhan}</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    {tt.coTheXacNhan && (
                      <Button size="sm" onClick={() => onConfirm(d)}>
                        Xác nhận
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
            {!isLoading && !error && data.items.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-muted-foreground">
                  Không có đơn nào khớp bộ lọc.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>

        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>
            Trang {data.page} / {soTrang} · Tổng {data.total} đơn
          </span>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={data.page <= 1}
              onClick={() => setFilters((f) => ({ ...f, page: Math.max(1, f.page - 1) }))}
            >
              Trước
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={data.page >= soTrang}
              onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))}
            >
              Sau
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
