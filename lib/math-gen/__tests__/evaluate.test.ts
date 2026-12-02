import { describe, it, expect } from "vitest";
import {
  resolveVarValue,
  renderText,
  evaluateFormula,
  generateDistractors,
  evaluateCondition,
  resolveVarsWithCondition,
} from "../evaluate";
import { generateBatch, generateOne } from "../generate";
import { getBuiltinsForLessonType, getAllBuiltins } from "../builtins";
import { toBulkRows } from "../export-xlsx";
import { skillLabel } from "../labels";
import type { MathTemplate, TemplateVar } from "../types";

describe("resolveVarValue", () => {
  it("number → trong [min,max]", () => {
    const v: TemplateVar = { name: "a", type: "number", min: 3, max: 7 };
    for (let i = 0; i < 200; i++) {
      const val = resolveVarValue(v) as number;
      expect(val).toBeGreaterThanOrEqual(3);
      expect(val).toBeLessThanOrEqual(7);
      expect(Number.isInteger(val)).toBe(true);
    }
  });
  it("text → luôn nằm trong choices", () => {
    const v: TemplateVar = { name: "a", type: "text", choices: ["Lan", "Mai", "Tuấn"] };
    for (let i = 0; i < 100; i++) {
      expect(["Lan", "Mai", "Tuấn"]).toContain(resolveVarValue(v));
    }
  });
});

describe("renderText", () => {
  it("thế nhiều biến", () => {
    expect(renderText("Bạn {a} có {b} bi", { a: "Lan", b: 5 })).toBe("Bạn Lan có 5 bi");
  });
});

describe("evaluateFormula", () => {
  it("numeric: a + b", () => {
    expect(evaluateFormula("a + b", { a: 3, b: 4 })).toEqual({ answer: 7, optionsType: "numeric" });
  });
  it("numeric: a - b", () => {
    expect(evaluateFormula("a - b", { a: 9, b: 4 })).toEqual({ answer: 5, optionsType: "numeric" });
  });
  it("comparison", () => {
    expect(evaluateFormula("comparison", { a: 5, b: 3 }).answer).toBe(">");
    expect(evaluateFormula("comparison", { a: 2, b: 8 }).answer).toBe("<");
    expect(evaluateFormula("comparison", { a: 4, b: 4 }).answer).toBe("=");
  });
  it("bỏ qua biến text trong công thức số (không crash)", () => {
    const r = evaluateFormula("b - c", { a: "Lan", b: 8, c: 3 });
    expect(r).toEqual({ answer: 5, optionsType: "numeric" });
  });
  it("biểu thức không an toàn → '?'", () => {
    expect(evaluateFormula("a + window", { a: 1 }).answer).toBe("?");
  });
});

describe("evaluateCondition", () => {
  it("rỗng → true", () => {
    expect(evaluateCondition("", { a: 1 })).toBe(true);
    expect(evaluateCondition(undefined, { a: 1 })).toBe(true);
  });
  it("c > b", () => {
    expect(evaluateCondition("c > b", { b: 2, c: 5 })).toBe(true);
    expect(evaluateCondition("c > b", { b: 5, c: 2 })).toBe(false);
  });
  it("a >= b && a <= 10", () => {
    expect(evaluateCondition("a >= b && a <= 10", { a: 8, b: 3 })).toBe(true);
    expect(evaluateCondition("a >= b && a <= 10", { a: 12, b: 3 })).toBe(false);
  });
  it("biểu thức không an toàn → true (bỏ qua)", () => {
    expect(evaluateCondition("a > window", { a: 1 })).toBe(true);
  });
});

describe("resolveVarsWithCondition", () => {
  it("luôn thỏa điều kiện a >= b (không số âm khi trừ)", () => {
    const vars = [
      { name: "a", type: "number" as const, min: 1, max: 10 },
      { name: "b", type: "number" as const, min: 1, max: 10 },
    ];
    for (let i = 0; i < 300; i++) {
      const r = resolveVarsWithCondition(vars, "a >= b");
      expect(r).not.toBeNull();
      expect(Number(r!.a)).toBeGreaterThanOrEqual(Number(r!.b));
    }
  });

  it("điều kiện bất khả thi → null, không trả bộ số vi phạm", () => {
    const vars = [{ name: "a", type: "number" as const, min: 1, max: 10 }];
    expect(resolveVarsWithCondition(vars, "a > 100")).toBeNull();
  });

  it("điều kiện hiếm nhưng thoả được → không bao giờ null", () => {
    const vars = [
      { name: "a", type: "number" as const, min: 1, max: 8 },
      { name: "b", type: "number" as const, min: 1, max: 8 },
      { name: "c", type: "number" as const, min: 2, max: 16 },
    ];
    for (let i = 0; i < 200; i++) {
      const r = resolveVarsWithCondition(vars, "c === a + b");
      expect(r).not.toBeNull();
      expect(Number(r!.c)).toBe(Number(r!.a) + Number(r!.b));
    }
  });

  it("không điều kiện (rỗng / khoảng trắng / undefined) → luôn trả bộ biến", () => {
    const vars = [{ name: "a", type: "number" as const, min: 1, max: 10 }];
    for (const cond of ["", "   ", undefined, null]) {
      const r = resolveVarsWithCondition(vars, cond);
      expect(r).not.toBeNull();
      expect(Number(r!.a)).toBeGreaterThanOrEqual(1);
    }
  });
});

