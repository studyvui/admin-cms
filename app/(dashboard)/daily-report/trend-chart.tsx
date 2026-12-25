"use client";

import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { DailyReport } from "@/lib/daily-report/types";
import { ngayVN } from "@/lib/daily-report/format";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const ngayThang = (day: string) => ngayVN(day).slice(0, 5);

export function TrendChart({ data }: { data: DailyReport["xuHuong"] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Xu hướng 14 ngày</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[260px]" data-testid="xu-huong">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" tickFormatter={ngayThang} fontSize={12} />
              <YAxis allowDecimals={false} fontSize={12} />
              <Tooltip labelFormatter={(d) => ngayVN(String(d))} />
              <Legend />
              <Bar dataKey="dangKy" name="Đăng ký mới" fill="#d97706" />
              <Bar dataKey="coHoc" name="Có học" fill="#2563eb" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
