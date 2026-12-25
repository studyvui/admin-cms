import type { DongBoDo } from "@/lib/daily-report/types";
import { formatTyLe, moTaDem, NHAN_DUNG, NHAN_HOAN_CANH } from "@/lib/daily-report/format";
import { SUBJECT_LABELS } from "@/lib/analytics/labels";
import type { Subject } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export function AbandonedTable({ data }: { data: DongBoDo[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Bài bị bỏ dở (7 ngày)</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {data.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            Chưa đủ dữ liệu để xếp hạng (mỗi bài cần ít nhất 3 bé mở và có bé bỏ dở).
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Bài học</TableHead>
                <TableHead>Lớp, tuần</TableHead>
                <TableHead className="text-right">Bé bỏ / bé mở</TableHead>
                <TableHead>Dừng ở đâu</TableHead>
                <TableHead>Hoàn cảnh lúc bỏ</TableHead>
                <TableHead className="text-right">Làm hết, chưa đạt</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((b) => (
                <TableRow key={b.code}>
                  <TableCell className="font-medium">
                    {b.name}
                    <span className="ml-1 text-xs text-muted-foreground">({b.code})</span>
                  </TableCell>
                  <TableCell>
                    {SUBJECT_LABELS[b.subject as Subject] ?? b.subject} lớp {b.grade}, tuần {b.week}
                  </TableCell>
                  <TableCell className="text-right font-medium text-destructive">{formatTyLe({ tu: b.soBeBo, mau: b.soBeMo })}</TableCell>
                  <TableCell>{moTaDem(b.dungO, NHAN_DUNG)}</TableCell>
                  <TableCell>{moTaDem(b.hoanCanh, NHAN_HOAN_CANH)}</TableCell>
                  <TableCell className="text-right">{b.soBeChuaDat}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
