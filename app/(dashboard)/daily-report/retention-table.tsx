import type { DailyReport } from "@/lib/daily-report/types";
import { formatTyLe, KHOANG_QUAY_LAI } from "@/lib/daily-report/format";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export function RetentionTable({ data }: { data: DailyReport["quayLai"] }) {
  const nhom = [
    { ten: "Tính từ ngày có VIP", so: data.coVip },
    { ten: "Chưa có VIP, tính từ ngày đăng ký", so: data.chuaVip },
  ];
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Quay lại học</CardTitle>
        <p className="text-sm text-muted-foreground">Số bé có học lại trong khoảng ngày đó / số bé đã đi qua hết khoảng đó.</p>
      </CardHeader>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nhóm</TableHead>
              {KHOANG_QUAY_LAI.map((k) => (
                <TableHead key={k}>Ngày {k.replace("-", "–")}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {nhom.map((n) => (
              <TableRow key={n.ten}>
                <TableCell className="font-medium">{n.ten}</TableCell>
                {KHOANG_QUAY_LAI.map((k) => (
                  <TableCell key={k}>{formatTyLe(n.so[k])}</TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
