/**
 * CHỈNH MÀU NHIỀU LỚP kiểu node-lite (J6, DaVinci rút gọn) — hàm thuần, dùng chung xem trước + bản xuất (test `mauLop.test.ts`).
 *
 * Mỗi lớp (`LopMau`) là một phép màu theo điểm ảnh (khớp Lab → lift/gamma/gain/offset → phơi sáng/tương phản → đường
 * cong master+R/G/B → hue-vs-sat → HSL theo dải → nhiệt độ/tint → bão hoà → LUT kho), trộn với đầu vào theo `manh`, có thể
 * kèm MẶT NẠ hình (elip / chữ nhật, feather, đảo). Lớp nối tiếp: lớp của CLIP trước, lớp của DỰ ÁN sau.
 *
 * Xem trước = bản xuất nhờ NƯỚNG: các lớp không mặt nạ liền nhau gộp thành MỘT LUT 3D 33³ (`baLutMau`) — WebGL dùng nó làm
 * texture 3D (song tuyến ba chiều), ffmpeg dùng đúng các số đó ở tệp .cube (`lut3d interp=tetrahedral` — lệch trilinear ≤ 2/255 ở
 * rất ít điểm, nhanh hơn ~30 %). Lớp có mặt nạ là
 * một khâu riêng: LUT của lớp + mặt nạ xám (công thức `giaTriMatNa` = biểu thức geq `geqMatNa` = GLSL ở xemMauLop.ts) ⇒
 * `maskedmerge`. Đổi YUV⇄RGB theo BT.709 tv bằng thẻ `setparams` như look K1 (mau709.ts).
 */
import { DAI_MAU, type DaiMau } from './hieuUng';
import { sangRgb, sangYuv } from './mau709';

export type Diem = [number, number];

export interface MatNaMau {
  hinh: 'elip' | 'chu-nhat';
  /** Tâm (0..1 theo khung ra). */
  cx: number;
  cy: number;
  /** Bán kính (elip) / nửa cạnh (chữ nhật): rx theo bề NGANG khung, ry theo bề CAO khung (0,01..1,5). */
  rx: number;
  ry: number;
  /** Xoay (độ, chiều kim đồng hồ trên màn hình). */
  xoay: number;
  /** Feather 0..1 (mép mờ từ 1 − mem tới 1 + mem theo khoảng cách chuẩn hoá). */
  mem: number;
  /** Đảo: tác dụng NGOÀI hình (vd hạ nền quanh mặt người). */
  dao: boolean;
}

/** [r, g, b, tổng] — mỗi số −1..1. */
export type Banh = [number, number, number, number];

export interface KhopLab {
  /** L' = L·kL + cL; a' = a·ka + ca; b' = b·kb + cb (Lab D65). */
  kL: number; cL: number; ka: number; ca: number; kb: number; cb: number;
}

export interface LopMau {
  id: string;
  ten: string;
  bat: boolean;
  /** Độ mạnh 0..1 (trộn với đầu vào). */
  manh: number;
  lift: Banh;
  gamma: Banh;
  gain: Banh;
  offset: Banh;
  /** Phơi sáng (stop, −3..3, trong không gian tuyến tính) + tương phản (−1..1, trục 0,435). */
  phoiSang: number;
  tuongPhan: number;
  /** Đường cong: điểm [vào, ra] 0..1 (≥ 2 điểm; thiếu/rỗng = thẳng). */
  cong: { tong: Diem[]; r: Diem[]; g: Diem[]; b: Diem[] };
  /** Hue vs Sat: điểm [sắc 0..1 (0 = đỏ), hệ số 0..2] tuần hoàn; rỗng = không. */
  sacBao: Diem[];
  /** HSL theo dải: sac −180..180 độ, bao −1..1, sang −1..1. */
  hsl: Partial<Record<DaiMau, { sac: number; bao: number; sang: number }>>;
  /** −1..1 */
  baoHoa: number;
  nhietDo: number;
  tint: number;
  /** LUT kho (.cube, đường dẫn tương đối) + độ mạnh. */
  lut: { tep: string; ten: string; manh: number } | null;
  /** Khớp màu (do `khop_mau` tính, sửa tay được). */
  khop: KhopLab | null;
  matNa: MatNaMau | null;
}

export const BANH_0: Banh = [0, 0, 0, 0];
export const LOP_MAU_TRONG: Omit<LopMau, 'id' | 'ten'> = {
  bat: true, manh: 1, lift: [0, 0, 0, 0], gamma: [0, 0, 0, 0], gain: [0, 0, 0, 0], offset: [0, 0, 0, 0], phoiSang: 0, tuongPhan: 0,
  cong: { tong: [], r: [], g: [], b: [] }, sacBao: [], hsl: {}, baoHoa: 0, nhietDo: 0, tint: 0, lut: null, khop: null, matNa: null,
};
export const MAT_NA_MAC_DINH: MatNaMau = { hinh: 'elip', cx: 0.5, cy: 0.42, rx: 0.22, ry: 0.34, xoay: 0, mem: 0.35, dao: false };

/** Mẫu lớp dựng sẵn (hai lớp phổ biến nhất + vài lớp cơ bản). */
export const MAU_LOP: Record<string, { ten: string; moTa: string; lop: Partial<LopMau> }> = {
  'sang-mat': { ten: 'Sáng mặt người', moTa: 'Elip mềm quanh mặt, nâng gamma + gain nhẹ, ấm da', lop: { gamma: [0, 0, 0, 0.18], gain: [0, 0, 0, 0.1], nhietDo: 0.08, matNa: { ...MAT_NA_MAC_DINH } } },
  'ha-nen': { ten: 'Hạ nền', moTa: 'Ngoài elip quanh người: tối + bớt bão hoà để người nổi', lop: { gamma: [0, 0, 0, -0.2], gain: [0, 0, 0, -0.12], baoHoa: -0.2, matNa: { ...MAT_NA_MAC_DINH, rx: 0.3, ry: 0.48, cy: 0.45, mem: 0.5, dao: true } } },
  'tuong-phan': { ten: 'Tương phản chữ S', moTa: 'Đường cong S nhẹ', lop: { cong: { tong: [[0, 0], [0.25, 0.2], [0.75, 0.8], [1, 1]], r: [], g: [], b: [] } } },
  'am': { ten: 'Ấm lên', moTa: 'Nhiệt độ + một chút vàng ở vùng sáng', lop: { nhietDo: 0.3, gain: [0.03, 0.01, -0.03, 0] } },
  'teal-cam': { ten: 'Teal–cam', moTa: 'Vùng tối xanh lơ, vùng sáng cam', lop: { lift: [-0.06, 0.02, 0.08, 0], gain: [0.06, 0.01, -0.06, 0], baoHoa: 0.1 } },
  'can-bang': { ten: 'Cân bằng cơ bản', moTa: 'Lớp trống để chỉnh tay', lop: {} },
};

