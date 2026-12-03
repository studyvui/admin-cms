import { describe, expect, it } from "vitest";
import { chuanHoaMa, dinhDangVnd, hopLeMa, kiemTraSoTien, trangThaiDon } from "../bank-transfer";

// [PLAN.md muc 103 dot 2] Trang "Chuyen khoan": tra ma don + xac nhan da nhan tien. Logic thuan, khong DOM.

describe("chuanHoaMa / hopLeMa", () => {
  it("bo khoang trang va viet HOA", () => {
    expect(chuanHoaMa(" sv7k 3m9qx2 ")).toBe("SV7K3M9QX2");
    expect(chuanHoaMa("")).toBe("");
  });

  it("hop le: SV + 8 ky tu A-HJ-NP-Z2-9", () => {
    expect(hopLeMa("SV7K3M9QX2")).toBe(true);
    expect(hopLeMa("SVAAAAAAAA")).toBe(true);
    expect(hopLeMa("SV99999999")).toBe(true);
  });

  it("khong hop le: ky tu bi loai (I, O, 0, 1), sai do dai, sai tien to, chu thuong", () => {
    for (const ma of ["SV0AAAAAAA", "SVIAAAAAAA", "SVOAAAAAAA", "SV1AAAAAAA", "SVAAAAAAA", "SVAAAAAAAAA", "XXAAAAAAAA", "svaaaaaaaa", "", " "]) {
      expect(hopLeMa(ma), ma).toBe(false);
    }
  });
});

describe("dinhDangVnd", () => {
  it("dau cham hang nghin + chu d", () => {
    expect(dinhDangVnd(399000)).toBe("399.000đ");
    expect(dinhDangVnd(0)).toBe("0đ");
    expect(dinhDangVnd(1200000)).toBe("1.200.000đ");
  });
});

describe("trangThaiDon", () => {
  it("pending chua het han -> Dang cho tien, xac nhan duoc, khong canh bao", () => {
    expect(trangThaiDon({ status: "pending", expired: false })).toEqual({ nhan: "Đang chờ tiền", coTheXacNhan: true, canhBao: null });
  });

  it("pending da qua 15 phut -> van xac nhan duoc (chuyen tre) kem canh bao", () => {
    const r = trangThaiDon({ status: "pending", expired: true });
    expect(r.nhan).toBe("Quá 15 phút (chuyển trễ vẫn xác nhận được)");
    expect(r.coTheXacNhan).toBe(true);
    expect(r.canhBao).toBe("Đơn đã quá 15 phút — đối chiếu kỹ sao kê trước khi xác nhận.");
  });

  it("succeeded -> Da kich hoat, KHONG xac nhan duoc", () => {
    expect(trangThaiDon({ status: "succeeded", expired: false })).toEqual({ nhan: "Đã kích hoạt", coTheXacNhan: false, canhBao: null });
  });

  it("failed / refunded -> Khong dung duoc, KHONG xac nhan duoc", () => {
    for (const status of ["failed", "refunded"] as const) {
      expect(trangThaiDon({ status, expired: false })).toEqual({ nhan: "Không dùng được", coTheXacNhan: false, canhBao: null });
    }
  });

  it("expired chi co nghia voi pending: succeeded + expired:true van la Da kich hoat", () => {
    expect(trangThaiDon({ status: "succeeded", expired: true }).coTheXacNhan).toBe(false);
  });
});

describe("kiemTraSoTien", () => {
  const DON = 399000;

  it("chap nhan 399000, 399.000, 399,000, 399.000đ, co khoang trang", () => {
    for (const nhap of ["399000", "399.000", "399,000", "399.000đ", " 399 000 ", "399.000 VND", "399000d"]) {
      expect(kiemTraSoTien(nhap, DON), nhap).toEqual({ hopLe: true, soTien: 399000, loi: null });
    }
  });

  it("khong phai so / rong / so thap phan / so am -> loi nhap, soTien null", () => {
    for (const nhap of ["", "   ", "abc", "399.5", "399.0000", "-399000", "0", "0đ"]) {
      expect(kiemTraSoTien(nhap, DON), nhap).toEqual({ hopLe: false, soTien: null, loi: "Nhập số tiền thực nhận trên sao kê." });
    }
  });

  it("khac so tien cua don -> khong hop le, tra so da doc + noi so tien cua don", () => {
    expect(kiemTraSoTien("100000", DON)).toEqual({ hopLe: false, soTien: 100000, loi: "Số tiền không khớp đơn (đơn: 399.000đ)." });
    expect(kiemTraSoTien("399001", DON).hopLe).toBe(false);
  });
});
