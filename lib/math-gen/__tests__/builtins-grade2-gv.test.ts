// ============================================================
// STUDYVUI — Test 3 dạng bài Toán lớp 2 chuẩn giáo viên (PLAN mục 108 đợt 1).
// Stress-test 500 lần mỗi hàm: đáp án đúng, 4 lựa chọn khác nhau, không số âm.
// ============================================================
import { describe, it, expect } from "vitest";
import type { RawGenerated } from "../types";
import { giaiToanHonKemNguoc, doiTuanNgay, daySoBuocLon } from "../builtins-grade2-gen-c";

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

describe("giaiToanHonKemNguoc (T7: biết A, 'nhiều/ít hơn B k', tìm B)", () => {
  it("đáp án đúng chiều, trong 1..100, có đáp án nhiễu tính nhầm chiều", () => {
    const gen = giaiToanHonKemNguoc(10, 90);
    for (let i = 0; i < RUNS; i++) {
      const r = gen();
      checkChung(r);
      const [a, k] = ints(r.text);
      expect(ints(r.text)).toHaveLength(2);
      const nhieuHon = r.text.includes("nhiều hơn");
      const itHon = r.text.includes("ít hơn");
      expect(nhieuHon !== itHon).toBe(true);
      const dung = nhieuHon ? a - k : a + k;
      const nham = nhieuHon ? a + k : a - k;
      expect(Number(r.correct_answer)).toBe(dung);
      expect(dung).toBeGreaterThanOrEqual(1);
      expect(dung).toBeLessThanOrEqual(100);
      expect(r.options).toContain(String(nham));
    }
  });

  it("mọi lựa chọn nằm trong 1..100 (phạm vi số của lớp 2)", () => {
    const gen = giaiToanHonKemNguoc(10, 90);
    for (let i = 0; i < RUNS; i++) {
      for (const o of gen().options) {
        expect(Number(o)).toBeGreaterThanOrEqual(1);
        expect(Number(o)).toBeLessThanOrEqual(100);
      }
    }
  });

  it("ngữ cảnh 'đội ... bạn' chỉ dùng số hợp lý (≤ 45 bạn)", () => {
    const gen = giaiToanHonKemNguoc(10, 90);
    for (let i = 0; i < RUNS; i++) {
      const r = gen();
      if (r.text.startsWith("Đội")) expect(ints(r.text)[0]).toBeLessThanOrEqual(45);
    }
  });
});

describe("doiTuanNgay (T16: đổi tuần ra ngày, so sánh khoảng thời gian)", () => {
  it("đáp án = |7·tuần − ngày| hoặc 7·tuần, luôn ≥ 1", () => {
    const gen = doiTuanNgay();
    for (let i = 0; i < RUNS; i++) {
      const r = gen();
      checkChung(r);
      const t = Number(/(\d+) tuần/.exec(r.text)?.[1]);
      const dm = /(\d+) ngày/.exec(r.text);
      expect(t).toBeGreaterThanOrEqual(1);
      expect(t).toBeLessThanOrEqual(4);
      const dung = dm ? Math.abs(t * 7 - Number(dm[1])) : t * 7;
      expect(Number(r.correct_answer)).toBe(dung);
      expect(dung).toBeGreaterThanOrEqual(1);
    }
  });

  it("câu 'hơn' / 'ngắn hơn' khớp chiều so sánh (không để đáp án âm ẩn)", () => {
    const gen = doiTuanNgay();
    for (let i = 0; i < RUNS; i++) {
      const r = gen();
      const t = Number(/(\d+) tuần/.exec(r.text)?.[1]);
      const dm = /(\d+) ngày/.exec(r.text);
      if (!dm) continue;
      const d = Number(dm[1]);
      if (r.text.includes("ngắn hơn")) expect(d).toBeLessThan(t * 7);
      else expect(d).toBeGreaterThan(t * 7);
    }
  });
});