// ── Chuẩn hoá ─────────────────────────────────────────────────────────────────

const so = (v: unknown, md: number, min: number, max: number): number =>
  (typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : md);
const banh = (v: unknown): Banh => {
  if (!Array.isArray(v)) return [0, 0, 0, 0];
  return [0, 1, 2, 3].map((i) => so(v[i], 0, -1, 1)) as Banh;
};
const diem = (v: unknown, xMax = 1, yMax = 1): Diem[] => {
  if (!Array.isArray(v)) return [];
  const ra: Diem[] = [];
  for (const p of v.slice(0, 24)) if (Array.isArray(p) && typeof p[0] === 'number' && typeof p[1] === 'number' && Number.isFinite(p[0]) && Number.isFinite(p[1])) ra.push([Math.min(xMax, Math.max(0, p[0])), Math.min(yMax, Math.max(0, p[1]))]);
  ra.sort((a, b) => a[0] - b[0]);
  return ra.filter((p, i) => i === 0 || p[0] - ra[i - 1][0] > 1e-4);
};
const laDuongCube = (v: unknown): v is string =>
  typeof v === 'string' && v.length > 0 && v.length <= 400 && /\.cube$/i.test(v) && !v.startsWith('/') && !v.split('/').some((x) => x === '..' || x === '' || x === '.');

export function chuanHoaMatNaMau(v: unknown): MatNaMau | null {
  if (typeof v !== 'object' || v === null) return null;
  const o = v as Record<string, unknown>;
  return {
    hinh: o.hinh === 'chu-nhat' ? 'chu-nhat' : 'elip',
    cx: so(o.cx, 0.5, -0.5, 1.5), cy: so(o.cy, 0.5, -0.5, 1.5), rx: so(o.rx, 0.25, 0.01, 1.5), ry: so(o.ry, 0.25, 0.01, 1.5),
    xoay: so(o.xoay, 0, -180, 180), mem: so(o.mem, 0.3, 0, 1), dao: o.dao === true,
  };
}

export function chuanHoaLopMau(v: unknown, i = 0): LopMau | null {
  if (typeof v !== 'object' || v === null) return null;
  const o = v as Record<string, unknown>;
  const c = (typeof o.cong === 'object' && o.cong ? o.cong : {}) as Record<string, unknown>;
  const hsl: LopMau['hsl'] = {};
  if (typeof o.hsl === 'object' && o.hsl) {
    for (const [k, x] of Object.entries(o.hsl as Record<string, unknown>)) {
      if (!(k in DAI_MAU) || typeof x !== 'object' || !x) continue;
      const y = x as Record<string, unknown>;
      const z = { sac: so(y.sac, 0, -180, 180), bao: so(y.bao, 0, -1, 1), sang: so(y.sang, 0, -1, 1) };
      if (z.sac || z.bao || z.sang) hsl[k as DaiMau] = z;
    }
  }
  const l = (typeof o.lut === 'object' && o.lut ? o.lut : null) as Record<string, unknown> | null;
  const k = (typeof o.khop === 'object' && o.khop ? o.khop : null) as Record<string, unknown> | null;
  return {
    id: typeof o.id === 'string' && /^[\w-]{1,40}$/.test(o.id) ? o.id : `lm${i + 1}`,
    ten: typeof o.ten === 'string' && o.ten.trim() ? o.ten.trim().slice(0, 60) : `Lớp ${i + 1}`,
    bat: o.bat !== false,
    manh: so(o.manh, 1, 0, 1),
    lift: banh(o.lift), gamma: banh(o.gamma), gain: banh(o.gain), offset: banh(o.offset),
    phoiSang: so(o.phoiSang, 0, -3, 3), tuongPhan: so(o.tuongPhan, 0, -1, 1),
    cong: { tong: diem(c.tong), r: diem(c.r), g: diem(c.g), b: diem(c.b) },
    sacBao: diem(o.sacBao, 1, 2),
    hsl,
    baoHoa: so(o.baoHoa, 0, -1, 1), nhietDo: so(o.nhietDo, 0, -1, 1), tint: so(o.tint, 0, -1, 1),
    lut: l && laDuongCube(l.tep) ? { tep: l.tep, ten: typeof l.ten === 'string' ? l.ten.slice(0, 80) : '', manh: so(l.manh, 1, 0, 1) } : null,
    khop: k ? { kL: so(k.kL, 1, 0.3, 3), cL: so(k.cL, 0, -80, 80), ka: so(k.ka, 1, 0, 3), ca: so(k.ca, 0, -80, 80), kb: so(k.kb, 1, 0, 3), cb: so(k.cb, 0, -80, 80) } : null,
    matNa: chuanHoaMatNaMau(o.matNa),
  };
}

/** Danh sách lớp (≤ 12), id không trùng; rỗng ⇒ null (bỏ trường). */
export function chuanHoaDsLopMau(v: unknown): LopMau[] | null {
  if (!Array.isArray(v)) return null;
  const ra: LopMau[] = [];
  const da = new Set<string>();
  for (const x of v.slice(0, 12)) {
    const l = chuanHoaLopMau(x, ra.length);
    if (!l) continue;
    let id = l.id;
    for (let k = 2; da.has(id); k += 1) id = `${l.id}-${k}`;
    da.add(id);
    ra.push({ ...l, id });
  }
  return ra.length ? ra : null;
}

const khac0 = (b: Banh) => b.some((x) => Math.abs(x) > 1e-4);
const congCo = (d: Diem[]) => d.length >= 2 && d.some(([a, b]) => Math.abs(a - b) > 1e-4);
const khopCo = (k: KhopLab | null) => !!k && (Math.abs(k.kL - 1) > 1e-4 || Math.abs(k.cL) > 1e-3 || Math.abs(k.ka - 1) > 1e-4 || Math.abs(k.ca) > 1e-3 || Math.abs(k.kb - 1) > 1e-4 || Math.abs(k.cb) > 1e-3);

/** Lớp có làm gì không (tắt / độ mạnh 0 / mọi thông số trung tính ⇒ không). */
export function lopCoTacDung(l: LopMau): boolean {
  if (!l.bat || l.manh < 1e-3) return false;
  return khac0(l.lift) || khac0(l.gamma) || khac0(l.gain) || khac0(l.offset) || Math.abs(l.phoiSang) > 1e-3 || Math.abs(l.tuongPhan) > 1e-3
    || congCo(l.cong.tong) || congCo(l.cong.r) || congCo(l.cong.g) || congCo(l.cong.b) || l.sacBao.some(([, y]) => Math.abs(y - 1) > 1e-3)
    || Object.values(l.hsl).some((h) => h && (h.sac || h.bao || h.sang)) || Math.abs(l.baoHoa) > 1e-3 || Math.abs(l.nhietDo) > 1e-3 || Math.abs(l.tint) > 1e-3
    || (!!l.lut && l.lut.manh > 1e-3) || khopCo(l.khop);
}

