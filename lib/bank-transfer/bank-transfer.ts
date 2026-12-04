// [PLAN.md muc 103 dot 2] Trang "Chuyen khoan": tra ma don (SV + 8 ky tu) + xac nhan DA NHAN tien (nhap lai so tien tren sao ke).
// Logic THUAN (khong DOM, khong goi API) — co test o __tests__/bank-transfer.test.ts. API: lib/api/bank-transfer.ts.

export type TrangThaiThanhToan = "pending" | "succeeded" | "failed" | "refunded";

// Khop hop dong backend GET /admin/payments/bank-transfer/:code.
export interface BankTransferLookup {
  code: string;
  status: TrangThaiThanhToan;
  expired: boolean;
  amountVnd: number;
  createdAt: string;
  user: { id: string; email: string; name: string };
}

export interface BankTransferConfirmResult {
  code: string;
  status: "succeeded";
  endsAt: string;
}

// ── Danh sách đơn (GET /admin/payments/bank-transfer) ─────────────────────────────────────────────────────────────

export interface BankTransferList {
  items: BankTransferLookup[];
  total: number;
  page: number;
  limit: number;
}

export type LocTrangThai = "pending" | "succeeded" | "all";

export interface BoLocDon {
  q: string;
  status: LocTrangThai;
  days: number;
  page: number;
}

export const LIMIT_DANH_SACH = 20;

export const LOC_TRANG_THAI: ReadonlyArray<{ value: LocTrangThai; nhan: string }> = [
  { value: "pending", nhan: "Đang chờ" },
  { value: "succeeded", nhan: "Đã kích hoạt" },
  { value: "all", nhan: "Tất cả" },
];

export const LOC_NGAY: ReadonlyArray<{ value: number; nhan: string }> = [
  { value: 7, nhan: "7 ngày" },
  { value: 30, nhan: "30 ngày" },
  { value: 0, nhan: "Tất cả" },
];

/** Tham số truy vấn gửi backend: q chỉ có khi không rỗng (sau khi cắt khoảng trắng); còn lại luôn có. */
export function dungThamSoDanhSach(f: BoLocDon): Record<string, string> {
  const q = f.q.trim();
  return {
    ...(q ? { q } : {}),
    status: f.status,
    days: String(f.days),
    page: String(f.page),
    limit: String(LIMIT_DANH_SACH),
  };
}

export function tongSoTrang(total: number, limit: number): number {
  const l = Number.isFinite(limit) && limit > 0 ? limit : LIMIT_DANH_SACH;
  return Math.max(1, Math.ceil(total / l));
}

/** Phản hồi không đúng hình dạng { items: mảng } (vd `[]` mặc định của ApiMock khi chưa khai báo) -> danh sách rỗng, không vỡ trang. */
export function chuanHoaDanhSach(data: unknown): BankTransferList {
  const rong: BankTransferList = { items: [], total: 0, page: 1, limit: LIMIT_DANH_SACH };
  if (!data || typeof data !== "object" || Array.isArray(data)) return rong;
  const d = data as Partial<BankTransferList>;
  if (!Array.isArray(d.items)) return rong;
  return {
    items: d.items,
    total: typeof d.total === "number" ? d.total : d.items.length,
    page: typeof d.page === "number" ? d.page : 1,
    limit: typeof d.limit === "number" ? d.limit : LIMIT_DANH_SACH,
  };
}

const MA_DON_REGEX = /^SV[A-HJ-NP-Z2-9]{8}$/;

/** Bo khoang trang, viet HOA — khach / admin hay go thuong hoac chep kem dau cach. */
export function chuanHoaMa(input: string): string {
  return input.replace(/\s+/g, "").toUpperCase();
}

export function hopLeMa(code: string): boolean {
  return MA_DON_REGEX.test(code);
}

/** 399000 -> "399.000đ". */
export function dinhDangVnd(n: number): string {
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".") + "đ";
}

export interface TrangThaiDon {
  nhan: string;
  coTheXacNhan: boolean;
  canhBao: string | null;
}

/** Nhan hien thi + co cho xac nhan hay khong. Don qua 15 phut van `pending` va VAN xac nhan duoc (khach chuyen tre). */
export function trangThaiDon(l: Pick<BankTransferLookup, "status" | "expired">): TrangThaiDon {
  if (l.status === "succeeded") return { nhan: "Đã kích hoạt", coTheXacNhan: false, canhBao: null };
  if (l.status === "pending") {
    return l.expired
      ? {
          nhan: "Quá 15 phút (chuyển trễ vẫn xác nhận được)",
          coTheXacNhan: true,
          canhBao: "Đơn đã quá 15 phút — đối chiếu kỹ sao kê trước khi xác nhận.",
        }
      : { nhan: "Đang chờ tiền", coTheXacNhan: true, canhBao: null };
  }
  return { nhan: "Không dùng được", coTheXacNhan: false, canhBao: null };
}

export interface KetQuaSoTien {
  hopLe: boolean;
  soTien: number | null;
  loi: string | null;
}

const LOI_NHAP = "Nhập số tiền thực nhận trên sao kê.";

/**
 * Doc so tien admin go (399000 / 399.000 / 399,000 / 399.000đ / "399 000 VND") va doi chieu voi so tien cua don.
 * Dau . hoac , CHI duoc hieu la ngan cach hang nghin (nhom 3 chu so) — "399.5" khong hop le, tranh doc nham thanh 3995.
 */
export function kiemTraSoTien(nhap: string, amountVnd: number): KetQuaSoTien {
  const sach = nhap.replace(/\s+/g, "").replace(/(vnd|đ|d)$/i, "");
  let soTien: number | null = null;
  if (/^\d+$/.test(sach)) soTien = Number(sach);
  else if (/^\d{1,3}([.,]\d{3})+$/.test(sach)) soTien = Number(sach.replace(/[.,]/g, ""));
  if (soTien === null || !Number.isSafeInteger(soTien) || soTien <= 0) return { hopLe: false, soTien: null, loi: LOI_NHAP };
  if (soTien !== amountVnd) {
    return { hopLe: false, soTien, loi: `Số tiền không khớp đơn (đơn: ${dinhDangVnd(amountVnd)}).` };
  }
  return { hopLe: true, soTien, loi: null };
}