describe("generateDistractors", () => {
  it("numeric: đủ count+1 đáp án, duy nhất, chứa đáp án đúng", () => {
    const opts = generateDistractors(7, 3, "numeric");
    expect(opts.length).toBe(4);
    expect(new Set(opts).size).toBe(4);
    expect(opts).toContain("7");
    opts.forEach((o) => expect(Number(o)).toBeGreaterThanOrEqual(0));
  });
  it("comparison: 3 dấu", () => {
    expect(generateDistractors(">", 3, "comparison")).toEqual([">", "<", "="]);
  });
});

describe("generateBatch (user template)", () => {
  const tpl: MathTemplate = {
    id: "CTPL_TEST",
    source: "user",
    lessonType: "calculation",
    skill: "addition",
    grade: 1,
    text: "Tính: {a} + {b} = ?",
    formula: "a + b",
    vars: [
      { name: "a", type: "number", min: 1, max: 9 },
      { name: "b", type: "number", min: 1, max: 9 },
    ],
    distractorCount: 3,
  };

  it("sinh đủ số câu, mỗi câu 4 đáp án có đáp án đúng", () => {
    const { questions, report } = generateBatch(tpl, { grade: 1, week: 1, count: 10 });
    expect(questions.length).toBe(10);
    expect(report.generated).toBe(10);
    for (const q of questions) {
      expect(q.options.length).toBe(4);
      expect(q.options).toContain(q.correct_answer);
      expect(q.optionsType).toBe("numeric");
    }
  });

  it("phép trừ + điều kiện a>=b → không có đáp án âm", () => {
    const sub: MathTemplate = {
      ...tpl,
      id: "CTPL_SUB",
      text: "Tính: {a} - {b} = ?",
      formula: "a - b",
      condition: "a >= b",
      vars: [
        { name: "a", type: "number", min: 1, max: 10 },
        { name: "b", type: "number", min: 1, max: 10 },
      ],
    };
    const { questions } = generateBatch(sub, { grade: 1, week: 1, count: 30 });
    for (const q of questions) {
      expect(Number(q.correct_answer)).toBeGreaterThanOrEqual(0);
    }
  });

  it("biến text random trong choices", () => {
    const wp: MathTemplate = {
      ...tpl,
      id: "CTPL_WP",
      text: "Bạn {a} có {b} viên bi, cho {c} viên. Còn mấy?",
      formula: "b - c",
      vars: [
        { name: "a", type: "text", choices: ["Lan", "Mai", "Tuấn"] },
        { name: "b", type: "number", min: 5, max: 10 },
        { name: "c", type: "number", min: 1, max: 3 },
      ],
    };
    const { questions } = generateBatch(wp, { grade: 1, week: 2, count: 20 });
    for (const q of questions) {
      expect(["Lan", "Mai", "Tuấn"]).toContain(q.vars.a);
      expect(q.text).toMatch(/^Bạn (Lan|Mai|Tuấn) có/);
    }
  });
});

describe("built-in templates", () => {
  it("calculation có built-in cộng", () => {
    const list = getBuiltinsForLessonType("calculation");
    expect(list.some((t) => t.id === "TPL_ADD_01")).toBe(true);
  });
  it("mỗi built-in sinh được câu hợp lệ", () => {
    for (const t of getAllBuiltins()) {
      const q = generateOne(t, 1, 1, 2)!;
      expect(q).not.toBeNull();
      expect(q.text.length).toBeGreaterThan(0);
      expect(q.options).toContain(q.correct_answer);
    }
  });

  it("mẫu Dãy số nhận builtinParams (start/step) chỉnh qua UI, không phá default khi không truyền", () => {
    const seqTpl = getBuiltinsForLessonType("sequence").find((t) => t.id === "TPL_SEQ_01");
    expect(seqTpl?.builtinGenerator).toBeTypeOf("function");
    for (let i = 0; i < 20; i++) {
      const q = generateOne(seqTpl!, 1, 1, 1, undefined, { startMin: 5, startMax: 5, stepMin: 2, stepMax: 2 })!;
      expect(q.text).toContain("5, 7, 9, 11");
    }
    // không truyền params → vẫn dùng default cũ (start 0-19, step 1-5), không lỗi
    const qDefault = generateOne(seqTpl!, 1, 1, 1)!;
    expect(qDefault).not.toBeNull();
    expect(qDefault.text.length).toBeGreaterThan(0);
    expect(qDefault.options).toContain(qDefault.correct_answer);
  });
});

