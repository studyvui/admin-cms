// Xuất câu từ các mẫu CHUẨN GV (mục 108 đợt 1, đợt 3): số câu theo từng mẫu (soCau), không trùng đề, đúng mã bài.
import { describe, it, expect } from "vitest";
import { GRADE2_BUILTIN_TEMPLATES } from "../builtins-grade2";
import { skillLabel } from "../labels";
import { buildTeacherRows } from "../teacher-rows";
import type { MathTemplate } from "../types";

const DOT1 = { TPL_G2_W07_E: 6, TPL_G2_W16_E: 6, TPL_G2_W18_G: 6 };
const DOT3 = { TPL_G2_W16_F: 2, TPL_G2_W16_G: 2, TPL_G2_W18_H: 3 };

describe("buildTeacherRows", () => {
  const rows = buildTeacherRows(GRADE2_BUILTIN_TEMPLATES, 6, DOT1);

  it("18 dòng: 6 mỗi bài G2_W07 / W16 / W18, bỏ qua mẫu không có nguon", () => {
    expect(rows).toHaveLength(18);
    for (const code of ["G2_W07_MATH", "G2_W16_MATH", "G2_W18_MATH"]) {
      expect(rows.filter((r) => r.lessonCode === code)).toHaveLength(6);
    }
  });

  it("đề không trùng trong cùng bài; đáp án nằm trong 4 lựa chọn khác nhau; skill là nhãn tiếng Việt", () => {
    for (const code of ["G2_W07_MATH", "G2_W16_MATH", "G2_W18_MATH"]) {
      const ps = rows.filter((r) => r.lessonCode === code).map((r) => r.prompt);
      expect(new Set(ps).size).toBe(ps.length);
    }
    for (const r of rows) {
      expect(r.options).toHaveLength(4);
      expect(new Set(r.options).size).toBe(4);
      expect(r.options).toContain(r.correctAnswer);
      const t = GRADE2_BUILTIN_TEMPLATES.find((x) => x.id === r.templateId)!;
      expect(r.skill).toBe(skillLabel(t.skill));
    }
  });

  it("mẫu chỉ sinh được 1 đề duy nhất thì báo lỗi (không âm thầm thiếu câu)", () => {
    const co: MathTemplate = {
      ...GRADE2_BUILTIN_TEMPLATES.find((t) => t.id === "TPL_G2_W07_E")!,
      builtinGenerator: () => ({ text: "Đề cố định", correct_answer: "1", options: ["1", "2", "3", "4"] }),
    };
    expect(() => buildTeacherRows([co])).toThrow(/TPL_G2_W07_E/);
  });
});

describe("buildTeacherRows — soCau (đợt 3: số câu khác nhau theo mẫu)", () => {
  it("chỉ xuất mẫu có trong soCau, đúng số câu: 7 dòng (W16: 2 F + 2 G, W18: 3 H)", () => {
    const rows = buildTeacherRows(GRADE2_BUILTIN_TEMPLATES, 6, DOT3);
    expect(rows).toHaveLength(7);
    const dem = (code: string, tpl?: string) => rows.filter((r) => r.lessonCode === code && (!tpl || r.templateId === tpl)).length;
    expect(dem("G2_W16_MATH")).toBe(4);
    expect(dem("G2_W16_MATH", "TPL_G2_W16_F")).toBe(2);
    expect(dem("G2_W16_MATH", "TPL_G2_W16_G")).toBe(2);
    expect(dem("G2_W18_MATH")).toBe(3);
    expect(dem("G2_W18_MATH", "TPL_G2_W18_H")).toBe(3);
    expect(rows.some((r) => r.lessonCode === "G2_W07_MATH")).toBe(false);
  });

  it("đề không trùng trong cùng bài; 4 lựa chọn khác nhau chứa đáp án", () => {
    for (let lan = 0; lan < 50; lan++) {
      const rows = buildTeacherRows(GRADE2_BUILTIN_TEMPLATES, 6, DOT3);
      for (const code of ["G2_W16_MATH", "G2_W18_MATH"]) {
        const ps = rows.filter((r) => r.lessonCode === code).map((r) => r.prompt);
        expect(new Set(ps).size).toBe(ps.length);
      }
      for (const r of rows) {
        expect(r.options).toHaveLength(4);
        expect(new Set(r.options).size).toBe(4);
        expect(r.options).toContain(r.correctAnswer);
      }
    }
  });

  it("id không tồn tại hoặc không phải mẫu giáo viên → ném lỗi nêu đúng id đó", () => {
    expect(() => buildTeacherRows(GRADE2_BUILTIN_TEMPLATES, 6, { TPL_G2_W99_Z: 2 })).toThrow(/TPL_G2_W99_Z/);
    expect(() => buildTeacherRows(GRADE2_BUILTIN_TEMPLATES, 6, { TPL_G2_W16_A: 2 })).toThrow(/TPL_G2_W16_A/);
  });
});
