// Nội dung 12 câu hình đếm lớp 2 (PLAN mục 108 đợt 2) suy ra từ đặc tả hình: đáp án + 3 lựa chọn nhiễu không gõ tay.
// Xuất JSON cho script ghi production + bộ vẽ ảnh ở frontend (scripts/gen-grade2-muc108-dot2.ts).
import { skillLabel } from "../labels";
import { demTuGiac, khoangCachDenDuong, thangHang, type Diem, type HinhDem } from "./hinh-hoc";
import { HINH_W14, type HinhCau } from "./hinh-w14";
import { HINH_W15 } from "./hinh-w15";

export interface HinhDemRow {
  lessonCode: string;
  skill: string;
  prompt: string;
  options: string[];
  correctAnswer: string;
  id: string;
  kieu: HinhDem["kieu"];
  diem: Diem[];
  doan: [string, string][];
  /** Đường dẫn ảnh (assetRefs[0]) — file mới, không ghi đè (ND-05). */
  moi: string;
}

/** Nhiễu T14 phải lệch ít nhất 12% khung 1024 để mắt phân biệt được ở 140px. */
export const NGUONG_LECH = 0.12 * 1024;
const MIN_LUA_CHON = 1;
const MAX_LUA_CHON = 12;

/** Độ lệch của bộ ba so với thẳng hàng = chiều cao NHỎ NHẤT của tam giác (2·diện tích / cạnh dài nhất). */
export function doLechBaDiem(a: Diem, b: Diem, c: Diem): number {
  return Math.min(khoangCachDenDuong(a, b, c), khoangCachDenDuong(b, a, c), khoangCachDenDuong(c, a, b));
}

const nhanBo = (ds: Diem[]) => ds.map((d) => d.ten).sort().join(", ");

function phuongAnThangHang(h: HinhCau): { options: string[]; correctAnswer: string } {
  if (!h.dapAn) throw new Error(`${h.id}: thiếu dapAn`);
  const ten = new Map(h.diem.map((d) => [d.ten, d]));
  const dung = h.dapAn.map((t) => ten.get(t)!);
  if (!thangHang(dung[0], dung[1], dung[2])) throw new Error(`${h.id}: bộ ba đáp án không thẳng hàng`);
  const ungVien: string[] = [];
  const n = h.diem.length;
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
    const bo = [h.diem[i], h.diem[j], h.diem[k]];
    if (doLechBaDiem(bo[0], bo[1], bo[2]) >= NGUONG_LECH) ungVien.push(nhanBo(bo));
  }
  ungVien.sort();
  if (ungVien.length < 3) throw new Error(`${h.id}: chỉ có ${ungVien.length} bộ ba nhiễu đủ lệch, cần 3`);
  const nhieu = [0, 1, 2].map((i) => ungVien[Math.floor((i * ungVien.length) / 3)]);
  const correctAnswer = nhanBo(dung);
  return { options: [correctAnswer, ...nhieu].sort(), correctAnswer };
}

function phuongAnTuGiac(h: HinhCau): { options: string[]; correctAnswer: string } {
  const { tatCa, chiONho } = demTuGiac(h);
  const nhieu: number[] = [];
  for (const dk of [1, -1, 2, -2, 3, -3]) {
    const v = tatCa + dk;
    if (v < MIN_LUA_CHON || v > MAX_LUA_CHON || v === chiONho || v === tatCa) continue; // chiONho: kết quả của cách đếm khác (ND-09)
    nhieu.push(v);
    if (nhieu.length === 3) break;
  }
  if (nhieu.length < 3 || tatCa < MIN_LUA_CHON) throw new Error(`${h.id}: không đủ lựa chọn nhiễu cho đáp án ${tatCa}`);
  return { options: [tatCa, ...nhieu].sort((a, b) => a - b).map(String), correctAnswer: String(tatCa) };
}

export function buildHinhDemRows(): HinhDemRow[] {
  const dong = (lessonCode: string, h: HinhCau, pa: { options: string[]; correctAnswer: string }): HinhDemRow => ({
    lessonCode,
    skill: skillLabel("geometry"),
    prompt: h.de,
    options: pa.options,
    correctAnswer: pa.correctAnswer,
    id: h.id,
    kieu: h.kieu,
    diem: h.diem,
    doan: h.doan,
    moi: `images/grade2/math/${h.id}_1.webp`,
  });
  return [
    ...HINH_W14.map((h) => dong("G2_W14_MATH", h, phuongAnThangHang(h))),
    ...HINH_W15.map((h) => dong("G2_W15_MATH", h, phuongAnTuGiac(h))),
  ];
}