describe("toBulkRows export", () => {
  const tpl: MathTemplate = {
    id: "CTPL_E",
    source: "user",
    lessonType: "calculation",
    skill: "addition",
    grade: 1,
    text: "Tính: {a} + {b} = ?",
    formula: "a + b",
    vars: [
      { name: "a", type: "number", min: 1, max: 9 },
      { name: "b", type: "number", min: 1, max: 9 },
    ],
    distractorCount: 3,
  };

  it("xuất multiple_choice, lessonCode G1_W01_MATH, correct map đúng", () => {
    const { questions } = generateBatch(tpl, { grade: 1, week: 1, count: 8 });
    const { rows } = toBulkRows(questions, { grade: 1, week: 1 });
    expect(rows.length).toBeGreaterThan(0);
    for (const r of rows) {
      expect(r.type).toBe("multiple_choice");
      expect(r.lessonCode).toBe("G1_W01_MATH");
      const opts = [r.optionA, r.optionB, r.optionC, r.optionD];
      const idx = ["A", "B", "C", "D"].indexOf(r.correct);
      expect(idx).toBeGreaterThanOrEqual(0);
      expect(new Set(opts).size).toBe(4);
      expect(r.skill).toBe(skillLabel(tpl.skill));
    }
  });

  it("bỏ comparison (chỉ 3 lựa chọn)", () => {
    const cmp: MathTemplate = {
      ...tpl,
      id: "CTPL_CMP",
      text: "So sánh {a} ... {b}",
      formula: "comparison",
      vars: [
        { name: "a", type: "number", min: 1, max: 20 },
        { name: "b", type: "number", min: 1, max: 20 },
      ],
    };
    const { questions } = generateBatch(cmp, { grade: 1, week: 3, count: 5 });
    const { rows, skipped } = toBulkRows(questions, { grade: 1, week: 3 });
    expect(rows.length).toBe(0);
    expect(skipped.length).toBe(5);
  });
});

describe("generateOne / generateBatch: điều kiện (mục 82)", () => {
  const base: MathTemplate = {
    id: "CTPL_COND",
    source: "user",
    lessonType: "calculation",
    skill: "addition",
    grade: 1,
    text: "Tính: {a} + 1 = ?",
    formula: "a + 1",
    vars: [{ name: "a", type: "number", min: 1, max: 10 }],
    distractorCount: 3,
  };
  const impossible: MathTemplate = { ...base, condition: "a > 100" };

  it("generateOne: mẫu có điều kiện bất khả thi → null", () => {
    expect(generateOne(impossible, 1, 1, 2)).toBeNull();
  });

  it("generateOne: mẫu built-in không bao giờ null", () => {
    const add = getAllBuiltins().find((t) => t.id === "TPL_ADD_01")!;
    expect(generateOne(add, 1, 1, 2)).not.toBeNull();
  });

  it("generateBatch: điều kiện bất khả thi + count 100 → 0 câu, bỏ đủ 100, xong < 1 giây", () => {
    const t0 = performance.now();
    const { questions, report } = generateBatch(impossible, { grade: 1, week: 1, count: 100 });
    const ms = performance.now() - t0;
    expect(questions.length).toBe(0);
    expect(report.generated).toBe(0);
    expect(report.skipped_condition).toBe(100);
    expect(ms).toBeLessThan(1000);
  });

  it("generateBatch: điều kiện thoả được nhưng hiếm → mọi câu trả về thoả điều kiện, generated + bỏ = count", () => {
    const tpl: MathTemplate = {
      ...base,
      text: "{a} + {b} = ? (mục tiêu {c})",
      formula: "a + b",
      vars: [
        { name: "a", type: "number", min: 1, max: 8 },
        { name: "b", type: "number", min: 1, max: 8 },
        { name: "c", type: "number", min: 2, max: 16 },
      ],
      condition: "c === a + b",
    };
    const { questions, report } = generateBatch(tpl, { grade: 1, week: 1, count: 30 });
    expect(report.generated + report.skipped_condition).toBe(30);
    expect(questions.length).toBe(report.generated);
    for (const q of questions) {
      expect(Number(q.vars.c)).toBe(Number(q.vars.a) + Number(q.vars.b));
    }
  });

  it("generateBatch: miền nhỏ + điều kiện (nhánh trùng) → vẫn đủ câu và mọi câu thoả điều kiện", () => {
    const tpl: MathTemplate = {
      ...base,
      vars: [{ name: "a", type: "number", min: 1, max: 2 }],
      condition: "a === 1",
    };
    const { questions, report } = generateBatch(tpl, { grade: 1, week: 1, count: 5 });
    expect(report.generated).toBe(5);
    expect(report.skipped_condition).toBe(0);
    for (const q of questions) expect(q.vars.a).toBe(1);
  });

  it("generateBatch: mẫu không điều kiện → skipped_condition = 0", () => {
    const { report } = generateBatch(base, { grade: 1, week: 1, count: 10 });
    expect(report.skipped_condition).toBe(0);
  });
});
