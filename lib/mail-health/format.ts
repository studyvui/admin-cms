import type { MailHealth } from "./types";

// Hàm thuần: tình trạng gửi thư -> câu chữ của dải cảnh báo.

export interface CanhBao {
  muc: "do" | "vang";
  tieuDe: string;
  dong: string[];
}

const NHAN_MAU: Record<string, string> = {
  "verify-email": "mã xác minh email",
  "reset-password": "mã đặt lại mật khẩu",
  "parent-link-code": "mã liên kết phụ huynh",
  "parent-unlinked": "thông báo gỡ liên kết",
  "daily-report": "báo cáo hằng ngày",
  "daily-report-loi": "thông báo lỗi báo cáo",
};

const LY_DO: Record<string, string> = {
  BREVO_HTTP_400: "Lý do: Brevo từ chối địa chỉ hoặc nội dung thư (400).",
  BREVO_HTTP_401:
    "Lý do: Brevo từ chối (401). Cách xử lý: vào Brevo → Settings → Security → Authorized IPs, tắt chặn cho API keys. Vẫn hỏng thì có thể khoá API đã hết hạn, hãy tạo khoá mới.",
  BREVO_HTTP_402: "Lý do: tài khoản Brevo hết lượt gửi (402). Cách xử lý: xem hạn mức trong Brevo.",
  BREVO_HTTP_403: "Lý do: Brevo không cho phép gửi (403). Cách xử lý: xem trạng thái tài khoản và quyền của khoá API trong Brevo.",
  BREVO_HTTP_429: "Lý do: gửi quá nhanh hoặc hết hạn mức (429). Cách xử lý: xem hạn mức trong Brevo.",
  BREVO_NETWORK: "Lý do: backend không kết nối được tới Brevo. Cách xử lý: xem trang trạng thái của Brevo và Railway.",
  BREVO_NO_SENDER: "Lý do: thiếu người gửi. Cách xử lý: kiểm tra biến SMTP_FROM trên Railway.",
  CHUA_CAU_HINH: "Lý do: backend chưa cài gửi thư. Cách xử lý: kiểm tra biến BREVO_API_KEY trên Railway.",
  EENVELOPE: "Lý do: địa chỉ người nhận không hợp lệ.",
};

/** "18:10 ngày 22/12" theo giờ Việt Nam (UTC+7). */
function gioVN(iso: string | null): string {
  if (!iso) return "không rõ";
  const s = new Date(new Date(iso).getTime() + 7 * 3_600_000).toISOString();
  return `${s.slice(11, 16)} ngày ${s.slice(8, 10)}/${s.slice(5, 7)}`;
}

const demTheoLoai = (theoMau: Record<string, number>) =>
  Object.entries(theoMau)
    .map(([mau, so]) => `${so} ${NHAN_MAU[mau] ?? mau}`)
    .join(", ");

const lyDo = (ma: string | null) => LY_DO[ma ?? ""] ?? `Mã lỗi: ${ma ?? "không rõ"}. Cách xử lý: xem log backend trên Railway.`;

export function moTaCanhBao(m: MailHealth | undefined): CanhBao | null {
  switch (m?.trangThai) {
    case "do":
      return {
        muc: "do",
        tieuDe: `StudyVui đang không gửi được thư từ ${gioVN(m.tu)}`,
        dong: [
          `${m.soHong} thư hỏng: ${demTheoLoai(m.theoMau)}.` +
            (m.theoMau["verify-email"] ? " Người mới đăng ký có thể không vào học được." : ""),
          lyDo(m.maLoi),
        ],
      };
    case "da-khoi-phuc":
      return {
        muc: "vang",
        tieuDe: `Đã gửi thư lại được từ ${gioVN(m.phucHoiLuc)}`,
        dong: [
          `Trước đó có ${m.soHong} thư hỏng: ${demTheoLoai(m.theoMau)}. Người nhận cần bấm gửi lại mã, bạn nên liên hệ những tài khoản chưa xác minh email.`,
        ],
      };
    case "dia-chi":
      return {
        muc: "vang",
        tieuDe: `${m.soHong} thư không tới được người nhận`,
        dong: [`Gần nhất lúc ${gioVN(m.hongGanNhat)}: ${demTheoLoai(m.theoMau)}. ${lyDo(m.maLoi)}`],
      };
    default:
      return null;
  }
}
