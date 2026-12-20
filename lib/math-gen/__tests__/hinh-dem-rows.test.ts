// 12 câu hình đếm lớp 2 (mục 108 đợt 2): 6 hình W14 (ba điểm thẳng hàng) + 6 hình W15 (đếm tứ giác kể cả hình ghép).
import { describe, it, expect } from "vitest";
import { skillLabel } from "../labels";
import { demTuGiac, kiemHinh, thangHang, type Diem } from "../hinh-dem/hinh-hoc";
import { HINH_W14 } from "../hinh-dem/hinh-w14";
import { HINH_W15 } from "../hinh-dem/hinh-w15";
import { buildHinhDemRows, doLechBaDiem, NGUONG_LECH } from "../hinh-dem/hinh-dem-rows";

const rows = buildHinhDemRows();
const w14 = rows.filter((r) => r.lessonCode === "G2_W14_MATH");
const w15 = rows.filter((r) => r.lessonCode === "G2_W15_MATH");
const diemTheoTen = (r: (typeof rows)[number]) => new Map<string, Diem>(r.diem.map((p) => [p.ten, p]));
const bo3 = (r: (typeof rows)[number], s: string) => s.split(", ").map((t) => diemTheoTen(r).get(t)!) as [Diem, Diem, Diem];

describe("12 hình đếm lớp 2", () => {
  it("12 dòng: 6 mỗi tuần, W14 trước W15; ảnh khác nhau, đúng khuôn tên ND-05", () => {
    expect(rows).toHaveLength(12);
    expect(w14).toHaveLength(6);
    expect(w15).toHaveLength(6);
    expect(rows.slice(0, 6).every((r) => r.lessonCode === "G2_W14_MATH")).toBe(true);
    const moi = rows.map((r) => r.moi);
    expect(new Set(moi).size).toBe(12);
    for (const m of moi) expect(m).toMatch(/^images\/grade2\/math\/g2_(thang_hang|tu_giac)_[1-6]_1\.webp$/);
  });

  it("đặc tả hình hợp lệ (kiemHinh rỗng) cho cả 12", () => {
    for (const h of [...HINH_W14, ...HINH_W15]) expect(kiemHinh(h)).toEqual([]);
  });

  it("mỗi dòng: 4 lựa chọn khác nhau chứa đáp án, skill tiếng Việt, đề không trùng trong tuần, không có undefined / NaN", () => {
    for (const r of rows) {
      expect(r.options).toHaveLength(4);
      expect(new Set(r.options).size).toBe(4);
      expect(r.options).toContain(r.correctAnswer);
      expect(r.skill).toBe(skillLabel("geometry"));
      expect(`${r.prompt} ${r.options.join(" ")}`).not.toMatch(/undefined|NaN/);
    }
    for (const tuan of [w14, w15]) expect(new Set(tuan.map((r) => r.prompt)).size).toBe(6);
  });
});

describe("W14 — ba điểm thẳng hàng", () => {
  it("đề hỏi 'thẳng hàng'; lựa chọn dạng 'B, D, C' (nhãn theo bảng chữ cái)", () => {
    for (const r of w14) {
      expect(r.kieu).toBe("ba_diem_thang_hang");
      expect(r.prompt).toMatch(/thẳng hàng/);
      for (const o of r.options) expect(o).toMatch(/^[A-Z], [A-Z], [A-Z]$/);
      for (const o of r.options) expect(o.split(", ")).toEqual([...o.split(", ")].sort());
    }
  });

  it("đúng 1 lựa chọn thẳng hàng và nó là đáp án; mọi nhiễu lệch rõ (≥ 12% khung)", () => {
    expect(NGUONG_LECH).toBeCloseTo(0.12 * 1024, 6);
    for (const r of w14) {
      const thang = r.options.filter((o) => thangHang(...bo3(r, o)));
      expect(thang).toEqual([r.correctAnswer]);
      for (const o of r.options.filter((x) => x !== r.correctAnswer)) {
        expect(doLechBaDiem(...bo3(r, o))).toBeGreaterThanOrEqual(NGUONG_LECH);
      }
    }
  });

  it("doLechBaDiem: bộ ba gần thẳng hàng cho độ lệch nhỏ, bộ ba thẳng hàng cho 0", () => {
    const p = (x: number, y: number): Diem => ({ ten: "?", x, y });
    expect(doLechBaDiem(p(0, 0), p(100, 0), p(200, 0))).toBeCloseTo(0, 6);
    expect(doLechBaDiem(p(0, 0), p(100, 10), p(200, 0))).toBeCloseTo(10, 0);
  });

  it("có hình chỉ có chấm (không đoạn nối) và hình có đoạn nối", () => {
    expect(w14.some((r) => r.doan.length === 0)).toBe(true);
    expect(w14.some((r) => r.doan.length > 0)).toBe(true);
  });
});

describe("W15 — đếm tứ giác kể cả hình ghép", () => {
  it("đề có 'kể cả hình ghép'; đáp án = số tứ giác đếm từ hình thật", () => {
    for (const r of w15) {
      expect(r.kieu).toBe("tu_giac_ghep");
      expect(r.prompt).toMatch(/kể cả hình ghép/);
      expect(r.correctAnswer).toBe(String(demTuGiac(r).tatCa));
    }
  });

  it("lựa chọn là số 1..12; không nhiễu nào bằng kết quả của cách đếm khác (chỉ ô nhỏ nhất)", () => {
    for (const r of w15) {
      const { chiONho } = demTuGiac(r);
      for (const o of r.options) {
        expect(Number.isInteger(Number(o))).toBe(true);
        expect(Number(o)).toBeGreaterThanOrEqual(1);
        expect(Number(o)).toBeLessThanOrEqual(12);
      }
      for (const o of r.options.filter((x) => x !== r.correctAnswer)) expect(Number(o)).not.toBe(chiONho);
    }
  });

  it("6 hình cho ít nhất 3 đáp án khác nhau", () => {
    expect(new Set(w15.map((r) => r.correctAnswer)).size).toBeGreaterThanOrEqual(3);
  });
});
