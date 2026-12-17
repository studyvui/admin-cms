// Nhãn nguồn của mẫu sinh đề Toán (mục 108): chỉ hiện trong admin-cms, học sinh không thấy.
import type { MathTemplate } from "./types";

export interface NhanNguon {
  label: "✔ Chuẩn GV" | "Chưa kiểm chứng";
  chuan: boolean;
}

export function nhanNguon(t: Pick<MathTemplate, "nguon">): NhanNguon {
  return t.nguon === "giao_vien"
    ? { label: "✔ Chuẩn GV", chuan: true }
    : { label: "Chưa kiểm chứng", chuan: false };
}
