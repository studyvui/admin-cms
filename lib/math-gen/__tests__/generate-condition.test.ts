import { describe, it, expect, vi, beforeEach } from "vitest";
import type { MathTemplate } from "../types";

// Giả lập hàm bốc biến để điều khiển CHÍNH XÁC slot nào thoả điều kiện (xác định, không dựa xác suất).
const resolveMock = vi.hoisted(() => vi.fn());
vi.mock("../evaluate", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../evaluate")>();
  return { ...actual, resolveVarsWithCondition: resolveMock };
});

import { generateBatch } from "../generate";

const tpl: MathTemplate = {
  id: "CTPL_MOCK",
  source: "user",
  lessonType: "calculation",
  skill: "addition",
  grade: 1,
  text: "Tính: {a} + 1 = ?",
  formula: "a + 1",
  condition: "a > 0",
  vars: [{ name: "a", type: "number", min: 1, max: 99 }],
  distractorCount: 3,
};

/** pattern[i] = true → lần gọi thứ i thoả (trả {a: 10 + i}, khác nhau để không trùng câu); false → null. */
function drive(pattern: boolean[]) {
  let call = 0;
  resolveMock.mockImplementation(() => {
    const ok = pattern[call] ?? false;
    const a = 10 + call;
    call++;
    return ok ? { a } : null;
  });
}

describe("generateBatch: dừng sớm chỉ khi CHƯA sinh được câu nào (mục 82, review I-1)", () => {
  beforeEach(() => resolveMock.mockReset());

  it("đã có câu thoả rồi gặp 3 slot hỏng liên tiếp → KHÔNG dừng, vẫn thử các slot sau", () => {
    drive([true, false, false, false, true, true]);
    const { questions, report } = generateBatch(tpl, { grade: 1, week: 1, count: 6 });
    expect(report.generated).toBe(3);
    expect(report.skipped_condition).toBe(3);
    expect(questions.length).toBe(3);
    expect(report.generated + report.skipped_condition).toBe(6);
    expect(resolveMock).toHaveBeenCalledTimes(6); // đã thử đủ 6 slot
  });

  it("chưa câu nào thoả: 3 slot hỏng đầu tiên → dừng sớm, bỏ nốt các slot còn lại", () => {
    drive([]); // luôn null
    const { questions, report } = generateBatch(tpl, { grade: 1, week: 1, count: 100 });
    expect(questions.length).toBe(0);
    expect(report.skipped_condition).toBe(100);
    expect(resolveMock).toHaveBeenCalledTimes(3); // chỉ thử 3 slot đầu
  });
});
