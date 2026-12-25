import type { DailyReport, HoanCanh, KhoangQuayLai, NhomDung, TyLe } from "./types";

// Hàm thuần cho trang Báo cáo hằng ngày. formatTyLe cùng quy tắc với mẫu email ở backend.

const GIO_MS = 3_600_000;
const MIN_NGUOI_GHI_PHAN_TRAM = 10;

/** Ngày hôm qua theo giờ Việt Nam (UTC+7), dạng "YYYY-MM-DD". */
export function homQuaVN(now: Date): string {
  return new Date(now.getTime() + 7 * GIO_MS - 24 * GIO_MS).toISOString().slice(0, 10);
}

export function ngayVN(day: string): string {
  return day.split("-").reverse().join("/");
}

/** Dưới 10 người chỉ ghi "3/8": phần trăm trên vài người dễ gây hiểu lầm. */
export function formatTyLe({ tu, mau }: TyLe): string {
  if (mau === 0) return "chưa đủ dữ liệu";
  return mau < MIN_NGUOI_GHI_PHAN_TRAM ? `${tu}/${mau}` : `${tu}/${mau} (${Math.round((tu / mau) * 100)}%)`;
}

export const NHAN_DUNG: Record<NhomDung, string> = {
  "0": "Mở rồi thoát",
  "1-3": "Câu 1–3",
  "4-6": "Câu 4–6",
  "7-9": "Câu 7–9",
};

export const NHAN_HOAN_CANH: Record<HoanCanh, string> = {
  het_15_phut: "Hết 15 phút",
  dang_co_vip: "Đang có VIP",
  chua_vip_con_gio: "Chưa có VIP, còn giờ",
};

export const KHOANG_QUAY_LAI: KhoangQuayLai[] = ["1", "2-3", "4-7", "8-14", "15-30"];

/** { "1-3": 4, "4-6": 0 } -> "Câu 1–3: 4" (bỏ mục bằng 0). */
export function moTaDem<K extends string>(dem: Record<K, number>, nhan: Record<K, string>): string {
  return (Object.keys(nhan) as K[])
    .filter((k) => dem[k] > 0)
    .map((k) => `${nhan[k]}: ${dem[k]}`)
    .join(" · ");
}

export function khongCoDuLieu(r: DailyReport): boolean {
  const t = r.tomTat;
  return t.dangKy + t.dangKyTruoc + t.coHoc + t.coHocTruoc + r.nguoiMoi.dangKy + r.choVip.dangCho === 0 && r.choVip.trungViGio === null;
}

export const GIOI_HAN_SO_LIEU = [
  "Phiên dừng vì hết tim cũng được tính là bỏ dở, vì hệ thống chưa ghi lại lúc hết tim.",
  "\"Hết 15 phút\" xét theo cả ngày: bé bỏ bài từ sớm rồi học bài khác tới hết giờ vẫn được ghi như vậy.",
  "Bé mở lại một bài mà không trả lời câu nào thì không biết ngày mở lại.",
  "Câu trả lời khi ôn tập cũng tính vào số câu của bài, nên một số ít bài bỏ dở có thể hiện là làm hết.",
  "Gia hạn VIP đã hết hạn thì khoảng trống giữa hai lần bị coi là có VIP.",
  "Chưa biết người vào trang mà không đăng ký, bé dừng ở màn hình nào và bị chặn ở đâu.",
];
