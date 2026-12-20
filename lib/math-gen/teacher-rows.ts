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

/**
 * Sinh câu từ các mẫu giáo viên. `soCau` (id mẫu → số câu): có thì CHỈ xuất mẫu có trong đó, đúng số câu đó (đợt 3: mỗi tuần
 * chia 6 câu cho nhiều dạng); id lạ hoặc không phải mẫu giáo viên → ném lỗi. Không có `soCau` → mọi mẫu giáo viên × `perTemplate`.
 */
export function buildTeacherRows(templates: MathTemplate[], perTemplate = 6, soCau?: Record<string, number>): TeacherRow[] {
  const rows: TeacherRow[] = [];
  for (const id of Object.keys(soCau ?? {})) {
    const t = templates.find((x) => x.id === id);
    if (!t || t.nguon !== "giao_vien" || !t.builtinGenerator) throw new Error(`soCau: ${id} không phải mẫu giáo viên có bộ sinh`);
  }
  for (const t of templates) {
    if (t.nguon !== "giao_vien" || !t.builtinGenerator) continue;
    const can = soCau ? (soCau[t.id] ?? 0) : perTemplate;
    if (can <= 0) continue;
    const seen = new Set<string>();
    let thu = 0;
    while (seen.size < can) {
      if (thu++ >= can * MAX_THU_MOI_CAU) {
        throw new Error(`Mẫu ${t.id}: chỉ sinh được ${seen.size}/${can} đề khác nhau sau ${thu - 1} lần thử`);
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