describe("daySoBuocLon (T17-18: dãy cộng đều bước 3–12, điền 3 số tiếp theo)", () => {
  it("đáp án 'x, y, z' đúng quy luật, mọi số ≤ 100, có nhiễu bước lệch ±1", () => {
    const gen = daySoBuocLon();
    for (let i = 0; i < RUNS; i++) {
      const r = gen();
      checkChung(r);
      const nums = ints(r.text);
      expect(nums).toHaveLength(4);
      const s = nums[1] - nums[0];
      expect(s).toBeGreaterThanOrEqual(3);
      expect(s).toBeLessThanOrEqual(12);
      expect(nums[2] - nums[1]).toBe(s);
      expect(nums[3] - nums[2]).toBe(s);
      const n4 = nums[3];
      expect(r.correct_answer).toBe(`${n4 + s}, ${n4 + 2 * s}, ${n4 + 3 * s}`);
      expect(n4 + 3 * s).toBeLessThanOrEqual(100);
      for (const o of r.options) expect(o).toMatch(/^\d+, \d+, \d+$/);
      const buocNhieu = r.options.some((o) => {
        const [x, y, z] = ints(o);
        return y - x === z - y && Math.abs(y - x) !== s && Math.abs(Math.abs(y - x) - s) === 1;
      });
      expect(buocNhieu).toBe(true);
    }
  });

  it("mọi số trong MỌI lựa chọn (kể cả lựa chọn sai) ≤ 100", () => {
    const gen = daySoBuocLon();
    for (let i = 0; i < RUNS; i++) {
      for (const o of gen().options) for (const n of ints(o)) expect(n).toBeLessThanOrEqual(100);
    }
  });
});

// ---------- Task 2: mẫu mới + nhãn nguồn ----------
import { GRADE2_BUILTIN_TEMPLATES } from "../builtins-grade2";
import { nhanNguon } from "../template-badge";

describe("6 mẫu chuẩn giáo viên trong GRADE2_BUILTIN_TEMPLATES (đợt 1: 3 mẫu, đợt 3: 3 mẫu)", () => {
  const byId = (id: string) => GRADE2_BUILTIN_TEMPLATES.find((t) => t.id === id);
  const GV_IDS = ["TPL_G2_W07_E", "TPL_G2_W16_E", "TPL_G2_W16_F", "TPL_G2_W16_G", "TPL_G2_W18_G", "TPL_G2_W18_H"];

  it("đúng 6 mẫu mang nguon = giao_vien, đúng tuần và lessonType", () => {
    const gv = GRADE2_BUILTIN_TEMPLATES.filter((t) => t.nguon === "giao_vien").map((t) => t.id).sort();
    expect(gv).toEqual(GV_IDS);
    expect(byId("TPL_G2_W07_E")?.lessonType).toBe("word_problem");
    expect(byId("TPL_G2_W16_E")?.lessonType).toBe("calendar_reading");
    expect(byId("TPL_G2_W16_F")?.lessonType).toBe("telling_time");
    expect(byId("TPL_G2_W16_G")?.lessonType).toBe("calendar_reading");
    expect(byId("TPL_G2_W18_G")?.lessonType).toBe("sequence");
    expect(byId("TPL_G2_W18_H")?.lessonType).toBe("calculation");
  });

  it("mỗi mẫu sinh được câu hợp lệ qua builtinGenerator", () => {
    for (const id of GV_IDS) {
      const r = byId(id)!.builtinGenerator!(2, 1);
      expect(r.options).toHaveLength(4);
      expect(r.options).toContain(r.correct_answer);
    }
  });
});

describe("nhanNguon (huy hiệu trong admin-cms)", () => {
  it("mẫu giáo viên → '✔ Chuẩn GV'", () => {
    expect(nhanNguon({ nguon: "giao_vien" })).toEqual({ label: "✔ Chuẩn GV", chuan: true });
  });
  it("mẫu khác → 'Chưa kiểm chứng'", () => {
    expect(nhanNguon({})).toEqual({ label: "Chưa kiểm chứng", chuan: false });
  });
});