/** Chuỗi lớp hiệu lực của một clip: lớp của clip rồi lớp của dự án (chỉ lớp có tác dụng). */
export function chuoiLopMau(clip: LopMau[] | undefined | null, duAn: LopMau[] | undefined | null): LopMau[] {
  return [...(clip ?? []), ...(duAn ?? [])].filter(lopCoTacDung);
}

// ── Toán màu ──────────────────────────────────────────────────────────────────

const Y709 = [0.2126, 0.7152, 0.0722] as const;
const kep = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const den = (x: number) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4);
const di = (x: number) => (x <= 0.0031308 ? 12.92 * x : 1.055 * Math.max(0, x) ** (1 / 2.4) - 0.055);

/** sRGB (0..1) ⇒ Lab D65. */
export function rgbSangLab(r: number, g: number, b: number): [number, number, number] {
  const R = den(r); const G = den(g); const B = den(b);
  const X = (0.4124564 * R + 0.3575761 * G + 0.1804375 * B) / 0.95047;
  const Y = 0.2126729 * R + 0.7151522 * G + 0.072175 * B;
  const Z = (0.0193339 * R + 0.119192 * G + 0.9503041 * B) / 1.08883;
  const f = (t: number) => (t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116);
  const fx = f(X); const fy = f(Y); const fz = f(Z);
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}

export function labSangRgb(L: number, a: number, b: number): [number, number, number] {
  const fy = (L + 16) / 116; const fx = fy + a / 500; const fz = fy - b / 200;
  const g = (t: number) => (t ** 3 > 216 / 24389 ? t ** 3 : (116 * t - 16) / (24389 / 27));
  const X = g(fx) * 0.95047; const Y = g(fy); const Z = g(fz) * 1.08883;
  const R = 3.2404542 * X - 1.5371385 * Y - 0.4985314 * Z;
  const G = -0.969266 * X + 1.8760108 * Y + 0.041556 * Z;
  const B = 0.0556434 * X - 0.2040259 * Y + 1.0572252 * Z;
  return [kep(di(R)), kep(di(G)), kep(di(B))];
}

/** ΔE 2000 (CIEDE2000). */
export function deltaE00(l1: readonly number[], l2: readonly number[]): number {
  const [L1, a1, b1] = l1; const [L2, a2, b2] = l2;
  const C1 = Math.hypot(a1, b1); const C2 = Math.hypot(a2, b2); const Cb = (C1 + C2) / 2;
  const G = 0.5 * (1 - Math.sqrt(Cb ** 7 / (Cb ** 7 + 25 ** 7)));
  const a1p = (1 + G) * a1; const a2p = (1 + G) * a2;
  const C1p = Math.hypot(a1p, b1); const C2p = Math.hypot(a2p, b2);
  const h = (x: number, y: number) => { if (x === 0 && y === 0) return 0; const t = (Math.atan2(y, x) * 180) / Math.PI; return t < 0 ? t + 360 : t; };
  const h1p = h(a1p, b1); const h2p = h(a2p, b2);
  const dLp = L2 - L1; const dCp = C2p - C1p;
  let dhp = 0;
  if (C1p * C2p !== 0) { dhp = h2p - h1p; if (dhp > 180) dhp -= 360; else if (dhp < -180) dhp += 360; }
  const dHp = 2 * Math.sqrt(C1p * C2p) * Math.sin((dhp * Math.PI) / 360);
  const Lbp = (L1 + L2) / 2; const Cbp = (C1p + C2p) / 2;
  let hbp = h1p + h2p;
  if (C1p * C2p !== 0) { if (Math.abs(h1p - h2p) > 180) hbp += h1p + h2p < 360 ? 360 : -360; hbp /= 2; }
  const rad = (d: number) => (d * Math.PI) / 180;
  const T = 1 - 0.17 * Math.cos(rad(hbp - 30)) + 0.24 * Math.cos(rad(2 * hbp)) + 0.32 * Math.cos(rad(3 * hbp + 6)) - 0.2 * Math.cos(rad(4 * hbp - 63));
  const dth = 30 * Math.exp(-(((hbp - 275) / 25) ** 2));
  const Rc = 2 * Math.sqrt(Cbp ** 7 / (Cbp ** 7 + 25 ** 7));
  const Sl = 1 + (0.015 * (Lbp - 50) ** 2) / Math.sqrt(20 + (Lbp - 50) ** 2);
  const Sc = 1 + 0.045 * Cbp; const Sh = 1 + 0.015 * Cbp * T;
  const Rt = -Math.sin(rad(2 * dth)) * Rc;
  return Math.sqrt((dLp / Sl) ** 2 + (dCp / Sc) ** 2 + (dHp / Sh) ** 2 + Rt * (dCp / Sc) * (dHp / Sh));
}

/** Nội suy đơn điệu (Fritsch–Carlson) qua các điểm ⇒ bảng N mục cho [0, 1]. */
export function bangCong(d: Diem[], N = 1024): Float32Array {
  const t = new Float32Array(N);
  if (d.length < 2) { for (let i = 0; i < N; i += 1) t[i] = i / (N - 1); return t; }
  const n = d.length;
  const dx = d.slice(1).map((p, i) => p[0] - d[i][0]);
  const m = d.slice(1).map((p, i) => (p[1] - d[i][1]) / dx[i]);
  const tg: number[] = [m[0], ...m.slice(1).map((x, i) => (x * m[i] <= 0 ? 0 : (3 * (dx[i] + dx[i + 1])) / ((2 * dx[i + 1] + dx[i]) / m[i] + (dx[i + 1] + 2 * dx[i]) / x))), m[n - 2]];
  for (let i = 0; i < N; i += 1) {
    const x = i / (N - 1);
    let y: number;
    if (x <= d[0][0]) y = d[0][1];
    else if (x >= d[n - 1][0]) y = d[n - 1][1];
    else {
      let k = 0;
      while (k < n - 2 && x > d[k + 1][0]) k += 1;
      const h = dx[k]; const s = (x - d[k][0]) / h;
      const h00 = 2 * s ** 3 - 3 * s ** 2 + 1; const h10 = s ** 3 - 2 * s ** 2 + s; const h01 = -2 * s ** 3 + 3 * s ** 2; const h11 = s ** 3 - s ** 2;
      y = h00 * d[k][1] + h10 * h * tg[k] + h01 * d[k + 1][1] + h11 * h * tg[k + 1];
    }
    t[i] = kep(y);
  }
  return t;
}

const traBang = (t: Float32Array, x: number) => {
  const N = t.length - 1; const u = kep(x) * N; const i = Math.min(N - 1, Math.floor(u)); const f = u - i;
  return t[i] + (t[i + 1] - t[i]) * f;
};

