"use client";

import { AlertTriangle } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useMailHealth } from "@/hooks/use-mail-health";
import { moTaCanhBao } from "@/lib/mail-health/format";

const MAU = {
  do: "border-red-300 bg-red-50 text-red-900",
  vang: "border-amber-300 bg-amber-50 text-amber-900",
};

/** Dải cảnh báo trên đầu mọi trang khi hệ thống không gửi được thư (chỉ admin). */
export function MailHealthBanner() {
  const { hydrated, hasRole } = useAuth();
  const { data, isError } = useMailHealth(hydrated && hasRole("admin"));

  if (isError) {
    return (
      <p data-testid="mail-health" className="border-b bg-background px-6 py-2 text-xs text-muted-foreground">
        Không kiểm tra được tình trạng gửi thư.
      </p>
    );
  }
  const canhBao = moTaCanhBao(data);
  if (!canhBao) return null;

  return (
    <div
      data-testid="mail-health"
      role={canhBao.muc === "do" ? "alert" : "status"}
      className={`flex gap-3 border-b px-6 py-3 text-sm ${MAU[canhBao.muc]}`}
    >
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
      <div className="space-y-1">
        <p className="font-semibold">{canhBao.tieuDe}</p>
        {canhBao.dong.map((d) => (
          <p key={d}>{d}</p>
        ))}
      </div>
    </div>
  );
}
