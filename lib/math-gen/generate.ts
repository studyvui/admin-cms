// ============================================================
// STUDYVUI — Sinh đề Toán từ template (built-in hoặc user).
// ============================================================
import type { GeneratedMathQuestion, MathTemplate, MathGenReport, OptionsType } from "./types";
import { resolveVarsWithCondition, renderText, evaluateFormula, generateDistractors } from "./evaluate";

const SIGNS = new Set([">", "<", "="]);
/**
 * Mẫu bất khả thi: chưa sinh được câu nào mà đã hỏng liên tiếp chừng này slot thì dừng sớm (tránh ~2000 lần thử x 100 câu).
 * Đã có câu thoả rồi thì KHÔNG dừng sớm — mẫu thoả được nhưng hiếm vẫn phải được thử đủ các slot (review mục 82).
 */
const MAX_CONSECUTIVE_CONDITION_FAILS = 3;
let _seq = 0;

function newId(templateId: string): string {
  _seq += 1;
  return `${templateId}_${Date.now().toString(36)}_${_seq}`;
}

export interface GenerateOpts {
  grade: number;
  week: number;
  count: number;
  /** ghi đè lessonType (vd built-in dùng dưới lesson type khác). */
  lessonType?: string;
  /** override range số cho builtinGenerator (vd start/step của mẫu Dãy số) — admin chỉnh qua UI. */
  builtinParams?: Record<string, number>;
}

/**
 * Sinh 1 câu hỏi từ template. Trả `null` khi mẫu người dùng có `condition` mà không bốc được
 * bộ biến nào thoả (điều kiện quá chặt) — KHÔNG trả đề vi phạm điều kiện. Mẫu built-in không bao giờ null.
 */
export function generateOne(
  template: MathTemplate,
  grade: number,
  week: number,
  difficulty: number,
  lessonType?: string,
  builtinParams?: Record<string, number>,
): GeneratedMathQuestion | null {
  let text: string;
  let options: string[];
  let correct: string;
  let optionsType: OptionsType;
  let vars: Record<string, string | number> = {};

  if (template.source === "builtin" && template.builtinGenerator) {
    const raw = template.builtinGenerator(grade, difficulty, builtinParams);
    text = raw.text;
    options = raw.options;
    correct = raw.correct_answer;
    optionsType = SIGNS.has(correct) ? "comparison" : "numeric";
  } else {
    const resolved = resolveVarsWithCondition(template.vars, template.condition);
    if (!resolved) return null;
    vars = resolved;
    text = renderText(template.text, vars);
    const r = evaluateFormula(template.formula, vars);
    optionsType = r.optionsType;
    correct = String(r.answer);
    options = generateDistractors(r.answer, template.distractorCount || 3, optionsType);
  }

  return {
    id: newId(template.id),
    templateId: template.id,
    lessonType: lessonType || template.lessonType,
    skill: template.skill,
    grade,
    week,
    difficulty,
    text,
    options,
    correct_answer: correct,
    optionsType,
    vars,
    assetRefs: [],
  };
}

function signature(q: GeneratedMathQuestion): string {
  return `${q.text}::${q.options.slice().sort().join("|")}`;
}

/** Sinh N câu, chống trùng trong batch. difficulty xoay vòng 1→3. */
export function generateBatch(
  template: MathTemplate,
  opts: GenerateOpts,
): { questions: GeneratedMathQuestion[]; report: MathGenReport } {
  const count = Math.min(100, Math.max(1, opts.count || 10));
  const questions: GeneratedMathQuestion[] = [];
  const seen = new Set<string>();
  const report: MathGenReport = { generated: 0, skipped_dup: 0, skipped_condition: 0 };
  let consecutiveConditionFails = 0;

  for (let i = 0; i < count; i++) {
    // Mẫu bất khả thi (chưa câu nào thoả): bỏ nốt các slot còn lại thay vì thử ~2000 lần cho từng câu.
    if (report.generated === 0 && consecutiveConditionFails >= MAX_CONSECUTIVE_CONDITION_FAILS) {
      report.skipped_condition += count - i;
      break;
    }
    const difficulty = (i % 3) + 1;
    let placed = false;
    let conditionFailed = false;
    for (let attempt = 0; attempt < 8; attempt++) {
      const q = generateOne(template, opts.grade, opts.week, difficulty, opts.lessonType, opts.builtinParams);
      if (!q) {
        conditionFailed = true;
        break;
      }
      const sig = signature(q);
      if (seen.has(sig)) {
        report.skipped_dup++;
        continue;
      }
      seen.add(sig);
      questions.push(q);
      report.generated++;
      placed = true;
      break;
    }
    // nếu không tránh được trùng (miền giá trị quá nhỏ) → vẫn nhận câu cuối
    if (!placed && !conditionFailed) {
      const q = generateOne(template, opts.grade, opts.week, difficulty, opts.lessonType, opts.builtinParams);
      if (q) {
        questions.push(q);
        report.generated++;
        placed = true;
      } else {
        conditionFailed = true;
      }
    }
    if (placed) {
      consecutiveConditionFails = 0;
    } else {
      report.skipped_condition++;
      consecutiveConditionFails++;
    }
  }

  return { questions, report };
}
