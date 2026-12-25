import type { DailyReport } from "@/lib/daily-report/types";
import { formatTyLe } from "@/lib/daily-report/format";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function FunnelCard({ data }: { data: DailyReport["nguoiMoi"] }) {
  const buoc: [string, number][] = [
    ["Đăng ký", data.dangKy],
    ["Xác minh email", data.xacMinh],
    ["Mở bài đầu", data.moBai],
    ["Đạt bài đầu", data.datBai],
  ];
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Người mới trong 7 ngày</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {buoc.map(([ten, so]) => (
          <div key={ten}>
            <div className="flex justify-between text-sm">
              <span>{ten}</span>
              <span className="font-medium">{formatTyLe({ tu: so, mau: data.dangKy })}</span>
            </div>
            <div className="mt-1 h-2 rounded bg-muted">
              <div className="h-2 rounded bg-blue-600" style={{ width: `${data.dangKy ? (so / data.dangKy) * 100 : 0}%` }} />
            </div>
          </div>
        ))}
        <p className="pt-2 text-sm text-muted-foreground">
          Học từ 2 ngày: {formatTyLe({ tu: data.hocLai, mau: data.datDuNgay })} bé đã đạt bài đầu và đăng ký trước ngày này
        </p>
      </CardContent>
    </Card>
  );
}
