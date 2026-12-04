import { describe, expect, it } from "vitest";
import {
  LIMIT_DANH_SACH,
  LOC_NGAY,
  LOC_TRANG_THAI,
  chuanHoaDanhSach,
  dungThamSoDanhSach,
  tongSoTrang,
} from "../bank-transfer";

// [PLAN.md muc 103 dot 2] Danh sach "Don chuyen khoan": dung tham so loc + chuan hoa phan hoi + so trang. Logic thuan.

describe("dungThamSoDanhSach", () => {
  it("luon co status, days, page, limit; cat khoang trang q", () => {
    expect(dungThamSoDanhSach({ q: "  be@x.vn ", status: "pending", days: 7, page: 2 })).toEqual({
      q: "be@x.vn",
      status: "pending",
      days: "7",
      page: "2",
      limit: "20",
    });
  });

  it("q rong / chi khoang trang -> KHONG co khoa q", () => {
    for (const q of ["", "   "]) {
      expect(dungThamSoDanhSach({ q, status: "all", days: 0, page: 1 })).toEqual({
        status: "all",
        days: "0",
        page: "1",
        limit: "20",
      });
    }
  });

  it("days 0 (tat ca) giu la chuoi '0'", () => {
    expect(dungThamSoDanhSach({ q: "", status: "pending", days: 0, page: 1 }).days).toBe("0");
  });
});

describe("tongSoTrang", () => {
  it("luon >= 1 va lam tron len", () => {
    expect(tongSoTrang(0, 20)).toBe(1);
    expect(tongSoTrang(1, 20)).toBe(1);
    expect(tongSoTrang(40, 20)).toBe(2);
    expect(tongSoTrang(41, 20)).toBe(3);
  });

  it("limit khong hop le -> dung limit mac dinh, khong chia cho 0", () => {
    expect(tongSoTrang(41, 0)).toBe(3);
    expect(tongSoTrang(41, Number.NaN)).toBe(3);
  });
});

describe("chuanHoaDanhSach", () => {
  const rong = { items: [], total: 0, page: 1, limit: LIMIT_DANH_SACH };

  it("phan hoi khong phai {items: mang} (vd [] mac dinh cua ApiMock, null, chuoi) -> rong mac dinh", () => {
    for (const x of [[], null, undefined, {}, { items: "x" }, "abc", 5]) {
      expect(chuanHoaDanhSach(x)).toEqual(rong);
    }
  });

  it("giu nguyen items / total / page / limit khi dung hinh dang", () => {
    const a = { code: "SVAAAAAAAA" };
    expect(chuanHoaDanhSach({ items: [a], total: 5, page: 2, limit: 20 })).toEqual({ items: [a], total: 5, page: 2, limit: 20 });
  });

  it("thieu total / page / limit -> dung gia tri an toan", () => {
    const a = { code: "SVAAAAAAAA" };
    expect(chuanHoaDanhSach({ items: [a] })).toEqual({ items: [a], total: 1, page: 1, limit: LIMIT_DANH_SACH });
  });
});

describe("nhan bo loc", () => {
  it("LOC_TRANG_THAI dung thu tu va nhan", () => {
    expect(LOC_TRANG_THAI).toEqual([
      { value: "pending", nhan: "Đang chờ" },
      { value: "succeeded", nhan: "Đã kích hoạt" },
      { value: "all", nhan: "Tất cả" },
    ]);
  });

  it("LOC_NGAY dung thu tu va nhan", () => {
    expect(LOC_NGAY).toEqual([
      { value: 7, nhan: "7 ngày" },
      { value: 30, nhan: "30 ngày" },
      { value: 0, nhan: "Tất cả" },
    ]);
  });
});
