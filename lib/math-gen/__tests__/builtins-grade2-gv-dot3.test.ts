// ============================================================
// STUDYVUI — Test 3 dạng bài Toán lớp 2 chuẩn giáo viên, đợt 3 (PLAN mục 108 đợt 3, 2026-12-20).
// Stress-test 500 lần mỗi hàm: đáp án đúng, 4 lựa chọn khác nhau, mọi lựa chọn trong phạm vi lớp 2.
// ============================================================
import { describe, it, expect } from "vitest";
import type { RawGenerated } from "../types";
import { gioKetThuc, ngayCungThu, timHaiSoTheoDieuKien } from "../builtins-grade2-gen-c";

const RUNS = 500;

function ints(s: string): number[] {
  return (s.match(/\d+/g) ?? []).map(Number);
}

function checkChung(r: RawGenerated): void {
  expect(r.options).toHaveLength(4);
  expect(new Set(r.options).size).toBe(4);
  expect(r.options).toContain(r.correct_answer);
  for (const o of r.options) expect(o).not.toMatch(/-/);
}

describe("gioKetThuc (T16: giờ kết thúc = giờ bắt đầu + thời gian kéo dài)", () => {
  it("kết thúc = bắt đầu + thời lượng ≤ 12; mọi lựa chọn là 'N giờ' trong 1..12; có nhiễu 'bắt đầu − thời lượng'", () => {
    const gen = gioKetThuc();
    for (let i = 0; i < RUNS; i++) {
      const r = gen();
      checkChung(r);
      expect(ints(r.text)).toHaveLength(2);
      const [s, d] = ints(r.text);
      expect(s).toBeGreaterThanOrEqual(6);
      expect(s).toBeLessThanOrEqual(10);
      expect(d).toBeGreaterThanOrEqual(1);
      expect(d).toBeLessThanOrEqual(4);
      expect(r.correct_answer).toBe(`${s + d} giờ`);
      expect(s + d).toBeLessThanOrEqual(12);
      expect(r.options).toContain(`${s - d} giờ`);
      for (const o of r.options) {
        expect(o).toMatch(/^\d+ giờ$/);
        const n = ints(o)[0];
        expect(n).toBeGreaterThanOrEqual(1);
        expect(n).toBeLessThanOrEqual(12);
      }
    }
  });

  it("đề nói rõ 'kết thúc lúc mấy giờ' và có nhiều ngữ cảnh khác nhau", () => {
    const gen = gioKetThuc();
    const dau = new Set<string>();
    for (let i = 0; i < RUNS; i++) {
      const r = gen();
      expect(r.text).toContain("kết thúc lúc mấy giờ");
      dau.add(r.text.split(" bắt đầu")[0]);
    }
    expect(dau.size).toBeGreaterThanOrEqual(3);
  });
});

describe("ngayCungThu (T16: ngày của cùng thứ ở tuần sau / tuần trước)", () => {
  it("đáp án = ngày ± 7 đúng chiều, trong 1..28; có nhiễu 'giữ nguyên ngày'; mọi lựa chọn trong 1..31", () => {
    const gen = ngayCungThu();
    let sau = 0;
    let truoc = 0;
    for (let i = 0; i < RUNS; i++) {
      const r = gen();
      checkChung(r);
      expect(ints(r.text)).toHaveLength(1);
      const ngay = ints(r.text)[0];
      const laSau = r.text.includes("tuần sau");
      const laTruoc = r.text.includes("tuần trước");
      expect(laSau !== laTruoc).toBe(true);
      const kq = laSau ? ngay + 7 : ngay - 7;
      if (laSau) {
        sau++;
        expect(ngay).toBeGreaterThanOrEqual(2);
        expect(ngay).toBeLessThanOrEqual(21);
      } else {
        truoc++;
        expect(ngay).toBeGreaterThanOrEqual(8);
        expect(ngay).toBeLessThanOrEqual(28);
      }
      expect(r.correct_answer).toBe(String(kq));
      expect(kq).toBeGreaterThanOrEqual(1);
      expect(kq).toBeLessThanOrEqual(28);
      expect(r.options).toContain(String(ngay));
      for (const o of r.options) {
        expect(Number(o)).toBeGreaterThanOrEqual(1);
        expect(Number(o)).toBeLessThanOrEqual(31);
      }
    }
    expect(sau).toBeGreaterThan(0);
    expect(truoc).toBeGreaterThan(0);
  });

  it("thứ trong đề là một trong 7 thứ và lặp lại giống nhau ở hai vế", () => {
    const gen = ngayCungThu();
    for (let i = 0; i < RUNS; i++) {
      const m = /^(Thứ [a-zà-ỹ]+|Chủ nhật) tuần này là ngày \d+\. (Thứ [a-zà-ỹ]+|Chủ nhật) tuần (sau|trước) là ngày bao nhiêu\?$/.exec(gen().text);
      expect(m).not.toBeNull();
      expect(m![1]).toBe(m![2]);
    }
  });
});

describe("timHaiSoTheoDieuKien (T18: tìm hai số theo điều kiện rồi tính tổng)", () => {
  it("đúng MỘT số thứ hai thoả đề (vét 1..100); tổng ≤ 100; mọi lựa chọn trong 1..100; có nhiễu 'số thứ nhất + cận'", () => {
    const gen = timHaiSoTheoDieuKien();
    let sau = 0;
    let truoc = 0;
    for (let i = 0; i < RUNS; i++) {
      const r = gen();
      checkChung(r);
      expect(ints(r.text)).toHaveLength(2);
      const [x, c] = ints(r.text);
      const laSau = r.text.includes("liền sau");
      const laTruoc = r.text.includes("liền trước");
      expect(laSau !== laTruoc).toBe(true);
      const s1 = laSau ? x + 1 : x - 1;
      expect(c).toBe(laSau ? x + 3 : x - 3);
      if (laSau) sau++;
      else truoc++;
      const thoa: number[] = [];
      for (let t = 1; t <= 100; t++) if (laSau ? t > s1 && t < c : t < s1 && t > c) thoa.push(t);
      expect(thoa).toHaveLength(1);
      const tong = s1 + thoa[0];
      expect(tong).toBeLessThanOrEqual(100);
      expect(r.correct_answer).toBe(String(tong));
      expect(r.options).toContain(String(s1 + c));
      for (const o of r.options) {
        expect(Number(o)).toBeGreaterThanOrEqual(1);
        expect(Number(o)).toBeLessThanOrEqual(100);
      }
    }
    expect(sau).toBeGreaterThan(0);
    expect(truoc).toBeGreaterThan(0);
  });
});
