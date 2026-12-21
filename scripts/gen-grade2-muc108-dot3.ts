// ============================================================
// Xuất 7 câu Toán lớp 2 từ 3 mẫu CHUẨN GV mới (PLAN mục 108 đợt 3, 2026-12-20): G2_W16_MATH 4 câu
// (TPL_G2_W16_F giờ kết thúc ×2, TPL_G2_W16_G ngày cùng thứ ×2) + G2_W18_MATH 3 câu (TPL_G2_W18_H tìm hai số ×3).
// Chỉ in JSON ra stdout; KHÔNG gọi backend. Script ghi production ở repo frontend: scripts/toan_g2_muc108.js --dot=3.
//
// Chạy: npx tsx scripts/gen-grade2-muc108-dot3.ts > /path/to/muc108_dot3_cau_gv.json
// ============================================================
import { GRADE2_BUILTIN_TEMPLATES } from "../lib/math-gen/builtins-grade2";
import { buildTeacherRows } from "../lib/math-gen/teacher-rows";

const SO_CAU_DOT3 = { TPL_G2_W16_F: 2, TPL_G2_W16_G: 2, TPL_G2_W18_H: 3 };

process.stdout.write(JSON.stringify(buildTeacherRows(GRADE2_BUILTIN_TEMPLATES, 6, SO_CAU_DOT3), null, 2) + "\n");
