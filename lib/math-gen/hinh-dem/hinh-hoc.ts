// ============================================================
// Hình học thuần cho dạng bài "hình đếm" Toán lớp 2 (PLAN mục 108 đợt 2): ba điểm thẳng hàng, đếm hình tứ giác kể cả
// hình ghép. Đáp án + lựa chọn sinh từ đặc tả hình, không gõ tay (ND-09, K-40). Khung ảnh 1024×1024.
// ============================================================

export type Diem = { ten: string; x: number; y: number };

export type HinhDem = {
  id: string;
  kieu: "ba_diem_thang_hang" | "tu_giac_ghep";
  /** Liệt kê CẢ giao điểm của các đoạn. */
  diem: Diem[];
  /** Đoạn nối theo tên điểm. */
  doan: [string, string][];
};

export const KHUNG_MIN = 100;
export const KHUNG_MAX = 924;
/** Dung sai hình học (đơn vị khung 1024): điểm cách đường thẳng dưới mức này coi như nằm trên đường. */
const DUNG_SAI = 0.5;
const T_SAI = 1e-3;

export function khoangCachDenDuong(p: Diem, a: Diem, b: Diem): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const dai = Math.hypot(dx, dy);
  if (dai === 0) return Math.hypot(p.x - a.x, p.y - a.y);
  return Math.abs(dx * (p.y - a.y) - dy * (p.x - a.x)) / dai;
}

export function thangHang(a: Diem, b: Diem, c: Diem): boolean {
  return khoangCachDenDuong(c, a, b) < DUNG_SAI;
}

type Cap = [Diem, Diem];
const cheo = (o: Diem, a: Diem, b: Diem) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);

/** Hai đoạn cắt nhau thật sự bên trong (không chạm ở đầu mút). */
function catNhau([a, b]: Cap, [c, d]: Cap): boolean {
  const o1 = cheo(a, b, c);
  const o2 = cheo(a, b, d);
  const o3 = cheo(c, d, a);
  const o4 = cheo(c, d, b);
  return o1 * o2 < 0 && o3 * o4 < 0;
}

/** Giao điểm hai đoạn (nếu có, không song song); null nếu không cắt. */
function giaoDiem([a, b]: Cap, [c, d]: Cap): { x: number; y: number } | null {
  const r = { x: b.x - a.x, y: b.y - a.y };
  const s = { x: d.x - c.x, y: d.y - c.y };
  const mau = r.x * s.y - r.y * s.x;
  if (Math.abs(mau) < 1e-9) return null;
  const t = ((c.x - a.x) * s.y - (c.y - a.y) * s.x) / mau;
  const u = ((c.x - a.x) * r.y - (c.y - a.y) * r.x) / mau;
  if (t < -T_SAI || t > 1 + T_SAI || u < -T_SAI || u > 1 + T_SAI) return null;
  return { x: a.x + t * r.x, y: a.y + t * r.y };
}

const tren = (p: Diem, a: Diem, b: Diem) => khoangCachDenDuong(p, a, b) < DUNG_SAI;

/** Tham số t của hình chiếu p lên đường a→b (a = 0, b = 1). */
function tham(p: Diem, a: Diem, b: Diem): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  return ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy);
}

/** Đoạn PQ được phủ kín bởi các đoạn đã vẽ cùng nằm trên đường thẳng PQ. */
function phuKin(p: Diem, q: Diem, doan: Cap[]): boolean {
  const kc = doan
    .filter(([a, b]) => tren(a, p, q) && tren(b, p, q))
    .map(([a, b]) => [Math.min(tham(a, p, q), tham(b, p, q)), Math.max(tham(a, p, q), tham(b, p, q))])
    .sort((u, v) => u[0] - v[0]);
  let toi = 0;
  for (const [a, b] of kc) {
    if (a > toi + T_SAI) break;
    toi = Math.max(toi, b);
  }
  return toi >= 1 - T_SAI;
}

/** Điểm nằm hẳn trong lòng đa giác (không tính trên biên). */
function trongLong(p: Diem, poly: Diem[]): boolean {
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    const t = tham(p, a, b);
    if (t >= -T_SAI && t <= 1 + T_SAI && tren(p, a, b)) return false;
  }
  let trong = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i];
    const b = poly[j];
    if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) trong = !trong;
  }
  return trong;
}

