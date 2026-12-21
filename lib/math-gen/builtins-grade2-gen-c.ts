// Builtin Toán Lớp 2 — phần C: 3 dạng bài CHUẨN GIÁO VIÊN (PLAN mục 108 đợt 1, 2026-12-17).
// Phát hiện từ phiếu bài tập thật trên lớp; mẫu dùng các hàm này mang nhãn nguon = "giao_vien"
// (builtins-grade2.ts). Phạm vi số bám SGK lớp 2: kết quả trong 1..100.
import { rnd, mcFixed, type Gen } from "./builtins-grade2-gen-a";

function pick<T>(arr: T[]): T {
  return arr[rnd(0, arr.length - 1)];
}

/** Giữ các giá trị trong 1..100 và khác đáp án đúng; mcFixed tự bỏ trùng và lấy đủ 3. */
function nhieu(correct: number, khac: number[]): string[] {
  return khac.filter((v) => v >= 1 && v <= 100 && v !== correct).map(String);
}

// ---------- T7 (tuần 7): nhiều hơn / ít hơn dạng NGƯỢC — biết A, tìm B ----------
const TEN = ["Lan", "Mai", "Nam", "Hà", "Bình", "Cúc", "Tuấn", "Linh"];
const VAT = ["viên bi", "cái kẹo", "quyển vở", "bông hoa", "con tem", "cái bút"];

export function giaiToanHonKemNguoc(min: number, max: number): Gen {
  return () => {
    const mau = rnd(0, 2);
    const a = rnd(min, mau === 2 ? Math.min(max, 45) : max); // "đội ... bạn": số người hợp lý
    const nhieuHon = Math.random() < 0.5;
    // Đáp án B = a ∓ k ≥ 1 (k ≤ a - 1) và lựa chọn nhiễu a ± k ≤ 100 (k ≤ 100 - a): mọi lựa chọn nằm trong 1..100.
    const kMax = Math.min(20, 100 - a, a - 1);
    const k = rnd(2, Math.max(2, kMax));
    const dung = nhieuHon ? a - k : a + k;
    const nham = nhieuHon ? a + k : a - k;
    const so = nhieuHon ? "nhiều hơn" : "ít hơn";
    const n1 = pick(TEN);
    let n2 = pick(TEN);
    while (n2 === n1) n2 = pick(TEN);
    const v = pick(VAT);
    let text: string;
    if (mau === 0) text = `${n1} có ${a} ${v}, ${so} ${n2} ${k} ${v}. Hỏi ${n2} có mấy ${v}?`;
    else if (mau === 1) text = `Rổ cam có ${a} quả, ${so} rổ quýt ${k} quả. Hỏi rổ quýt có mấy quả?`;
    else text = `Đội ${n1} có ${a} bạn, ${so} đội ${n2} ${k} bạn. Hỏi đội ${n2} có mấy bạn?`;
    return mcFixed(text, String(dung), nhieu(dung, [nham, dung + 1, dung - 1, dung + 10, dung + 2, dung - 2, dung - 10]));
  };
}

// ---------- T16 (tuần 16): đổi tuần ra ngày, so sánh khoảng thời gian ----------
export function doiTuanNgay(): Gen {
  return () => {
    const t = rnd(1, 4);
    const kieu = rnd(0, 2);
    if (kieu === 2) {
      const dung = t * 7;
      return mcFixed(
        `Bé tập đàn ${t} tuần liền. Hỏi bé tập đàn bao nhiêu ngày?`,
        String(dung),
        nhieu(dung, [dung + 1, dung - 1, dung + 7, dung - 7, t * 10]),
      );
    }
    const chenh = rnd(1, 10);
    const dai = kieu === 0; // true: kì này dài hơn
    const d = dai ? t * 7 + chenh : t * 7 - chenh;
    // t = 1 và ngắn hơn: d = 7 - chenh có thể ≤ 0 → ép dài hơn.
    const [dMoi, daiMoi] = d >= 1 ? [d, dai] : [t * 7 + chenh, true];
    const dung = chenh;
    const text = daiMoi
      ? `Kì nghỉ trước dài ${t} tuần, kì nghỉ này dài ${dMoi} ngày. Kì nghỉ này dài hơn kì nghỉ trước mấy ngày?`
      : `Kì nghỉ trước dài ${t} tuần, kì nghỉ này dài ${dMoi} ngày. Kì nghỉ này ngắn hơn kì nghỉ trước mấy ngày?`;
    return mcFixed(text, String(dung), nhieu(dung, [dung + 1, dung - 1, dung + 7, Math.abs(dMoi - t), dung + 2]));
  };
}

