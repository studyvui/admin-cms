// Hình học thuần cho dạng bài hình đếm lớp 2 (PLAN mục 108 đợt 2): thẳng hàng, đếm tứ giác kể cả hình ghép.
import { describe, it, expect } from "vitest";
import { thangHang, khoangCachDenDuong, demTuGiac, kiemHinh, type Diem, type HinhDem } from "../hinh-dem/hinh-hoc";

// Điểm trên lưới: cột c, hàng r → (200 + 300c, 200 + 300r).
const d = (ten: string, c: number, r: number): Diem => ({ ten, x: 200 + 300 * c, y: 200 + 300 * r });
const hinh = (id: string, diem: Diem[], doan: [string, string][]): HinhDem => ({ id, kieu: "tu_giac_ghep", diem, doan });

// 2 ô vuông cạnh nhau: A B C / D E F, chỉ có khung và 1 đoạn dọc giữa.
const HANG_TREN = [d("A", 0, 0), d("B", 1, 0), d("C", 2, 0)];
const HANG_DUOI = [d("D", 0, 1), d("E", 1, 1), d("F", 2, 1)];
const KHUNG_2_O: [string, string][] = [["A", "C"], ["D", "F"], ["A", "D"], ["B", "E"], ["C", "F"]];
const F1 = hinh("F1", [...HANG_TREN, ...HANG_DUOI], KHUNG_2_O);
const F2 = hinh("F2", [
  ...HANG_TREN, ...HANG_DUOI, d("G", 0, 2), d("H", 1, 2), d("I", 2, 2),
], [["A", "C"], ["D", "F"], ["G", "I"], ["A", "G"], ["B", "H"], ["C", "I"]]);
const F3 = hinh("F3", [...HANG_TREN, ...HANG_DUOI], [...KHUNG_2_O, ["A", "E"]]);
const F4 = hinh("F4", [
  { ten: "A", x: 500, y: 200 }, { ten: "B", x: 200, y: 800 }, { ten: "C", x: 800, y: 800 }, { ten: "D", x: 500, y: 800 },
], [["A", "B"], ["A", "C"], ["B", "C"], ["A", "D"]]);
const F5 = hinh("F5", [d("A", 0, 0), d("B", 2, 0), d("C", 2, 1), d("D", 0, 1)], [["A", "B"], ["B", "C"], ["C", "D"], ["D", "A"], ["A", "C"]]);

describe("thangHang / khoangCachDenDuong", () => {
  const p = (x: number, y: number): Diem => ({ ten: "?", x, y });
  it("ba điểm trên một đường thẳng → đúng; lệch nhẹ → sai", () => {
    expect(thangHang(p(0, 0), p(1, 1), p(2, 2))).toBe(true);
    expect(thangHang(p(0, 0), p(1, 1), p(2, 3))).toBe(false);
  });
  it("khoảng cách từ điểm tới đường thẳng qua hai điểm", () => {
    expect(khoangCachDenDuong(p(0, 10), p(0, 0), p(10, 0))).toBeCloseTo(10, 6);
    expect(khoangCachDenDuong(p(50, 10), p(0, 0), p(10, 0))).toBeCloseTo(10, 6); // đường thẳng, không phải đoạn
  });
});

describe("demTuGiac — đếm từ hình học thật, kể cả hình ghép", () => {
  it("F1: chữ nhật 2 ô vuông = 2 ô + cả hình = 3 (chỉ ô nhỏ: 2)", () => {
    expect(demTuGiac(F1)).toEqual({ tatCa: 3, chiONho: 2 });
  });
  it("F2: lưới 2×2 = mọi hình chữ nhật: 4 ô + 4 cặp + 1 cả hình = 9 (chỉ ô nhỏ: 4)", () => {
    expect(demTuGiac(F2)).toEqual({ tatCa: 9, chiONho: 4 });
  });
  it("F3: thêm đường chéo ô trái → thêm 1 hình thang (nửa ô trái + ô phải): 4; chỉ ô phải còn nguyên", () => {
    expect(demTuGiac(F3)).toEqual({ tatCa: 4, chiONho: 1 });
  });
  it("F4: tam giác ABC + D trên BC + AD → 0 (tam giác không đếm; ABDC có góc bẹt tại D)", () => {
    expect(demTuGiac(F4)).toEqual({ tatCa: 0, chiONho: 0 });
  });
  it("F5: chữ nhật có một đường chéo → 1 (đường chéo cắt qua lòng nên không phải ô nhỏ)", () => {
    expect(demTuGiac(F5)).toEqual({ tatCa: 1, chiONho: 0 });
  });
  it("không đếm đa giác tự cắt: 4 điểm góc nhưng chỉ có 2 đường chéo → 0", () => {
    const x = hinh("X", [d("A", 0, 0), d("B", 2, 0), d("C", 2, 1), d("D", 0, 1), { ten: "O", x: 500, y: 350 }], [["A", "C"], ["B", "D"]]);
    expect(demTuGiac(x).tatCa).toBe(0);
  });
});

describe("demTuGiac — hình nơ (bow-tie)", () => {
  it("2 đường chéo cắt nhau tại O + 2 cạnh dọc, không có cạnh trên / dưới → 0 (không phải tứ giác)", () => {
    const x = hinh("NO", [
      { ten: "A", x: 200, y: 200 }, { ten: "B", x: 800, y: 200 }, { ten: "C", x: 800, y: 500 }, { ten: "D", x: 200, y: 500 }, { ten: "O", x: 500, y: 350 },
    ], [["A", "C"], ["C", "B"], ["B", "D"], ["D", "A"]]);
    expect(kiemHinh(x)).toEqual([]);
    expect(demTuGiac(x).tatCa).toBe(0);
  });
});

describe("kiemHinh", () => {
  it("F1..F5 hợp lệ", () => {
    for (const h of [F1, F2, F3, F4, F5]) expect(kiemHinh(h)).toEqual([]);
  });
  it("hai đoạn cắt nhau mà thiếu giao điểm → báo lỗi; thêm giao điểm O → hợp lệ", () => {
    const diem = [{ ten: "A", x: 200, y: 200 }, { ten: "C", x: 800, y: 800 }, { ten: "B", x: 800, y: 200 }, { ten: "D", x: 200, y: 800 }];
    const doan: [string, string][] = [["A", "C"], ["B", "D"]];
    expect(kiemHinh({ id: "X", kieu: "tu_giac_ghep", diem, doan }).length).toBeGreaterThanOrEqual(1);
    expect(kiemHinh({ id: "X", kieu: "tu_giac_ghep", diem: [...diem, { ten: "O", x: 500, y: 500 }], doan })).toEqual([]);
  });
  it("tên điểm trùng, đoạn nhắc điểm không có, điểm ngoài khung [100, 924] đều bị báo", () => {
    expect(kiemHinh(hinh("T", [d("A", 0, 0), d("A", 1, 0)], [])).length).toBeGreaterThanOrEqual(1);
    expect(kiemHinh(hinh("T", [d("A", 0, 0), d("B", 1, 0)], [["A", "Z"]])).length).toBeGreaterThanOrEqual(1);
    expect(kiemHinh(hinh("T", [{ ten: "A", x: 50, y: 500 }, d("B", 1, 0)], [])).length).toBeGreaterThanOrEqual(1);
  });
});
