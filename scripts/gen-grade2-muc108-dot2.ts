// ============================================================
// Xuất 12 câu Toán lớp 2 có ảnh (PLAN mục 108 đợt 2, 2026-12-18): 6 câu G2_W14_MATH (ba điểm thẳng hàng) +
// 6 câu G2_W15_MATH (đếm tứ giác kể cả hình ghép). Mỗi dòng kèm đặc tả hình (diem, doan) để frontend vẽ ảnh.
// Chỉ in JSON ra stdout; KHÔNG gọi backend. Script ghi production: STUDYVUI scripts/toan_g2_muc108.js --dot=2.
//
// Chạy: npx tsx scripts/gen-grade2-muc108-dot2.ts > /path/to/muc108_dot2_cau_gv.json
// ============================================================
import { buildHinhDemRows } from "../lib/math-gen/hinh-dem/hinh-dem-rows";

process.stdout.write(JSON.stringify(buildHinhDemRows(), null, 2) + "\n");
