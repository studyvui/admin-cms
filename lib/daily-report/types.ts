// Khớp kiểu DailyReport của backend (modules/admin/daily-report/daily-report.types.ts). Chỉ số tổng hợp, không có tên / email.
export interface HocGi {
  subject: string;
  grade: number;
  soBe: number;
  soCau: number;
}

export type HoanCanh = "het_15_phut" | "dang_co_vip" | "chua_vip_con_gio";
export type NhomDung = "0" | "1-3" | "4-6" | "7-9";
export type KhoangQuayLai = "1" | "2-3" | "4-7" | "8-14" | "15-30";

export interface TyLe {
  tu: number;
  mau: number;
}

export interface DongBoDo {
  code: string;
  name: string;
  subject: string;
  grade: number;
  week: number;
  soBeMo: number;
  soBeBo: number;
  soBeChuaDat: number;
  dungO: Record<NhomDung, number>;
  hoanCanh: Record<HoanCanh, number>;
}

export interface DongLamCham {
  code: string;
  name: string;
  subject: string;
  grade: number;
  soBe: number;
  trungViGiay: number;
}

export interface DailyReport {
  day: string;
  tuNgay: string;
  tomTat: {
    dangKy: number;
    dangKyTruoc: number;
    coHoc: number;
    coHocTruoc: number;
    phutMoiBe: number;
    phutMoiBeTruoc: number;
  };
  canChuY: string[];
  /** datDuNgay: bé đã đạt bài đầu VÀ đăng ký trước ngày báo cáo; hocLai: trong số đó, bé học từ 2 ngày khác nhau. */
  nguoiMoi: { dangKy: number; xacMinh: number; moBai: number; datBai: number; datDuNgay: number; hocLai: number };
  choVip: { trungViGio: number | null; dangCho: number; choQua24h: number };
  hocGi: HocGi[];
  boDo: DongBoDo[];
  lamCham: DongLamCham[];
  quayLai: { coVip: Record<KhoangQuayLai, TyLe>; chuaVip: Record<KhoangQuayLai, TyLe> };
  hetVip: { soBe: number; vanHoc: number };
  xuHuong: { day: string; dangKy: number; coHoc: number }[];
}
