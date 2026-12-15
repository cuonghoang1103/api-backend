/**
 * LỚP HÌNH (shape layers, J4) — hình học THUẦN dùng chung cho khung xem và bản xuất (`renderer/dung/veHinh.ts` vẽ
 * đúng chuỗi điểm này lên canvas ở cả hai phía ⇒ xem trước = bản xuất).
 *
 * Mọi hình quy về MỘT đường gấp khúc (điểm px quanh tâm lớp, đã lấy mẫu cố định) ⇒ trim path (vẽ dần `veTu`/`veDen`
 * 0..1) cắt theo độ dài cung, áp được cho mọi kiểu: chữ nhật bo góc, elip, đa giác/sao, đường thẳng, mũi tên, đường
 * tự do (gấp khúc hoặc cong Catmull-Rom).
 *
 * Điểm của đường thẳng / tự do (`diem`) lưu THEO HỘP lớp: [-0.5..0.5] × (rong·W, cao·H) quanh tâm (x, y) ⇒ dời, đổi
 * cỡ, xoay, khung hoá lớp thì đường đi theo.
 */
import type { KieuHinh } from './duAn';

export const KIEU_HINH: KieuHinh[] = ['chu-nhat', 'tron', 'khung', 'gach', 'mui-ten', 'da-giac', 'sao', 'duong', 'tu-do'];
export const TEN_KIEU_HINH: Record<KieuHinh, string> = {
  khung: 'Khung viền', 'chu-nhat': 'Khối màu', tron: 'Elip / tròn', gach: 'Gạch chân', 'mui-ten': 'Mũi tên khối',
  'da-giac': 'Đa giác', sao: 'Ngôi sao', duong: 'Đường / mũi tên', 'tu-do': 'Đường tự do',
};
/** Kiểu vẽ bằng đường (chỉ nét, không tô trừ khi khép kín). */
export const laKieuDuong = (k: KieuHinh) => k === 'duong' || k === 'tu-do';

export type Diem = [number, number];

export interface HinhMoRong {
  /** Đa giác / sao: số cạnh / số cánh (3..24). */
  soCanh?: number;
  /** Sao: bán kính trong / ngoài (0.1..0.95). */
  trong?: number;
  /** Đường thẳng / tự do: điểm theo hộp lớp (-0.5..0.5 ⇒ mép hộp). */
  diem?: Diem[];
  /** Đường tự do: cong mượt qua các điểm (Catmull-Rom) thay vì gấp khúc. */
  cong?: boolean;
  /** Đường tự do: khép kín (thì được tô). */
  kin?: boolean;
  /** Mũi tên ở ĐẦU (điểm cuối của đường) / ở ĐUÔI (điểm đầu). */
  muiDau?: boolean;
  muiDuoi?: boolean;
  /** Nét đứt: độ dài một gạch (px ở khung cạnh ngắn 1080); 0 / thiếu = nét liền. */
  netDut?: number;
  /** Vẽ dần (trim path): phần đường hiện từ `tu` tới `den` (0..1 độ dài). Khung hoá bằng khoá `veTu`/`veDen`. */
  veDan?: { tu: number; den: number };
}

const soK = (v: unknown, md: number, a: number, b: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : md);

export function chuanHoaDiem(v: unknown): Diem[] | undefined {
  if (!Array.isArray(v)) return undefined;
  const ra = v.slice(0, 400).flatMap((p): Diem[] => {
    if (!Array.isArray(p) || p.length < 2) return [];
    const [x, y] = p;
    return typeof x === 'number' && typeof y === 'number' && Number.isFinite(x) && Number.isFinite(y) ? [[soK(x, 0, -4, 4), soK(y, 0, -4, 4)]] : [];
  });
  return ra.length >= 2 ? ra : undefined;
}

/** Trường mở rộng của lớp hình (dữ liệu không tin). */
export function chuanHoaHinhMoRong(o: Record<string, unknown>, kieu: KieuHinh): HinhMoRong {
  const ra: HinhMoRong = {};
  if (kieu === 'da-giac' || kieu === 'sao') ra.soCanh = Math.round(soK(o.soCanh, kieu === 'sao' ? 5 : 6, 3, 24));
  if (kieu === 'sao') ra.trong = soK(o.trong, 0.45, 0.1, 0.95);
  if (laKieuDuong(kieu)) {
    ra.diem = chuanHoaDiem(o.diem) ?? (kieu === 'duong' ? [[-0.5, 0], [0.5, 0]] : [[-0.5, 0.3], [-0.15, -0.3], [0.15, 0.3], [0.5, -0.3]]);
    if (o.muiDau === true) ra.muiDau = true;
    if (o.muiDuoi === true) ra.muiDuoi = true;
  }
  if (kieu === 'tu-do') {
    if (o.cong === true) ra.cong = true;
    if (o.kin === true) ra.kin = true;
  }
  const nd = soK(o.netDut, 0, 0, 200);
  if (nd > 0) ra.netDut = nd;
  const vd = (typeof o.veDan === 'object' && o.veDan ? o.veDan : null) as Record<string, unknown> | null;
  if (vd) {
    const tu = soK(vd.tu, 0, 0, 1);
    const den = soK(vd.den, 1, 0, 1);
    if (tu > 0 || den < 1) ra.veDan = { tu, den };
  }
  return ra;
}