/** Hue vs Sat tuần hoàn: hệ số tại sắc h (0..1). */
function heSoSac(d: Diem[], h: number): number {
  if (!d.length) return 1;
  if (d.length === 1) return d[0][1];
  const n = d.length;
  for (let i = 0; i < n; i += 1) {
    const a = d[i]; const b = i === n - 1 ? [d[0][0] + 1, d[0][1]] : d[(i + 1)];
    const hh = h < a[0] ? h + 1 : h;
    if (hh >= a[0] && hh <= b[0]) { const s = (hh - a[0]) / Math.max(1e-6, b[0] - a[0]); const w = s * s * (3 - 2 * s); return a[1] + (b[1] - a[1]) * w; }
  }
  const a = d[n - 1]; const b = [d[0][0] + 1, d[0][1]];
  const s = (h + 1 - a[0]) / Math.max(1e-6, b[0] - a[0]); const w = s * s * (3 - 2 * s);
  return a[1] + (b[1] - a[1]) * w;
}

function rgbSangHsv(r: number, g: number, b: number): [number, number, number] {
  const mx = Math.max(r, g, b); const mn = Math.min(r, g, b); const d = mx - mn;
  let h = 0;
  if (d > 1e-9) { if (mx === r) h = ((g - b) / d) % 6; else if (mx === g) h = (b - r) / d + 2; else h = (r - g) / d + 4; h /= 6; if (h < 0) h += 1; }
  return [h, mx > 1e-9 ? d / mx : 0, mx];
}
function hsvSangRgb(h: number, s: number, v: number): [number, number, number] {
  const hh = ((h % 1) + 1) % 1 * 6; const i = Math.floor(hh); const f = hh - i;
  const p = v * (1 - s); const q = v * (1 - s * f); const t = v * (1 - s * (1 - f));
  return ([[v, t, p], [q, v, p], [p, v, t], [p, q, v], [t, p, v], [v, p, q]][i % 6]) as [number, number, number];
}

const TAM_DAI: Record<DaiMau, number> = { do: 0, vang: 1 / 6, 'xanh-la': 2 / 6, lam: 3 / 6, 'xanh-duong': 4 / 6, tim: 5 / 6 };

/** Lớp đã chuẩn bị sẵn bảng (đường cong) để nướng nhanh. */
interface LopSan {
  l: LopMau;
  tong: Float32Array | null; r: Float32Array | null; g: Float32Array | null; b: Float32Array | null;
  cube: { n: number; du: Float32Array } | null;
}

/** LUT kho đã đọc: n + dữ liệu RGB(A) theo R chạy nhanh nhất (giống docCube). */
export type CubeDoc = { n: number; du: Float32Array; buoc?: 3 | 4 };

/** Đọc tệp .cube ⇒ RGB phẳng (R chạy nhanh nhất). */
export function docCubeRgb(s: string): CubeDoc {
  const m = /LUT_3D_SIZE\s+(\d+)/.exec(s);
  const n = m ? Number(m[1]) : 0;
  if (!(n >= 2 && n <= 129)) throw new Error('Tệp .cube không hợp lệ.');
  const du = new Float32Array(n * n * n * 3);
  let k = 0;
  for (const dong of s.split('\n')) {
    const x = dong.trim();
    if (!x || !/^[-\d.]/.test(x)) continue;
    const ph = x.split(/\s+/);
    if (ph.length < 3) continue;
    du[k * 3] = Number(ph[0]); du[k * 3 + 1] = Number(ph[1]); du[k * 3 + 2] = Number(ph[2]);
    k += 1;
    if (k >= n * n * n) break;
  }
  if (k < n * n * n) throw new Error('Tệp .cube thiếu dòng.');
  return { n, du, buoc: 3 };
}

/** Lấy mẫu LUT (ba chiều song tuyến). */
export function mauCube(c: CubeDoc, r: number, g: number, b: number): [number, number, number] {
  const n = c.n; const st = c.buoc ?? 3; const N = n - 1;
  const fr = kep(r) * N; const fg = kep(g) * N; const fb = kep(b) * N;
  const r0 = Math.min(N - 1, Math.floor(fr)); const g0 = Math.min(N - 1, Math.floor(fg)); const b0 = Math.min(N - 1, Math.floor(fb));
  const dr = fr - r0; const dg = fg - g0; const db = fb - b0;
  const ra: [number, number, number] = [0, 0, 0];
  for (let k = 0; k < 3; k += 1) {
    const v = (i: number, j: number, l: number) => c.du[((l * n + j) * n + i) * st + k];
    const c00 = v(r0, g0, b0) * (1 - dr) + v(r0 + 1, g0, b0) * dr;
    const c10 = v(r0, g0 + 1, b0) * (1 - dr) + v(r0 + 1, g0 + 1, b0) * dr;
    const c01 = v(r0, g0, b0 + 1) * (1 - dr) + v(r0 + 1, g0, b0 + 1) * dr;
    const c11 = v(r0, g0 + 1, b0 + 1) * (1 - dr) + v(r0 + 1, g0 + 1, b0 + 1) * dr;
    ra[k] = (c00 * (1 - dg) + c10 * dg) * (1 - db) + (c01 * (1 - dg) + c11 * dg) * db;
  }
  return ra;
}

function chuanBi(l: LopMau, cubes?: Map<string, CubeDoc>): LopSan {
  const t = (d: Diem[]) => (congCo(d) ? bangCong(d) : null);
  return { l, tong: t(l.cong.tong), r: t(l.cong.r), g: t(l.cong.g), b: t(l.cong.b), cube: l.lut && l.lut.manh > 1e-3 ? cubes?.get(l.lut.tep) ?? null : null };
}

