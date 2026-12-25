// Khớp GET /admin/mail-health ở backend.
export interface MailHealth {
  trangThai: "binh-thuong" | "do" | "da-khoi-phuc" | "dia-chi";
  tu: string | null;
  soHong: number;
  theoMau: Record<string, number>;
  maLoi: string | null;
  hongGanNhat: string | null;
  phucHoiLuc: string | null;
}
