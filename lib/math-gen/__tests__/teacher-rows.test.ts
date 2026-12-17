// Xuất câu từ các mẫu CHUẨN GV (mục 108 đợt 1): 6 câu / mẫu, không trùng đề, đúng mã bài.
import { describe, it, expect } from "vitest";
import { GRADE2_BUILTIN_TEMPLATES } from "../builtins-grade2";
import { skillLabel } from "../labels";
import { buildTeacherRows } from "../teacher-rows";
import type { MathTemplate } from "../types";

describe("buildTeacherRows", () => {
  const rows = buildTeacherRows(GRADE2_BUILTIN_TEMPLATES);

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