/** Một lớp trên một màu (sRGB 0..1), CHƯA trộn độ mạnh. */
function apLopSan(L: LopSan, c0: [number, number, number]): [number, number, number] {
  const l = L.l;
  let [r, g, b] = c0;
  if (l.khop && khopCo(l.khop)) {
    const [LL, aa, bb] = rgbSangLab(r, g, b);
    const k = l.khop;
    [r, g, b] = labSangRgb(LL * k.kL + k.cL, aa * k.ka + k.ca, bb * k.kb + k.cb);
  }
  if (khac0(l.lift) || khac0(l.gamma) || khac0(l.gain) || khac0(l.offset)) {
    const ch = [r, g, b].map((x, i) => {
      const lift = (l.lift[i] + l.lift[3]) * 0.25;
      const gain = 1 + (l.gain[i] + l.gain[3]) * 0.5;
      const gm = 2 ** (-(l.gamma[i] + l.gamma[3]) * 0.8);
      const off = (l.offset[i] + l.offset[3]) * 0.1;
      let v = (x + lift * (1 - x)) * gain;
      v = v > 0 ? v ** gm : v;
      return v + off;
    });
    [r, g, b] = [ch[0], ch[1], ch[2]];
  }
  if (Math.abs(l.phoiSang) > 1e-3) { const k = 2 ** l.phoiSang; r = di(den(kep(r)) * k); g = di(den(kep(g)) * k); b = di(den(kep(b)) * k); }
  if (Math.abs(l.tuongPhan) > 1e-3) { const k = 1 + l.tuongPhan * 0.6; const p = 0.435; r = p + (r - p) * k; g = p + (g - p) * k; b = p + (b - p) * k; }
  r = kep(r); g = kep(g); b = kep(b);
  if (L.tong) { r = traBang(L.tong, r); g = traBang(L.tong, g); b = traBang(L.tong, b); }
  if (L.r) r = traBang(L.r, r);
  if (L.g) g = traBang(L.g, g);
  if (L.b) b = traBang(L.b, b);
  const coHsl = Object.values(l.hsl).some((h) => h && (h.sac || h.bao || h.sang));
  if (l.sacBao.length || coHsl) {
    let [h, s, v] = rgbSangHsv(r, g, b);
    if (l.sacBao.length) s = kep(s * heSoSac(l.sacBao, h));
    if (coHsl) {
      const bv = Math.min(1, s / 0.15); // xám không bị đụng
      const bao = bv * bv * (3 - 2 * bv);
      let dh = 0; let ks = 1; let dl = 0;
      for (const [k, x] of Object.entries(l.hsl) as Array<[DaiMau, { sac: number; bao: number; sang: number }]>) {
        if (!x) continue;
        let d = Math.abs(h - TAM_DAI[k]); if (d > 0.5) d = 1 - d;
        const u = Math.max(0, 1 - d * 6); // rộng 60° mỗi bên
        const w = u * u * (3 - 2 * u) * bao;
        if (w <= 0) continue;
        dh += (w * x.sac) / 360; ks *= 1 + w * x.bao; dl += w * x.sang;
      }
      h += dh; s = kep(s * ks);
      v = dl > 0 ? v + (1 - v) * dl * 0.5 : v * (1 + dl * 0.5);
    }
    [r, g, b] = hsvSangRgb(h, s, kep(v));
  }
  if (Math.abs(l.nhietDo) > 1e-3 || Math.abs(l.tint) > 1e-3) {
    const y0 = Y709[0] * r + Y709[1] * g + Y709[2] * b;
    r *= 1 + 0.14 * l.nhietDo; b *= 1 - 0.14 * l.nhietDo; g *= 1 - 0.1 * l.tint;
    const y1 = Y709[0] * r + Y709[1] * g + Y709[2] * b;
    if (y1 > 1e-6) { const k = y0 / y1; r *= k; g *= k; b *= k; }
  }
  if (Math.abs(l.baoHoa) > 1e-3) {
    const y = Y709[0] * r + Y709[1] * g + Y709[2] * b; const k = 1 + l.baoHoa;
    r = y + (r - y) * k; g = y + (g - y) * k; b = y + (b - y) * k;
  }
  r = kep(r); g = kep(g); b = kep(b);
  if (L.cube && l.lut) {
    const [lr, lg, lb] = mauCube(L.cube, r, g, b); const m = l.lut.manh;
    r = r + (kep(lr) - r) * m; g = g + (kep(lg) - g) * m; b = b + (kep(lb) - b) * m;
  }
  return [r, g, b];
}

/** Áp một chuỗi lớp (bỏ qua mặt nạ — dùng cho từng nhóm) lên một màu: mỗi lớp trộn theo độ mạnh. */
export function apChuoiMau(lops: LopMau[], c: [number, number, number], cubes?: Map<string, CubeDoc>): [number, number, number] {
  let x = c;
  for (const l of lops) {
    const y = apLopSan(chuanBi(l, cubes), x);
    x = [x[0] + (y[0] - x[0]) * l.manh, x[1] + (y[1] - x[1]) * l.manh, x[2] + (y[2] - x[2]) * l.manh];
  }
  return x;
}

export const CO_LUT = 33;

/** Nướng chuỗi lớp (không xét mặt nạ) thành LUT 3D n³ RGB phẳng, R chạy nhanh nhất (thứ tự .cube). */
export function baLutMau(lops: LopMau[], cubes?: Map<string, CubeDoc>, n = CO_LUT): Float32Array {
  const san = lops.map((l) => chuanBi(l, cubes));
  const du = new Float32Array(n * n * n * 3);
  let k = 0;
  for (let bi = 0; bi < n; bi += 1) for (let gi = 0; gi < n; gi += 1) for (let ri = 0; ri < n; ri += 1) {
    let x: [number, number, number] = [ri / (n - 1), gi / (n - 1), bi / (n - 1)];
    for (const L of san) {
      const y = apLopSan(L, x); const m = L.l.manh;
      x = [x[0] + (y[0] - x[0]) * m, x[1] + (y[1] - x[1]) * m, x[2] + (y[2] - x[2]) * m];
    }
    du[k] = x[0]; du[k + 1] = x[1]; du[k + 2] = x[2];
    k += 3;
  }
  return du;
}

/**
 * Văn bản .cube (6 chữ số thập phân — đủ hơn 16-bit). `bu`: cộng thêm vào mọi giá trị — lut3d của ffmpeg ghi ra 8-bit bằng
 * phép CẮT (float ⇒ int), GPU thì làm tròn ⇒ tệp cho ffmpeg cộng 0,5/255 (`BU_FFMPEG`) để hai phía cùng làm tròn
 * (đo: lệch TB 0,47/255 ⇒ ~0,0x, xem mauLop.test.ts).
 */
export const BU_FFMPEG = 0.5 / 255;
export function cubeText(du: Float32Array, n = CO_LUT, tieuDe = 'CT Studio J6', bu = 0): string {
  const dong: string[] = [`TITLE "${tieuDe}"`, `LUT_3D_SIZE ${n}`, 'DOMAIN_MIN 0 0 0', 'DOMAIN_MAX 1 1 1'];
  const f = (x: number) => Math.min(1, Math.max(0, x + bu)).toFixed(6);
  for (let i = 0; i < n * n * n; i += 1) dong.push(`${f(du[i * 3])} ${f(du[i * 3 + 1])} ${f(du[i * 3 + 2])}`);
  return `${dong.join('\n')}\n`;
}

/** Khâu nướng: các lớp liền nhau không mặt nạ gộp một khâu; mỗi lớp có mặt nạ là một khâu riêng. */
export interface KhauMau { lops: LopMau[]; matNa: MatNaMau | null }
export function keHoachMau(lops: LopMau[]): KhauMau[] {
  const ra: KhauMau[] = [];
  for (const l of lops.filter(lopCoTacDung)) {
    const cuoi = ra[ra.length - 1];
    if (!l.matNa && cuoi && !cuoi.matNa) cuoi.lops.push(l);
    else ra.push({ lops: [l], matNa: l.matNa });
  }
  return ra;
}

