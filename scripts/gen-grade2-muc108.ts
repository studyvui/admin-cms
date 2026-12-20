// ============================================================
// Xuất 18 câu Toán lớp 2 từ 3 mẫu CHUẨN GV (PLAN mục 108 đợt 1, 2026-12-17): 6 câu mỗi bài
// G2_W07_MATH / G2_W16_MATH / G2_W18_MATH. Chỉ in JSON ra stdout; KHÔNG gọi backend.
// Script ghi production nằm ở repo frontend: scripts/toan_g2_muc108.js (đọc file JSON này).
//
// Chạy: npx tsx scripts/gen-grade2-muc108.ts > /path/to/muc108_dot1_cau_gv.json
// ============================================================
import { GRADE2_BUILTIN_TEMPLATES } from "../lib/math-gen/builtins-grade2";
import { buildTeacherRows } from "../lib/math-gen/teacher-rows";

// Đợt 3 thêm mẫu giáo viên mới nên phải chọn rõ 3 mẫu của đợt 1 (nếu không sẽ xuất cả mẫu đợt 3 × 6 câu).
const SO_CAU_DOT1 = { TPL_G2_W07_E: 6, TPL_G2_W16_E: 6, TPL_G2_W18_G: 6 };

process.stdout.write(JSON.stringify(buildTeacherRows(GRADE2_BUILTIN_TEMPLATES, 6, SO_CAU_DOT1), null, 2) + "\n");
