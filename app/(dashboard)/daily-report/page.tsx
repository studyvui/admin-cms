"use client";

import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { extractError } from "@/lib/errors";
import { GIOI_HAN_SO_LIEU, homQuaVN, khongCoDuLieu, ngayVN } from "@/lib/daily-report/format";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { ReportView } from "./report-view";
import { useDailyReport } from "./use-daily-report";

export default function DailyReportPage() {
  const { hasRole, hydrated } = useAuth();
  const homQua = homQuaVN(new Date());
  const [day, setDay] = useState(homQua);
  const laAdmin = hydrated && hasRole("admin");
  const { data, isLoading, error } = useDailyReport(day, laAdmin);

  if (!hydrated) return null;
  if (!laAdmin) {
    return <div className="text-center text-muted-foreground">Bạn không có quyền truy cập trang này.</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Báo cáo hằng ngày</h1>
          <p className="text-muted-foreground">
            {data ? `Tài khoản đăng ký từ ${ngayVN(data.tuNgay)}, đã loại tài khoản thử` : "Hành vi người dùng trong một ngày đã qua"}
          </p>
        </div>
        <div className="space-y-1">
          <Label htmlFor="ngay-bao-cao">Ngày báo cáo</Label>
          {/* Ô ngày trả chuỗi rỗng khi bị xoá trắng hoặc đang gõ dở: giữ ngày cũ. */}
          <Input
            id="ngay-bao-cao"
            type="date"
            className="w-44"
            value={day}
            min={data?.tuNgay}
            max={homQua}
            onChange={(e) => e.target.value && setDay(e.target.value)}
          />
        </div>
      </div>

      {isLoading && <Skeleton className="h-[320px] w-full" />}
      {Boolean(error) && (
        <div className="rounded-md border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">{extractError(error)}</div>
      )}
      {data && khongCoDuLieu(data) && (
        <Card>
          <CardContent className="py-10 text-center text-muted-foreground">Chưa có dữ liệu cho ngày này</CardContent>
        </Card>
      )}
      {data && !khongCoDuLieu(data) && <ReportView report={data} />}

      {data && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Giới hạn của số liệu</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
              {GIOI_HAN_SO_LIEU.map((g) => (
                <li key={g}>{g}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