/** Khoá nội dung của một khâu (đặt tên tệp .cube / bộ đệm texture). */
export function khoaKhau(lops: LopMau[]): string {
  const s = JSON.stringify(lops.map(({ id: _i, ten: _t, matNa: _m, bat: _b, ...x }) => x));
  let h1 = 0x811c9dc5; let h2 = 0x01000193;
  for (let i = 0; i < s.length; i += 1) { h1 = Math.imul(h1 ^ s.charCodeAt(i), 16777619); h2 = Math.imul(h2 + s.charCodeAt(i), 2246822519); }
  return `${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`;
}

/** Các tệp LUT kho mà chuỗi lớp cần. */
export const lutCanNap = (lops: LopMau[]): string[] => [...new Set(lops.flatMap((l) => (l.lut && l.lut.manh > 1e-3 ? [l.lut.tep] : [])))];

// ── Mặt nạ ────────────────────────────────────────────────────────────────────

/** Tham số mặt nạ đã đổi sang px (dùng chung JS / geq / GLSL). */
export function thamSoMatNa(m: MatNaMau, W: number, H: number) {
  const a = (m.xoay * Math.PI) / 180;
  const mem = Math.max(0.002, m.mem);
  return { cx: m.cx * W, cy: m.cy * H, rx: Math.max(1, m.rx * W), ry: Math.max(1, m.ry * H), cos: Math.cos(a), sin: Math.sin(a), e0: Math.max(0, 1 - mem), e1: 1 + mem, elip: m.hinh === 'elip', dao: m.dao };
}

/** Độ phủ mặt nạ (0..1) tại điểm ảnh (x, y) (chỉ số, hàng 0 = TRÊN). */
export function giaTriMatNa(m: MatNaMau, x: number, y: number, W: number, H: number): number {
  const p = thamSoMatNa(m, W, H);
  const dx = x + 0.5 - p.cx; const dy = y + 0.5 - p.cy;
  const u = (dx * p.cos + dy * p.sin) / p.rx; const v = (dy * p.cos - dx * p.sin) / p.ry;
  const d = p.elip ? Math.hypot(u, v) : Math.max(Math.abs(u), Math.abs(v));
  const t = kep((d - p.e0) / (p.e1 - p.e0));
  const k = 1 - t * t * (3 - 2 * t);
  return p.dao ? 1 - k : k;
}

const s6 = (n: number) => String(Math.round(n * 1e6) / 1e6);

/** Biểu thức geq (ffmpeg) cùng công thức `giaTriMatNa`, ra 0..255. */
export function geqMatNa(m: MatNaMau, W: number, H: number): string {
  const p = thamSoMatNa(m, W, H);
  const dx = `(X+0.5-${s6(p.cx)})`; const dy = `(Y+0.5-${s6(p.cy)})`;
  const d = p.elip ? 'hypot(ld(0),ld(1))' : 'max(abs(ld(0)),abs(ld(1)))';
  const k = '(1-ld(3)*ld(3)*(3-2*ld(3)))';
  return `st(0,(${dx}*${s6(p.cos)}+${dy}*${s6(p.sin)})/${s6(p.rx)});st(1,(${dy}*${s6(p.cos)}-${dx}*${s6(p.sin)})/${s6(p.ry)});`
    + `st(2,${d});st(3,clip((ld(2)-${s6(p.e0)})/${s6(p.e1 - p.e0)},0,1));floor(255*${p.dao ? `(1-${k})` : k}+0.5)`;
}

// ── Chuỗi lọc ffmpeg ──────────────────────────────────────────────────────────

