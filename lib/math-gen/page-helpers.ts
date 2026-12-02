// Logic THUẦN cho trang AI Sinh đề Toán — tách từ page.tsx để test được. Giữ NGUYÊN VẸN.

import type { Lesson } from "@/lib/types";
import type { MathGenReport, MathTemplate, ServerTemplate } from "@/lib/math-gen/types";

/** Template lưu backend (ServerTemplate) → MathTemplate dùng trong generator. */
export function serverToTemplate(s: ServerTemplate): MathTemplate {
  return {
    id: s.id,
    source: "user",
    lessonType: s.lessonType,
    skill: s.skill,
    grade: s.grade,
    text: s.text,
    formula: s.formula,
    condition: s.condition ?? undefined,
    vars: s.vars || [],
    distractorCount: s.distractorCount || 3,
  };
}

/**
 * Lập Map tuần → bài học Toán `G{grade}_W{week}_MATH` (mỗi tuần lấy bài đầu tiên).
 * Khóa Map theo `lesson.week` (không phải số trong code).
 */
export function buildMathLessonByWeek(
  lessons: Lesson[],
  grade: number,
): Map<number, Lesson> {
  const m = new Map<number, Lesson>();
  const re = new RegExp(`^G${grade}_W(\\d+)_MATH$`);
  for (const l of lessons) {
    const mt = re.exec(l.code);
    if (mt && !m.has(l.week)) m.set(l.week, l);
  }
  return m;
}

/**
 * Câu cảnh báo khi có câu bị bỏ vì mẫu có `condition` quá chặt (mục 82).
 * Không câu nào bị bỏ vì điều kiện → null (trang giữ giao diện cũ).
 */
export function conditionWarning(report: MathGenReport): string | null {
  const { generated, skipped_condition } = report;
  if (skipped_condition === 0) return null;
  if (generated === 0) {
    return "Không sinh được câu nào: điều kiện của mẫu quá chặt so với khoảng giá trị của biến. Hãy thu hẹp khoảng giá trị hoặc sửa điều kiện.";
  }
  return `Chỉ sinh được ${generated}/${generated + skipped_condition} câu: ${skipped_condition} câu bị bỏ vì không thoả điều kiện (điều kiện quá chặt so với khoảng giá trị của biến). Hãy thu hẹp khoảng giá trị hoặc sửa điều kiện.`;
}
