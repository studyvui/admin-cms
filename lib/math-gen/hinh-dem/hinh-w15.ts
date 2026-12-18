// 6 hình W15 (G2_W15_MATH): đếm hình tứ giác kể cả hình ghép, sắp từ dễ đến khó (PLAN mục 108 đợt 2).
// Đáp án KHÔNG gõ tay: suy ra bằng demTuGiac từ chính các đoạn đã vẽ.
import type { Diem } from "./hinh-hoc";
import type { HinhCau } from "./hinh-w14";

const p = (ten: string, x: number, y: number): Diem => ({ ten, x, y });
const KIEU = "tu_giac_ghep" as const;
const HOI = "Có tất cả mấy hình tứ giác (kể cả hình ghép từ các hình nhỏ)?";

// Chữ nhật 600×300 chia 2 ô vuông: A B C / D E F.
const HAI_O = [p("A", 200, 350), p("B", 500, 350), p("C", 800, 350), p("D", 200, 650), p("E", 500, 650), p("F", 800, 650)];
const KHUNG_HAI_O: [string, string][] = [["A", "C"], ["D", "F"], ["A", "D"], ["B", "E"], ["C", "F"]];
// Chữ nhật 600×200 chia 3 ô bằng nhau: A B C D / E F G H.
const BA_O = [p("A", 200, 350), p("B", 400, 350), p("C", 600, 350), p("D", 800, 350), p("E", 200, 550), p("F", 400, 550), p("G", 600, 550), p("H", 800, 550)];
const KHUNG_BA_O: [string, string][] = [["A", "D"], ["E", "H"], ["A", "E"], ["B", "F"], ["C", "G"], ["D", "H"]];
// Lưới 3×3 điểm (2×2 ô).
const LUOI = [
  p("A", 250, 250), p("B", 500, 250), p("C", 750, 250),
  p("D", 250, 500), p("E", 500, 500), p("F", 750, 500),
  p("G", 250, 750), p("H", 500, 750), p("I", 750, 750),
];
const KHUNG_LUOI: [string, string][] = [["A", "C"], ["D", "F"], ["G", "I"], ["A", "G"], ["B", "H"], ["C", "I"]];

export const HINH_W15: HinhCau[] = [
  { id: "g2_tu_giac_1", kieu: KIEU, de: `Hình chữ nhật được chia thành 2 ô vuông. ${HOI}`, diem: HAI_O, doan: KHUNG_HAI_O },
  {
    id: "g2_tu_giac_2", kieu: KIEU, de: `Hình chữ nhật được chia đôi bằng một đường chéo. ${HOI}`,
    diem: [p("A", 200, 300), p("B", 800, 300), p("C", 800, 700), p("D", 200, 700)],
    doan: [["A", "B"], ["B", "C"], ["C", "D"], ["D", "A"], ["A", "C"]],
  },
  { id: "g2_tu_giac_3", kieu: KIEU, de: `Hình chữ nhật được chia thành 3 ô bằng nhau. ${HOI}`, diem: BA_O, doan: KHUNG_BA_O },
  { id: "g2_tu_giac_4", kieu: KIEU, de: `Hình chữ nhật gồm 2 ô vuông, ô bên trái có thêm một đường chéo. ${HOI}`, diem: HAI_O, doan: [...KHUNG_HAI_O, ["A", "E"]] },
  { id: "g2_tu_giac_5", kieu: KIEU, de: `Hình vuông được chia thành 4 ô vuông nhỏ. ${HOI}`, diem: LUOI, doan: KHUNG_LUOI },
  {
    id: "g2_tu_giac_6", kieu: KIEU, de: `Hình chữ nhật được chia thành 3 ô bằng nhau, ô đầu tiên bên trái có thêm một đường chéo. ${HOI}`,
    diem: BA_O, doan: [...KHUNG_BA_O, ["A", "F"]],
  },
];
