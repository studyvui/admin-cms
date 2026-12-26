import { describe, expect, it } from "vitest";
import { moTaCanhBao } from "../format";
import type { MailHealth } from "../types";

const MAU: MailHealth = {
  trangThai: "do",
  tu: "2026-12-22T11:10:00.000Z",
  soHong: 8,
  theoMau: { "verify-email": 7, "reset-password": 1 },
  maLoi: "BREVO_HTTP_401",
  hongGanNhat: "2026-12-25T16:40:56.000Z",
  phucHoiLuc: null,
};

describe("moTaCanhBao", () => {
  it("bình thường hoặc dữ liệu lạ -> không hiện", () => {
    expect(moTaCanhBao({ ...MAU, trangThai: "binh-thuong" })).toBeNull();
    expect(moTaCanhBao([] as unknown as MailHealth)).toBeNull();
    expect(moTaCanhBao(undefined)).toBeNull();
  });

  it("đang hỏng: giờ Việt Nam, đếm theo loại, lý do và cách xử lý", () => {
    const c = moTaCanhBao(MAU)!;
    expect(c.muc).toBe("do");
    expect(c.tieuDe).toBe("StudyVui đang không gửi được thư từ 18:10 ngày 22/12");
    expect(c.dong[0]).toBe("8 thư hỏng: 7 mã xác minh email, 1 mã đặt lại mật khẩu. Người mới đăng ký có thể không vào học được.");
    expect(c.dong[1]).toContain("Brevo từ chối (401)");
    expect(c.dong[1]).toContain("Authorized IPs");
  });

  it("không có thư xác minh thì không nói người mới bị chặn", () => {
    expect(moTaCanhBao({ ...MAU, soHong: 1, theoMau: { "daily-report": 1 } })!.dong[0]).toBe("1 thư hỏng: 1 báo cáo hằng ngày.");
  });

  it("mã lỗi và loại thư lạ vẫn hiện được", () => {
    const c = moTaCanhBao({ ...MAU, maLoi: "LA_LAM", theoMau: { "mau-moi": 8 } })!;
    expect(c.dong[0]).toContain("8 mau-moi");
    expect(c.dong[1]).toContain("LA_LAM");
  });

  it("đã khôi phục và địa chỉ sai -> vàng", () => {
    const k = moTaCanhBao({ ...MAU, trangThai: "da-khoi-phuc", phucHoiLuc: "2026-12-25T16:52:47.000Z" })!;
    expect(k.muc).toBe("vang");
    expect(k.tieuDe).toBe("Đã gửi thư lại được từ 23:52 ngày 25/12");
    expect(k.dong[0]).toContain("Trước đó có 8 thư hỏng");
    expect(moTaCanhBao({ ...MAU, trangThai: "dia-chi", maLoi: "BREVO_HTTP_400" })!.muc).toBe("vang");
  });
});
