import type { DailyReport, KhoangQuayLai, TyLe } from "../../lib/daily-report/types";

// Dữ liệu BỊA cho trang Báo cáo hằng ngày (repo công khai: không dùng số liệu thật).
const quayLai = (a: TyLe): Record<KhoangQuayLai, TyLe> => ({
  "1": a,
  "2-3": { tu: 2, mau: 5 },
  "4-7": { tu: 0, mau: 0 },
  "8-14": { tu: 0, mau: 0 },
  "15-30": { tu: 0, mau: 0 },
});

export const BAO_CAO_MAU: DailyReport = {
  day: "2026-12-24",
  tuNgay: "2026-12-20",
  tomTat: { dangKy: 6, dangKyTruoc: 4, coHoc: 11, coHocTruoc: 9, phutMoiBe: 14.5, phutMoiBeTruoc: 12 },
  canChuY: ['Bài "Phép cộng mẫu" (Toán lớp 2, tuần 3): 5/7 bé bỏ dở, phần lớn ở câu 1–3'],
  nguoiMoi: { dangKy: 31, xacMinh: 26, moBai: 21, datBai: 14, datDuNgay: 9, hocLai: 8 },
  choVip: { trungViGio: 9, dangCho: 4, choQua24h: 3 },
  hocGi: [{ subject: "english", grade: 1, soBe: 7, soCau: 120 }],
  boDo: [
    {
      code: "MAU_01", name: "Phép cộng mẫu", subject: "math", grade: 2, week: 3, soBeMo: 7, soBeBo: 5, soBeChuaDat: 2,
      dungO: { "0": 1, "1-3": 4, "4-6": 0, "7-9": 0 },
      hoanCanh: { het_15_phut: 1, dang_co_vip: 4, chua_vip_con_gio: 0 },
    },
  ],
  lamCham: [{ code: "MAU_02", name: "Đọc hiểu mẫu", subject: "english", grade: 3, soBe: 4, trungViGiay: 48 }],
  quayLai: { coVip: quayLai({ tu: 9, mau: 20 }), chuaVip: quayLai({ tu: 1, mau: 4 }) },
  hetVip: { soBe: 2, vanHoc: 1 },
  xuHuong: [
    { day: "2026-12-23", dangKy: 4, coHoc: 9 },
    { day: "2026-12-24", dangKy: 6, coHoc: 11 },
  ],
};

const KHONG = quayLai({ tu: 0, mau: 0 });
KHONG["2-3"] = { tu: 0, mau: 0 };
export const BAO_CAO_RONG: DailyReport = {
  day: "2026-12-24",
  tuNgay: "2026-12-20",
  tomTat: { dangKy: 0, dangKyTruoc: 0, coHoc: 0, coHocTruoc: 0, phutMoiBe: 0, phutMoiBeTruoc: 0 },
  canChuY: [],
  nguoiMoi: { dangKy: 0, xacMinh: 0, moBai: 0, datBai: 0, datDuNgay: 0, hocLai: 0 },
  choVip: { trungViGio: null, dangCho: 0, choQua24h: 0 },
  hocGi: [],
  boDo: [],
  lamCham: [],
  quayLai: { coVip: KHONG, chuaVip: KHONG },
  hetVip: { soBe: 0, vanHoc: 0 },
  xuHuong: [{ day: "2026-12-24", dangKy: 0, coHoc: 0 }],
};