/**
 * Hộp lớp từ các điểm TUYỆT ĐỐI của khung (0..1): tâm = giữa hộp bao, `diem` theo hộp. Hộp có cạnh tối thiểu (đường
 * nằm ngang/dọc vẫn có hộp để chọn) — điểm vẫn đúng chỗ vì chỉ cần chia cho đúng cạnh đó.
 */
export function hopTuDiem(ds: Diem[]): { x: number; y: number; rong: number; cao: number; diem: Diem[] } {
  const xs = ds.map((p) => p[0]);
  const ys = ds.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const rong = Math.max(0.01, x1 - x0);
  const cao = Math.max(0.005, y1 - y0);
  const x = (x0 + x1) / 2;
  const y = (y0 + y1) / 2;
  const tron = (v: number) => Math.round(v * 1e5) / 1e5;
  return { x: tron(x), y: tron(y), rong: tron(rong), cao: tron(cao), diem: ds.map((p) => [tron((p[0] - x) / rong), tron((p[1] - y) / cao)]) };
}

/** Điểm tuyệt đối (0..1 của khung) của lớp đường — ngược của `hopTuDiem` (bỏ qua xoay / khung hoá). */
export function diemTuyetDoi(l: { x: number; y: number; rong: number; cao: number; diem?: Diem[] }): Diem[] {
  return (l.diem ?? []).map((p) => [l.x + p[0] * l.rong, l.y + p[1] * l.cao]);
}

// ── Dựng đường (px quanh tâm) ───────────────────────────────────────────────

export interface DuongHinh {
  diem: Diem[];
  kin: boolean;
}

type LopHinhTho = HinhMoRong & { kieu: KieuHinh; day: number; bo: number };

function cungTron(ra: Diem[], cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, n: number): void {
  for (let i = 0; i <= n; i += 1) {
    const a = a0 + ((a1 - a0) * i) / n;
    ra.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
  }
}