const thoat = (p: string) => p.replace(/\\/g, '/').replace(/:/g, '\\\\:').replace(/'/g, "\\\\'");

/**
 * Khâu màu (tệp .cube tuyệt đối + mặt nạ) lên luồng W×H (nhãn `vao` ⇒ `ra`, yuv420p). LUT chạy trên RGBA gói (nhanh hơn
 * gbrp ~3×, đo K1); khâu có mặt nạ: mặt nạ xám dựng MỘT khung bằng geq, đổi gbrp bằng mergeplanes (chép mặt phẳng nguyên
 * vẹn) rồi mới lặp ⇒ maskedmerge(gốc, đã chỉnh, mặt nạ).
 *
 * maskedmerge (ffmpeg 6.0) KHÔNG có `shortest` và chạy tới hết luồng DÀI nhất: mặt nạ lặp vô hạn = treo. Biết `dai` (giây
 * của luồng vào) ⇒ lặp đủ ceil(dai·fps)+2 khung rồi `trim=duration=dai` cắt phần thừa (khung thừa mang pts sau `dai`).
 * Không biết ⇒ lặp vô hạn + `blend shortest=1` để cắt theo luồng gốc — đúng nhưng chậm ~3× (đo 1080p: 15,3 s vs 5,8 s).
 */
export function locMauLop(khau: Array<{ cube: string; matNa: MatNaMau | null }>, W: number, H: number, fps: number, vao: string, ra: string, the = '', dai?: number): string[] {
  if (!khau.length) return [`${vao}null${ra}`];
  const n = (x: string) => `[ml${the}${x}]`;
  const lut = (c: string) => `lut3d=file='${thoat(c)}':interp=tetrahedral`; // tứ diện: nhanh hơn trilinear ~30 % (đo 1080p), lệch ≤ 2/255 ở rất ít điểm
  const loc: string[] = [];
  const biet = typeof dai === 'number' && dai > 0;
  const soLap = biet ? Math.ceil(dai * fps) + 1 : -1; // loop=k ⇒ k+1 khung
  let cur = vao;
  let dau = `${sangRgb('rgba')},`;
  khau.forEach((k, i) => {
    const o = n(`o${i}`);
    if (!k.matNa) { loc.push(`${cur}${dau}${lut(k.cube)}${o}`); dau = ''; cur = o; return; }
    const matNa = `color=c=black:s=${W}x${H}:r=${fps},format=gray,geq=lum='${geqMatNa(k.matNa, W, H)}',trim=end_frame=1,`
      + `mergeplanes=map0s=0:map0p=0:map1s=0:map1p=0:map2s=0:map2p=0:format=gbrp,loop=loop=${soLap}:size=1:start=0,setsar=1`;
    loc.push(`${cur}${dau}split=2${n(`a${i}`)}${n(`b${i}`)}`,
      `${n(`b${i}`)}${lut(k.cube)},format=gbrp,setsar=1${n(`c${i}`)}`);
    if (biet) {
      loc.push(`${n(`a${i}`)}format=gbrp,setsar=1${n(`d${i}`)}`, `${matNa}${n(`m${i}`)}`,
        `${n(`d${i}`)}${n(`c${i}`)}${n(`m${i}`)}maskedmerge,trim=duration=${Math.round(dai * 1e6) / 1e6},format=rgba${o}`);
    } else {
      loc.push(`${n(`a${i}`)}format=gbrp,setsar=1,split=2${n(`d${i}`)}${n(`e${i}`)}`, `${matNa}${n(`f${i}`)}`,
        `${n(`f${i}`)}${n(`e${i}`)}blend=all_mode=normal:all_opacity=1:shortest=1,format=gbrp${n(`m${i}`)}`,
        `${n(`d${i}`)}${n(`c${i}`)}${n(`m${i}`)}maskedmerge,format=rgba${o}`);
    }
    dau = '';
    cur = o;
  });
  loc.push(`${cur}${sangYuv()}${ra}`);
  return loc;
}

// ── Thống kê / khớp màu / kính đo ─────────────────────────────────────────────

export interface ThongKeLab { tb: [number, number, number]; lech: [number, number, number]; phanVi: number[]; so: number }

/** Thống kê Lab của ảnh RGBA (bỏ điểm cháy/đen kịt để khỏi lệch). `buoc` = lấy mẫu thưa. */
export function thongKeLab(rgba: Uint8ClampedArray | Uint8Array, w: number, h: number, buoc = 2): ThongKeLab {
  const s = [0, 0, 0]; const s2 = [0, 0, 0]; let n = 0;
  const Ls: number[] = [];
  for (let y = 0; y < h; y += buoc) for (let x = 0; x < w; x += buoc) {
    const i = (y * w + x) * 4;
    const r = rgba[i] / 255; const g = rgba[i + 1] / 255; const b = rgba[i + 2] / 255;
    const mx = Math.max(r, g, b); const mn = Math.min(r, g, b);
    if (mx > 0.985 || mn < 0.015 && mx < 0.03) continue;
    const lab = rgbSangLab(r, g, b);
    for (let k = 0; k < 3; k += 1) { s[k] += lab[k]; s2[k] += lab[k] * lab[k]; }
    Ls.push(lab[0]);
    n += 1;
  }
  if (!n) return { tb: [50, 0, 0], lech: [1, 1, 1], phanVi: [5, 25, 50, 75, 95].map(() => 50), so: 0 };
  const tb = s.map((x) => x / n) as [number, number, number];
  const lech = s2.map((x, k) => Math.sqrt(Math.max(1e-6, x / n - tb[k] ** 2))) as [number, number, number];
  Ls.sort((a, b) => a - b);
  const phanVi = [0.05, 0.25, 0.5, 0.75, 0.95].map((q) => Ls[Math.min(Ls.length - 1, Math.floor(q * Ls.length))]);
  return { tb, lech, phanVi, so: n };
}

/** Gộp thống kê nhiều khung (trung bình có trọng số số điểm). */
export function gopThongKe(ds: ThongKeLab[]): ThongKeLab {
  const n = ds.reduce((a, x) => a + x.so, 0) || 1;
  const tb = [0, 1, 2].map((k) => ds.reduce((a, x) => a + x.tb[k] * x.so, 0) / n) as [number, number, number];
  const lech = [0, 1, 2].map((k) => Math.sqrt(ds.reduce((a, x) => a + (x.lech[k] ** 2 + (x.tb[k] - tb[k]) ** 2) * x.so, 0) / n)) as [number, number, number];
  const phanVi = [0, 1, 2, 3, 4].map((k) => ds.reduce((a, x) => a + x.phanVi[k] * x.so, 0) / n);
  return { tb, lech, phanVi, so: n };
}

/**
 * Khớp màu: lớp chỉnh để thống kê `nguon` giống `thamChieu`.
 *  - 'thong-ke': Reinhard trong Lab (trung bình + độ lệch từng kênh), hệ số kẹp (L 0,6–1,6; a/b 0,5–2) ⇒ không bể màu.
 *  - 'histogram': kênh L khớp theo phân vị (5/25/50/75/95 %) thành đường cong master có giới hạn độ dốc (0,4–2,5),
 *    a/b vẫn theo thống kê.
 * `manh` 0..1 (mặc định 1).
 */
export function tinhKhopMau(thamChieu: ThongKeLab, nguon: ThongKeLab, cach: 'thong-ke' | 'histogram' = 'thong-ke'): Partial<LopMau> {
  const k = (a: number, b: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, a / Math.max(1e-3, b)));
  const kL = k(thamChieu.lech[0], nguon.lech[0], 0.6, 1.6);
  const ka = k(thamChieu.lech[1], nguon.lech[1], 0.5, 2);
  const kb = k(thamChieu.lech[2], nguon.lech[2], 0.5, 2);
  const r2 = (x: number) => Math.round(x * 1000) / 1000;
  const khop: KhopLab = {
    kL: r2(kL), cL: r2(thamChieu.tb[0] - nguon.tb[0] * kL),
    ka: r2(ka), ca: r2(thamChieu.tb[1] - nguon.tb[1] * ka),
    kb: r2(kb), cb: r2(thamChieu.tb[2] - nguon.tb[2] * kb),
  };
  if (cach === 'thong-ke') return { ten: 'Khớp màu', khop };
  // L* ⇒ giá trị mã hoá (xấp xỉ qua màu xám): đường cong master trên RGB.
  const v = (L: number) => labSangRgb(L, 0, 0)[0];
  const pts: Diem[] = [[0, 0]];
  let truoc: Diem = [0, 0];
  nguon.phanVi.forEach((Ls, i) => {
    const x = v(Ls); let y = v(thamChieu.phanVi[i]);
    if (x - truoc[0] < 0.02) return;
    const doc = (y - truoc[1]) / (x - truoc[0]);
    if (doc > 2.5) y = truoc[1] + 2.5 * (x - truoc[0]);
    if (doc < 0.4) y = truoc[1] + 0.4 * (x - truoc[0]);
    truoc = [r2(x), r2(Math.min(1, y))];
    pts.push(truoc);
  });
  if (1 - truoc[0] > 0.02) {
    const dx = 1 - truoc[0];
    pts.push([1, r2(Math.min(1, Math.max(truoc[1] + 0.4 * dx, Math.min(1, truoc[1] + 2.5 * dx))))]);
  }
  return { ten: 'Khớp màu', khop: { ...khop, kL: 1, cL: 0 }, cong: { tong: pts, r: [], g: [], b: [] } };
}

/**
 * Vòng chỉnh thứ hai: sau khi áp lớp khớp, đo lại (`sau`) — phần lệch còn lại (do kẹp gam màu sRGB, đường cong…) cộng
 * thẳng vào hệ số dịch cL/ca/cb (kẹp ±12 mỗi lần).
 */
export function tinhChinhKhop(k: KhopLab, thamChieu: ThongKeLab, sau: ThongKeLab): KhopLab {
  const d = (i: number) => Math.max(-12, Math.min(12, thamChieu.tb[i] - sau.tb[i]));
  const r2 = (x: number) => Math.round(x * 1000) / 1000;
  return { ...k, cL: r2(k.cL + d(0)), ca: r2(k.ca + d(1)), cb: r2(k.cb + d(2)) };
}

