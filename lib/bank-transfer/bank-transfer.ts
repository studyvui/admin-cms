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
