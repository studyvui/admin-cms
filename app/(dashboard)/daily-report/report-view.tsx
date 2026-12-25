import type { DailyReport } from "@/lib/daily-report/types";
import { SUBJECT_LABELS } from "@/lib/analytics/labels";
import type { Subject } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AbandonedTable } from "./abandoned-table";
import { FunnelCard } from "./funnel-card";
import { RetentionTable } from "./retention-table";
import { TrendChart } from "./trend-chart";

const tenMon = (s: string) => SUBJECT_LABELS[s as Subject] ?? s;
const so = (n: number) => n.toLocaleString("vi-VN");

function DanhSach({ tieuDe, dong, trong, ghiChu }: { tieuDe: string; dong: string[]; trong: string; ghiChu?: string }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">{tieuDe}</CardTitle>
        {ghiChu && <p className="text-sm text-muted-foreground">{ghiChu}</p>}
      </CardHeader>
      <CardContent>
        {dong.length === 0 ? (
          <p className="text-sm text-muted-foreground">{trong}</p>
        ) : (
          <ul className="space-y-2 text-sm">
            {dong.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

export function ReportView({ report: r }: { report: DailyReport }) {
  const t = r.tomTat;
  const the = [
    { ten: "Đăng ký mới", nay: t.dangKy, truoc: t.dangKyTruoc },
    { ten: "Có học", nay: t.coHoc, truoc: t.coHocTruoc },
    { ten: "Phút học mỗi bé", nay: t.phutMoiBe, truoc: t.phutMoiBeTruoc },
  ];
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-3">
        {the.map((x) => (
          <Card key={x.ten}>
            <CardContent className="p-6">
              <p className="text-sm text-muted-foreground">{x.ten}</p>
              <p className="text-3xl font-bold">{so(x.nay)}</p>
              <p className="text-xs text-muted-foreground">Ngày trước đó: {so(x.truoc)}</p>
            </CardContent>
          </Card>
        ))}
      </div>
      <DanhSach tieuDe="Cần chú ý" dong={r.canChuY} trong="Chưa có điểm nào vượt ngưỡng cần chú ý." />
      <div className="grid gap-4 lg:grid-cols-2">
        <FunnelCard data={r.nguoiMoi} />
        <TrendChart data={r.xuHuong} />
      </div>
      <AbandonedTable data={r.boDo} />
      <RetentionTable data={r.quayLai} />
      <div className="grid gap-4 lg:grid-cols-2">
        <DanhSach
          tieuDe="Học gì"
          dong={r.hocGi.map((h) => `${tenMon(h.subject)} lớp ${h.grade}: ${h.soBe} bé, ${so(h.soCau)} câu`)}
          trong="Chưa có bé nào học trong ngày này."
        />
        <DanhSach
          tieuDe="Bài làm chậm (7 ngày)"
          ghiChu="Đây là thời gian trả lời câu hỏi, chưa phải thời gian xem màn hình."
          dong={r.lamCham.map((b) => `${b.name} (${tenMon(b.subject)} lớp ${b.grade}): ${b.trungViGiay} giây mỗi câu, ${b.soBe} bé`)}
          trong="Chưa đủ dữ liệu để xếp hạng."
        />
        <DanhSach
          tieuDe="Chờ VIP"
          dong={[
            r.choVip.trungViGio === null ? "Chưa có ai được cấp VIP" : `Trung vị ${so(r.choVip.trungViGio)} giờ từ lúc đăng ký tới lúc có VIP`,
            `${r.choVip.dangCho} tài khoản đang chờ, trong đó ${r.choVip.choQua24h} tài khoản quá 24 giờ`,
          ]}
          trong=""
        />
        <DanhSach
          tieuDe="Hết VIP"
          dong={[`${r.hetVip.soBe} bé hết VIP trong 14 ngày qua, ${r.hetVip.vanHoc} bé vẫn học sau đó`]}
          trong=""
        />
      </div>
    </>
  );
}