export function demTuGiac(h: HinhDem): { tatCa: number; chiONho: number } {
  const ten = new Map(h.diem.map((p) => [p.ten, p]));
  const doan: Cap[] = h.doan.map(([a, b]) => [ten.get(a)!, ten.get(b)!]);
  const n = h.diem.length;
  const phu = (i: number, j: number) => phuKin(h.diem[i], h.diem[j], doan);
  const cache = new Map<string, boolean>();
  const phuCache = (i: number, j: number) => {
    const k = i < j ? `${i},${j}` : `${j},${i}`;
    if (!cache.has(k)) cache.set(k, phu(i, j));
    return cache.get(k)!;
  };

  /** Với thứ tự vòng (p0..p3): 4 cạnh được phủ, không góc bẹt, không tự cắt. */
  const hopLe = (o: number[]): boolean => {
    const q = o.map((i) => h.diem[i]);
    for (let k = 0; k < 4; k++) {
      if (!phuCache(o[k], o[(k + 1) % 4])) return false;
      if (thangHang(q[k], q[(k + 1) % 4], q[(k + 2) % 4])) return false;
    }
    return !catNhau([q[0], q[1]], [q[2], q[3]]) && !catNhau([q[1], q[2]], [q[3], q[0]]);
  };

  let tatCa = 0;
  let chiONho = 0;
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) for (let l = k + 1; l < n; l++) {
    const thuTu = [[i, j, k, l], [i, j, l, k], [i, k, j, l]].find(hopLe);
    if (!thuTu) continue;
    tatCa++;
    const poly = thuTu.map((x) => h.diem[x]);
    const dungDiem = h.diem.some((p) => trongLong(p, poly));
    // Đoạn nào cắt qua lòng: cắt tại các điểm đã liệt kê, nên điểm giữa mỗi khúc nằm hẳn trong lòng là dấu hiệu.
    const catLong = doan.some(([a, b]) => {
      const ts = [0, 1, ...h.diem.filter((p) => tren(p, a, b)).map((p) => tham(p, a, b)).filter((t) => t > T_SAI && t < 1 - T_SAI)].sort((u, v) => u - v);
      for (let m = 0; m + 1 < ts.length; m++) {
        const t = (ts[m] + ts[m + 1]) / 2;
        if (trongLong({ ten: "", x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) }, poly)) return true;
      }
      return false;
    });
    if (!dungDiem && !catLong) chiONho++;
  }
  return { tatCa, chiONho };
}

/** Lỗi đặc tả hình (mảng rỗng = hợp lệ). */
export function kiemHinh(h: HinhDem): string[] {
  const loi: string[] = [];
  const ten = new Map<string, Diem>();
  for (const p of h.diem) {
    if (ten.has(p.ten)) loi.push(`${h.id}: tên điểm trùng ${p.ten}`);
    ten.set(p.ten, p);
    if (p.x < KHUNG_MIN || p.x > KHUNG_MAX || p.y < KHUNG_MIN || p.y > KHUNG_MAX) {
      loi.push(`${h.id}: điểm ${p.ten} (${p.x}, ${p.y}) ngoài khung [${KHUNG_MIN}, ${KHUNG_MAX}]`);
    }
  }
  const doan: Cap[] = [];
  for (const [a, b] of h.doan) {
    const pa = ten.get(a);
    const pb = ten.get(b);
    if (!pa || !pb) loi.push(`${h.id}: đoạn ${a}-${b} nhắc điểm không có`);
    else doan.push([pa, pb]);
  }
  for (let i = 0; i < doan.length; i++) for (let j = i + 1; j < doan.length; j++) {
    const g = giaoDiem(doan[i], doan[j]);
    if (g && !h.diem.some((p) => Math.hypot(p.x - g.x, p.y - g.y) < 1)) {
      loi.push(`${h.id}: đoạn ${doan[i][0].ten}${doan[i][1].ten} cắt ${doan[j][0].ten}${doan[j][1].ten} tại (${Math.round(g.x)}, ${Math.round(g.y)}) mà giao điểm không được liệt kê`);
    }
  }
  return loi;
}