/** Catmull-Rom qua các điểm (đều, alpha 0) — `k` điểm mỗi đoạn. */
function catmull(ds: Diem[], kin: boolean, k = 12): Diem[] {
  const n = ds.length;
  if (n < 3) return ds.slice();
  const lay = (i: number): Diem => (kin ? ds[((i % n) + n) % n] : ds[Math.min(n - 1, Math.max(0, i))]);
  const ra: Diem[] = [];
  const soDoan = kin ? n : n - 1;
  for (let i = 0; i < soDoan; i += 1) {
    const p0 = lay(i - 1), p1 = lay(i), p2 = lay(i + 1), p3 = lay(i + 2);
    for (let j = 0; j < k; j += 1) {
      const u = j / k, u2 = u * u, u3 = u2 * u;
      const f = (a: number, b: number, c: number, d: number) => 0.5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u2 + (-a + 3 * b - 3 * c + d) * u3);
      ra.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  if (!kin) ra.push(ds[n - 1]);
  return ra;
}

/**
 * Đường của hình trong hộp w×h (px) quanh gốc, `s` = px / (px ở khung 1080). Nét nằm TRONG hộp với hình kín (thu
 * vào nửa độ dày) như cách vẽ cũ của khung / khối màu / tròn.
 */
export function duongHinh(l: LopHinhTho, w: number, h: number, s: number): DuongHinh {
  const day = l.day * s;
  const ra: Diem[] = [];
  switch (l.kieu) {
    case 'chu-nhat':
    case 'khung': {
      // Bắt đầu ở giữa cạnh trên, đi theo chiều kim đồng hồ (hợp "khoanh" một chỗ).
      const x0 = -w / 2 + day / 2, y0 = -h / 2 + day / 2, x1 = w / 2 - day / 2, y1 = h / 2 - day / 2;
      const r = Math.max(0, Math.min(l.bo * s, (x1 - x0) / 2, (y1 - y0) / 2));
      ra.push([0, y0]);
      if (r > 0.5) {
        cungTron(ra, x1 - r, y0 + r, r, r, -Math.PI / 2, 0, 10);
        cungTron(ra, x1 - r, y1 - r, r, r, 0, Math.PI / 2, 10);
        cungTron(ra, x0 + r, y1 - r, r, r, Math.PI / 2, Math.PI, 10);
        cungTron(ra, x0 + r, y0 + r, r, r, Math.PI, Math.PI * 1.5, 10);
      } else ra.push([x1, y0], [x1, y1], [x0, y1], [x0, y0]);
      return { diem: ra, kin: true };
    }
    case 'tron': {
      const rx = Math.max(1, w / 2 - day / 2), ry = Math.max(1, h / 2 - day / 2);
      cungTron(ra, 0, 0, rx, ry, -Math.PI / 2, Math.PI * 1.5, 128);
      ra.pop();
      return { diem: ra, kin: true };
    }
    case 'da-giac':
    case 'sao': {
      const n = l.soCanh ?? (l.kieu === 'sao' ? 5 : 6);
      const rx = Math.max(1, w / 2 - day / 2), ry = Math.max(1, h / 2 - day / 2);
      const m = l.kieu === 'sao' ? n * 2 : n;
      for (let i = 0; i < m; i += 1) {
        const a = -Math.PI / 2 + (i * Math.PI * 2) / m;
        const k = l.kieu === 'sao' && i % 2 ? l.trong ?? 0.45 : 1;
        ra.push([rx * k * Math.cos(a), ry * k * Math.sin(a)]);
      }
      return { diem: ra, kin: true };
    }
    case 'gach':
      return { diem: [[-w / 2 + h / 2, 0], [w / 2 - h / 2, 0]], kin: false };
    case 'mui-ten': {
      const than = Math.max(2, Math.min(day, h * 0.6));
      const dau = Math.min(w * 0.45, h * 0.9);
      return { diem: [[-w / 2, -than / 2], [w / 2 - dau, -than / 2], [w / 2 - dau, -h / 2], [w / 2, 0], [w / 2 - dau, h / 2], [w / 2 - dau, than / 2], [-w / 2, than / 2]], kin: true };
    }
    default: {
      const ds = (l.diem ?? [[-0.5, 0], [0.5, 0]]).map((p): Diem => [p[0] * w, p[1] * h]);
      const kin = l.kieu === 'tu-do' && !!l.kin;
      return { diem: l.kieu === 'tu-do' && l.cong ? catmull(ds, kin) : ds, kin };
    }
  }
}

/** Độ dài đường (kín ⇒ cộng đoạn khép). */
export function doDai(d: DuongHinh): number {
  const p = d.kin && d.diem.length > 2 ? [...d.diem, d.diem[0]] : d.diem;
  let L = 0;
  for (let i = 1; i < p.length; i += 1) L += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
  return L;
}

/**
 * Trim path: phần đường từ `tu` tới `den` (0..1 độ dài cung). Trả đường HỞ (kể cả khi đường gốc kín) — trừ khi lấy
 * trọn (tu ≤ 0, den ≥ 1) thì giữ nguyên. `null` khi phần còn lại dài ~0.
 */
export function catDuong(d: DuongHinh, tu: number, den: number): DuongHinh | null {
  let a = Math.min(1, Math.max(0, Math.min(tu, den)));
  let b = Math.min(1, Math.max(0, Math.max(tu, den)));
  if (a <= 1e-6 && b >= 1 - 1e-6) return d;
  if (b - a < 1e-4) return null;
  const p = d.kin && d.diem.length > 2 ? [...d.diem, d.diem[0]] : d.diem;
  const cum = [0];
  for (let i = 1; i < p.length; i += 1) cum.push(cum[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const L = cum[cum.length - 1];
  if (L <= 1e-6) return null;
  a *= L;
  b *= L;
  const tai = (x: number): Diem => {
    let i = 1;
    while (i < p.length - 1 && cum[i] < x) i += 1;
    const seg = cum[i] - cum[i - 1];
    const u = seg > 0 ? (x - cum[i - 1]) / seg : 0;
    return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * u, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * u];
  };
  const ra: Diem[] = [tai(a)];
  for (let i = 1; i < p.length - 1; i += 1) if (cum[i] > a && cum[i] < b) ra.push(p[i]);
  ra.push(tai(b));
  return { diem: ra, kin: false };
}

/** Bỏ `bot` px ở cuối (`cuoi`) hoặc đầu đường hở — để nét không lòi qua mũi tên. */
export function botDau(ds: Diem[], bot: number, cuoi: boolean): Diem[] {
  const p = cuoi ? ds.slice() : ds.slice().reverse();
  let con = bot;
  while (p.length >= 2 && con > 0) {
    const a = p[p.length - 2], b = p[p.length - 1];
    const seg = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (seg > con) { const u = (seg - con) / seg; p[p.length - 1] = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; con = 0; }
    else { p.pop(); con -= seg; }
  }
  return cuoi ? p : p.reverse();
}

/** Hướng (radian) ở đầu mút của đường hở: cuối (`cuoi`) hoặc đầu, nhìn theo chiều đi ra. */
export function huongMut(ds: Diem[], cuoi: boolean): number | null {
  if (ds.length < 2) return null;
  const p = cuoi ? ds : ds.slice().reverse();
  const b = p[p.length - 1];
  for (let i = p.length - 2; i >= 0; i -= 1) {
    const a = p[i];
    if (Math.hypot(b[0] - a[0], b[1] - a[1]) > 1e-3) return Math.atan2(b[1] - a[1], b[0] - a[0]);
  }
  return null;
}
