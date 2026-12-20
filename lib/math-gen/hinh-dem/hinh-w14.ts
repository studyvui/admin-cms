// 6 hình W14 (G2_W14_MATH): chọn bộ ba điểm thẳng hàng, sắp từ dễ đến khó (PLAN mục 108 đợt 2).
// Tọa độ trong khung 1024; mọi giao điểm đều được liệt kê. `dapAn` = bộ ba thẳng hàng được đưa vào lựa chọn.
import type { Diem, HinhDem } from "./hinh-hoc";

export type HinhCau = HinhDem & { de: string; dapAn?: [string, string, string] };

const p = (ten: string, x: number, y: number): Diem => ({ ten, x, y });
const KIEU = "ba_diem_thang_hang" as const;

export const HINH_W14: HinhCau[] = [
  { // 1 — đường thẳng qua M, N, P và điểm Q lệch ra ngoài
    id: "g2_thang_hang_1", kieu: KIEU, dapAn: ["M", "N", "P"],
    de: "Trong hình có 4 điểm M, N, P, Q. Ba điểm nào thẳng hàng?",
    diem: [p("M", 180, 720), p("N", 450, 540), p("P", 720, 360), p("Q", 300, 300)],
    doan: [["M", "P"]],
  },
  { // 2 — tam giác ABC, D nằm trên BC, nối AD
    id: "g2_thang_hang_2", kieu: KIEU, dapAn: ["B", "C", "D"],
    de: "Hình tam giác ABC có thêm điểm D và đoạn thẳng AD. Ba điểm nào thẳng hàng?",
    diem: [p("A", 500, 200), p("B", 200, 800), p("C", 800, 800), p("D", 420, 800)],
    doan: [["A", "B"], ["A", "C"], ["B", "C"], ["A", "D"]],
  },
  { // 3 — hai đoạn thẳng cắt nhau tại O
    id: "g2_thang_hang_3", kieu: KIEU, dapAn: ["A", "O", "C"],
    de: "Hai đoạn thẳng cắt nhau tại điểm O. Ba điểm nào thẳng hàng?",
    diem: [p("A", 200, 200), p("B", 800, 200), p("C", 800, 800), p("D", 200, 800), p("O", 500, 500)],
    doan: [["A", "C"], ["B", "D"]],
  },
  { // 4 — năm bạn đứng trên lưới, chỉ có chấm (không đoạn nối)
    id: "g2_thang_hang_4", kieu: KIEU, dapAn: ["A", "B", "C"],
    de: "Năm bạn A, B, C, D, E đứng như hình. Ba bạn nào đứng thẳng hàng?",
    diem: [p("A", 200, 800), p("B", 450, 550), p("C", 700, 300), p("D", 300, 300), p("E", 700, 700)],
    doan: [],
  },
  { // 5 — tứ giác MNQP có hai đường chéo cắt nhau tại O
    id: "g2_thang_hang_5", kieu: KIEU, dapAn: ["M", "O", "Q"],
    de: "Tứ giác MNQP có hai đường chéo cắt nhau tại O. Ba điểm nào thẳng hàng?",
    diem: [p("M", 200, 200), p("N", 800, 300), p("Q", 800, 800), p("P", 200, 700), p("O", 500, 500)],
    doan: [["M", "N"], ["N", "Q"], ["Q", "P"], ["P", "M"], ["M", "Q"], ["N", "P"]],
  },
  { // 6 — tam giác ABC, D và E là trung điểm AB, AC, M là trung điểm BC; DE cắt AM tại G
    id: "g2_thang_hang_6", kieu: KIEU, dapAn: ["A", "G", "M"],
    de: "Trong hình tam giác ABC, đoạn DE cắt đoạn AM tại G. Ba điểm nào thẳng hàng?",
    diem: [p("A", 500, 150), p("B", 180, 800), p("C", 840, 800), p("D", 340, 475), p("E", 670, 475), p("M", 510, 800), p("G", 505, 475)],
    doan: [["A", "B"], ["A", "C"], ["B", "C"], ["D", "E"], ["A", "M"]],
  },
];
