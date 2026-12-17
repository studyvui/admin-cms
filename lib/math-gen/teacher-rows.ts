// Sinh câu từ các mẫu CHUẨN GIÁO VIÊN (nguon = "giao_vien") để duyệt rồi ghi lên backend (PLAN mục 108 đợt 1).
// Chỉ lấy mẫu built-in có nguon; mã bài suy ra từ id mẫu: TPL_G2_W07_E → G2_W07_MATH.
import { skillLabel } from "./labels";
import type { MathTemplate } from "./types";

export interface TeacherRow {
  lessonCode: string;
  templateId: string;
  skill: string;
  prompt: string;
  options: string[];
  correctAnswer: string;
}

const MAX_THU_MOI_CAU = 50;

function lessonCodeOf(id: string): string {
  const m = /^TPL_G(\d)_W(\d{2})_[A-Z]$/.exec(id);
  if (!m) throw new Error(`Id mẫu không đúng dạng TPL_G{lớp}_W{tuần}_X: ${id}`);
  return `G${m[1]}_W${m[2]}_MATH`;
}

export function buildTeacherRows(templates: MathTemplate[], perTemplate = 6): TeacherRow[] {
  const rows: TeacherRow[] = [];
  for (const t of templates) {
    if (t.nguon !== "giao_vien" || !t.builtinGenerator) continue;
    const seen = new Set<string>();
    let thu = 0;
    while (seen.size < perTemplate) {
      if (thu++ >= perTemplate * MAX_THU_MOI_CAU) {
        throw new Error(`Mẫu ${t.id}: chỉ sinh được ${seen.size}/${perTemplate} đề khác nhau sau ${thu - 1} lần thử`);
      }
      const r = t.builtinGenerator(t.grade, 1);
      if (seen.has(r.text)) continue;
      seen.add(r.text);
      rows.push({
        lessonCode: lessonCodeOf(t.id),
        templateId: t.id,
        skill: skillLabel(t.skill),
        prompt: r.text,
        options: r.options,
        correctAnswer: r.correct_answer,
      });
    }
  }
  return rows;
}