// ---------- T17-18 (tuần 18): dãy cộng đều bước lớn, điền ba số tiếp theo ----------
export function daySoBuocLon(): Gen {
  return () => {
    const s = rnd(3, 12);
    const a = rnd(1, 100 - 7 * s); // lựa chọn nhiễu 'bỏ sót số đầu' lên tới a + 7s: mọi số ≤ 100
    const n4 = a + 3 * s;
    const ba = (buoc: number, dau: number) => `${dau + buoc}, ${dau + 2 * buoc}, ${dau + 3 * buoc}`;
    const dung = ba(s, n4);
    return mcFixed(
      `Điền ba số tiếp theo: ${a}; ${a + s}; ${a + 2 * s}; ${n4}; ...`,
      dung,
      [ba(s - 1, n4), ba(s + 1, n4), `${n4 + 2 * s}, ${n4 + 3 * s}, ${n4 + 4 * s}`],
    );
  };
}

// ---------- Đợt 3 (2026-12-20): 3 dạng bài phát hiện thêm từ phiếu bài tập ----------
/** Lọc ứng viên nhiễu: trong [min, max], khác đáp án; giữ NGUYÊN thứ tự vì mcFixed lấy 3 nhiễu đầu tiên. */
function trong(ungVien: number[], dung: number, min: number, max: number): string[] {
  return ungVien.filter((v) => v >= min && v <= max && v !== dung).map(String);
}

const BUOI = ["buổi tham quan", "buổi tập bơi", "buổi văn nghệ", "buổi học vẽ"];
const THU = ["Thứ hai", "Thứ ba", "Thứ tư", "Thứ năm", "Thứ sáu", "Thứ bảy", "Chủ nhật"];

// T16 (tuần 16): giờ kết thúc = giờ bắt đầu + số giờ kéo dài (không qua 12 giờ, tránh lẫn đổi giờ 12h / 24h)
export function gioKetThuc(): Gen {
  return () => {
    const s = rnd(6, 10);
    const d = rnd(1, Math.min(4, 12 - s));
    const kt = s + d;
    const buoi = pick(BUOI);
    const text = `${buoi[0].toUpperCase()}${buoi.slice(1)} bắt đầu lúc ${s} giờ, kéo dài ${d} giờ. Hỏi ${buoi} kết thúc lúc mấy giờ?`;
    // Nhiễu hay gặp: lấy hiệu thay vì tổng, rồi lệch một giờ, rồi lấy chính thời lượng / giờ bắt đầu.
    const sai = trong([s - d, kt + 1, kt - 1, d, s], kt, 1, 12).map((n) => `${n} giờ`);
    return mcFixed(text, `${kt} giờ`, sai);
  };
}

// T16 (tuần 16): ngày của cùng một thứ ở tuần sau (+ 7) / tuần trước (− 7)
export function ngayCungThu(): Gen {
  return () => {
    const thu = pick(THU);
    const sau = Math.random() < 0.5;
    const ngay = sau ? rnd(2, 21) : rnd(8, 28); // kết quả luôn trong 1..28 (tháng 2 vẫn đúng)
    const kq = sau ? ngay + 7 : ngay - 7;
    const lech = sau ? 1 : -1;
    const text = `${thu} tuần này là ngày ${ngay}. ${thu} ${sau ? "tuần sau" : "tuần trước"} là ngày bao nhiêu?`;
    // Nhiễu hay gặp: giữ nguyên ngày (quên cộng / trừ), lệch 1 ngày, nhầm 6 hoặc 8 ngày thay vì 7; kq ± 2 dự phòng cho biên
    // (tuần trước, ngày 8 → đáp án 1 chỉ còn 2 ứng viên hợp lệ nếu thiếu hai số này).
    return mcFixed(text, String(kq), trong([ngay, kq + 1, kq - 1, ngay + 6 * lech, ngay + 8 * lech, kq + 2, kq - 2], kq, 1, 31));
  };
}

// T18 (tuần 18): tìm số thứ nhất (liền sau / liền trước), số thứ hai kẹp giữa, rồi tính tổng. Cận cách số thứ nhất đúng 2
// nên chỉ có MỘT số thứ hai thoả đề.
export function timHaiSoTheoDieuKien(): Gen {
  return () => {
    const sau = Math.random() < 0.5;
    const x = sau ? rnd(10, 48) : rnd(13, 50); // tổng 2x + 3 hoặc 2x − 3 luôn ≤ 99
    const s1 = sau ? x + 1 : x - 1;
    const s2 = sau ? x + 2 : x - 2;
    const c = sau ? x + 3 : x - 3;
    const tong = s1 + s2;
    const text = sau
      ? `Số thứ nhất là số liền sau của ${x}. Số thứ hai lớn hơn số thứ nhất nhưng bé hơn ${c}. Tính tổng hai số.`
      : `Số thứ nhất là số liền trước của ${x}. Số thứ hai bé hơn số thứ nhất nhưng lớn hơn ${c}. Tính tổng hai số.`;
    // Nhiễu hay gặp: cộng số thứ nhất với cận, nhân đôi số thứ nhất, cộng số thứ hai với cận; dự phòng quanh đáp án.
    return mcFixed(text, String(tong), trong([s1 + c, 2 * s1, s2 + c, tong - 1, tong + 1, tong + 10, tong - 10], tong, 1, 100));
  };
}