/** ΔE00 giữa màu trung bình của hai thống kê. */
export const deltaETrungBinh = (a: ThongKeLab, b: ThongKeLab): number => Math.round(deltaE00(a.tb, b.tb) * 100) / 100;

/** Tóm tắt kính đo trên ảnh RGBA: luma (Y' 709, %), bão hoà, lệch tông da so với đường da của vectorscope (≈ 123°). */
export function tomTatKinh(rgba: Uint8ClampedArray | Uint8Array, w: number, h: number) {
  const ys: number[] = []; let sat = 0; let n = 0; let chay = 0; let den0 = 0;
  let daX = 0; let daY = 0; let daN = 0;
  const hist = { r: new Array<number>(16).fill(0), g: new Array<number>(16).fill(0), b: new Array<number>(16).fill(0) };
  for (let i = 0; i < w * h * 4; i += 4) {
    const r = rgba[i] / 255; const g = rgba[i + 1] / 255; const b = rgba[i + 2] / 255;
    const y = Y709[0] * r + Y709[1] * g + Y709[2] * b;
    ys.push(y);
    const cb = (b - y) / 1.8556; const cr = (r - y) / 1.5748;
    const c = Math.hypot(cb, cr);
    sat += c; n += 1;
    if (r > 0.99 || g > 0.99 || b > 0.99) chay += 1;
    if (y < 0.01) den0 += 1;
    hist.r[Math.min(15, Math.floor(r * 16))] += 1; hist.g[Math.min(15, Math.floor(g * 16))] += 1; hist.b[Math.min(15, Math.floor(b * 16))] += 1;
    // Điểm "giống da": sắc 0–50° (HSV), bão hoà vừa, không quá tối/sáng.
    const [hh, ss, vv] = rgbSangHsv(r, g, b);
    if (hh < 50 / 360 && ss > 0.12 && ss < 0.7 && vv > 0.2 && vv < 0.97) { daX += cb; daY += cr; daN += 1; }
  }
  ys.sort((a, b) => a - b);
  const q = (x: number) => Math.round((ys[Math.min(ys.length - 1, Math.floor(x * ys.length))] ?? 0) * 1000) / 10;
  // Góc vectorscope: trục ngang Cb, dọc Cr; đường da ≈ 123° (đo từ +Cb ngược chiều kim đồng hồ).
  const goc = daN ? ((Math.atan2(daY, daX) * 180) / Math.PI + 360) % 360 : null;
  return {
    lumaMin: q(0.005), lumaMax: q(0.995), lumaTB: Math.round((ys.reduce((a, x) => a + x, 0) / Math.max(1, ys.length)) * 1000) / 10,
    lumaP5: q(0.05), lumaP95: q(0.95),
    baoHoaTB: Math.round((sat / Math.max(1, n)) * 1000) / 10,
    chay: Math.round((chay / Math.max(1, n)) * 1000) / 10, denKit: Math.round((den0 / Math.max(1, n)) * 1000) / 10,
    tongDa: daN / Math.max(1, n) > 0.01 && goc !== null ? { tiLe: Math.round((daN / n) * 1000) / 10, goc: Math.round(goc * 10) / 10, lech: Math.round((goc - 123) * 10) / 10 } : null,
    histogram: hist,
  };
}

// ── Lệnh lopMau (lớp lệnh, một bước ⌘Z) ───────────────────────────────────────

export interface LenhLopMau {
  loai: 'lopMau';
  hanhDong: 'them' | 'sua' | 'xoa' | 'thuTu' | 'xoaHet';
  /** id clip ⇒ lớp của clip; thiếu ⇒ lớp của dự án. */
  clip?: string;
  /** id lớp (sua / xoa / thuTu). */
  id?: string;
  /** them: mẫu dựng sẵn (MAU_LOP) và/hoặc thông số lớp. */
  mau?: string;
  lop?: Partial<LopMau>;
  /** sua: thay đổi (gộp nông; matNa / cong / hsl / lut / khop gộp một tầng; null = bỏ). */
  thayDoi?: Partial<LopMau> & Record<string, unknown>;
  /** them / thuTu: vị trí (0 = đầu chuỗi); thiếu ⇒ cuối. */
  viTri?: number;
}

const GOP_TANG = ['cong', 'hsl', 'matNa', 'lut', 'khop'] as const;

/** Áp một lệnh lopMau lên danh sách lớp (thuần). */
export function apLenhLopMauDs(ds0: LopMau[] | undefined, l: LenhLopMau): { ds: LopMau[]; id?: string; loi?: string } {
  const ds = [...(ds0 ?? [])];
  const viTri = (v: unknown, n: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(n, Math.round(v))) : n);
  if (l.hanhDong === 'xoaHet') return { ds: [] };
  if (l.hanhDong === 'them') {
    if (ds.length >= 12) return { ds, loi: 'Tối đa 12 lớp chỉnh màu.' };
    const m = l.mau ? MAU_LOP[l.mau] : null;
    if (l.mau && !m) return { ds, loi: `Không có mẫu lớp "${l.mau}" — có: ${Object.keys(MAU_LOP).join(', ')}.` };
    let id = typeof l.lop?.id === 'string' && /^[\w-]{1,40}$/.test(l.lop.id) ? l.lop.id : '';
    for (let k = 1; !id || ds.some((x) => x.id === id); k += 1) id = `lm${ds.length + k}`;
    const lop = chuanHoaLopMau({ ...LOP_MAU_TRONG, ten: m?.ten ?? `Lớp ${ds.length + 1}`, ...(m?.lop ?? {}), ...(l.lop ?? {}), id }, ds.length);
    if (!lop) return { ds, loi: 'Lớp không hợp lệ.' };
    ds.splice(viTri(l.viTri, ds.length), 0, lop);
    return { ds, id };
  }
  const i = ds.findIndex((x) => x.id === l.id);
  if (i < 0) return { ds, loi: `Không có lớp "${l.id ?? ''}" — có: ${ds.map((x) => `${x.id} (${x.ten})`).join(', ') || 'chưa có lớp nào'}.` };
  if (l.hanhDong === 'xoa') { ds.splice(i, 1); return { ds }; }
  if (l.hanhDong === 'thuTu') { const [x] = ds.splice(i, 1); ds.splice(viTri(l.viTri, ds.length), 0, x); return { ds, id: x.id }; }
  const td = { ...(l.thayDoi ?? {}) } as Record<string, unknown>;
  const cu = ds[i] as unknown as Record<string, unknown>;
  for (const k of GOP_TANG) {
    if (td[k] && typeof td[k] === 'object' && !Array.isArray(td[k]) && cu[k] && typeof cu[k] === 'object') td[k] = { ...(cu[k] as object), ...(td[k] as object) };
  }
  const moi = chuanHoaLopMau({ ...cu, ...td, id: ds[i].id }, i);
  if (!moi) return { ds, loi: 'Lớp không hợp lệ.' };
  ds[i] = moi;
  return { ds, id: moi.id };
}
