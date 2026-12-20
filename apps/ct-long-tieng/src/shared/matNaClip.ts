/**
 * J3 — MẶT NẠ trên CLIP VIDEO và VIDEO PHỦ (power window kiểu DaVinci / mask kiểu Premiere) + roto AI (SAM 2).
 *
 * Mô hình: clip / video phủ mang danh sách VÙNG (`vungMatNa`). Mỗi vùng = MỘT hiệu ứng (làm mờ, ô vuông, tô màu, chỉnh
 * màu trong vùng, "vật nằm trước chữ", cắt video phủ) + nhiều HÌNH mặt nạ ghép bằng cộng / trừ / giao.
 *
 * Hệ toạ độ của hình: KHUNG RA chuẩn hoá (tâm x,y ∈ 0..1; rong theo bề rộng khung, cao theo bề cao khung) — thấy sao
 * xuất vậy. Thời gian của khoá hình: GIÂY NGUỒN của clip / video phủ ⇒ cắt đôi, dời, kéo mép clip thì mặt nạ vẫn dính
 * đúng nội dung. Roto là chuỗi PNG (L + alpha) theo khung NGUỒN, vẽ vào chỗ video nằm trong khung ra.
 *
 * Xem trước = bản xuất: MỘT bộ vẽ (renderer `veMatNa.ts`, canvas) cho cả khung xem lẫn chuỗi PNG mặt nạ của bản xuất;
 * ffmpeg chỉ ghép (alphaextract → alphamerge → overlay) và chạy hiệu ứng (`locHieuUngVung`).
 */
import { sangRgb, sangYuv } from './mau709';

export type Diem = [number, number];
export type KieuMatNa = 'chu-nhat' | 'elip' | 'duong' | 'roto';
export type PhepMatNa = 'cong' | 'tru' | 'giao';
export const KIEU_MAT_NA: KieuMatNa[] = ['chu-nhat', 'elip', 'duong', 'roto'];
export const TEN_KIEU_MAT_NA: Record<KieuMatNa, string> = { 'chu-nhat': 'Chữ nhật', elip: 'Elip', duong: 'Đường tự do', roto: 'Roto AI' };
export const TEN_PHEP: Record<PhepMatNa, string> = { cong: 'Cộng', tru: 'Trừ', giao: 'Giao' };

/** Khoá hình dạng / vị trí ở giây NGUỒN `t`. `diem` (đường tự do) chỉ nội suy khi hai khoá cùng số điểm. */
export interface KhoaMatNa { t: number; x: number; y: number; rong: number; cao: number; xoay: number; diem?: Diem[] }

/** Chuỗi mặt nạ roto (SAM 2) lưu cạnh mục: `<mục>/roto/<id>/00000.png…` — khung i ứng giây nguồn a + i / fps. */
export interface RotoMeta { id: string; a: number; fps: number; n: number; /** Cỡ hiển thị của video nguồn (px) — để đặt mặt nạ vào đúng chỗ video nằm trong khung ra. */ rN: number; cN: number }

export interface MatNaHinh {
  id: string;
  kieu: KieuMatNa;
  phep: PhepMatNa;
  x: number;
  y: number;
  rong: number;
  cao: number;
  /** Độ. */
  xoay: number;
  /** Bo góc chữ nhật 0..1 (1 = bo hết nửa cạnh ngắn). */
  bo: number;
  /** Đường tự do: điểm chuẩn 0..1 TRONG hộp (x, y, rong, cao). */
  diem?: Diem[];
  /** Đường tự do: nối cong mượt (Catmull-Rom khép kín) thay vì gấp khúc. */
  cong?: boolean;
  roto?: RotoMeta;
  /** Mềm viền, px khi cạnh ngắn khung = 1080 (độ lệch chuẩn Gauss ≈ mem / 2). */
  mem: number;
  /** Mở rộng (+) / thu hẹp (−), px khi cạnh ngắn = 1080. */
  no: number;
  dao: boolean;
  doMo: number;
  khoa?: KhoaMatNa[];
}

/**
 * Kết quả một lượt XOÁ & TÁI TẠO NỀN (main/xoaVat.ts): chuỗi PNG RGBA miếng vá cạnh mục `<mục>/xoa/<id>/00000.png…`,
 * khung i ứng giây nguồn a + i / fps; vị trí từng miếng (px nguồn) nằm trong `meta.json` (đọc kèm khung qua IPC).
 */
export interface KetXoa {
  id: string; a: number; fps: number; n: number;
  /** Cỡ hiển thị video nguồn (px) + cỡ cố định của miếng vá (px nguồn). */
  rN: number; cN: number; pw: number; ph: number;
  /** Dấu vân tay của vùng + clip + khung ra lúc tính (`vanTayXoa`) — lệch ⇒ "cần tính lại". */
  van: string;
  /** Tỉ lệ điểm lõi lấp bằng khung khác (0..1); phần còn lại là nội suy không gian (nhoè hơn). */
  thoiGian: number;
}

export type CachXoa = 'tu-dong' | 'khong-gian';
export const TEN_CACH_XOA: Record<CachXoa, string> = { 'tu-dong': 'Tự động — lấy nền từ khung lân cận, thiếu mới nội suy', 'khong-gian': 'Chỉ nội suy không gian (nhanh, nhoè hơn)' };

export type HieuUngVung =
  | { kieu: 'xoa'; cach: CachXoa; ket?: KetXoa }
  | { kieu: 'mo'; manh: number }
  | { kieu: 'o-vuong'; co: number }
  | { kieu: 'mau'; mau: string }
  | { kieu: 'chinh'; sang: number; tuongPhan: number; baoHoa: number }
  | { kieu: 'truoc' }
  | { kieu: 'cat' };
export type KieuHieuUngVung = HieuUngVung['kieu'];
export const TEN_HIEU_UNG_VUNG: Record<KieuHieuUngVung, string> = {
  xoa: 'Xoá & tái tạo nền', mo: 'Làm mờ', 'o-vuong': 'Ô vuông (mosaic)', mau: 'Tô màu', chinh: 'Chỉnh màu trong vùng', truoc: 'Vật nằm trước chữ "sau người"', cat: 'Cắt (chỉ giữ trong vùng)',
};
/** Hiệu ứng dùng được theo đối tượng: video phủ chỉ có "cắt". Nhóm CHE / LÀM MỜ — hình gốc vẫn còn dưới lớp che. */
export const HIEU_UNG_CLIP: KieuHieuUngVung[] = ['mo', 'o-vuong', 'mau', 'chinh', 'truoc'];
/** Nhóm của hiệu ứng: 'xoa' = tái tạo điểm ảnh nền (KHÔNG phải che); còn lại = che / làm mờ / chỉnh trên hình gốc. */
export const nhomHieuUng = (k: KieuHieuUngVung): 'xoa' | 'che' => (k === 'xoa' ? 'xoa' : 'che');

export function chuanHoaKetXoa(v: unknown): KetXoa | undefined {
  if (typeof v !== 'object' || !v) return undefined;
  const o = v as Record<string, unknown>;
  if (typeof o.id !== 'string' || !/^x[a-f0-9]{8}$/.test(o.id) || typeof o.n !== 'number' || !Number.isInteger(o.n) || o.n < 1 || o.n > 200_000) return undefined;
  if (typeof o.van !== 'string' || !/^[a-f0-9]{8}$/.test(o.van)) return undefined;
  return {
    id: o.id, a: so(o.a, 0, 0, 24 * 3600), fps: so(o.fps, 30, 1, 120), n: o.n, rN: Math.round(so(o.rN, 1920, 16, 16384)), cN: Math.round(so(o.cN, 1080, 16, 16384)),
    pw: Math.round(so(o.pw, 16, 1, 16384)), ph: Math.round(so(o.ph, 16, 1, 16384)), van: o.van, thoiGian: so(o.thoiGian, 0, 0, 1),
  };
}

export interface VungMatNa {
  id: string;
  ten: string;
  an: boolean;
  hieuUng: HieuUngVung;
  matNa: MatNaHinh[];
  /**
   * Khoảng HIỆU LỰC theo giây NGUỒN (dính theo nội dung như khoá hình): ngoài [vao, ra] vùng không vẽ ở khung xem lẫn
   * bản xuất. Thiếu = không chặn phía đó (dự án cũ ⇒ cả clip — giao diện cảnh báo). Vùng mới vẽ tay mặc định vào = mốc
   * đặt; "Bám theo vật" đặt [mốc bám, khoá cuối] (sửa lỗi 21/12: khoá đầu ở 8,6 s từng làm mặt nạ hiện từ 0:00).
   */
  vao?: number;
  ra?: number;
}

/** Vùng có vẽ ở giây nguồn `tn` không: không ẩn và nằm trong [vao, ra]. */
export function vungHieuLucTai(v: Pick<VungMatNa, 'an' | 'vao' | 'ra'>, tn: number): boolean {
  if (v.an) return false;
  if (v.vao !== undefined && tn < v.vao - 1e-4) return false;
  if (v.ra !== undefined && tn > v.ra + 1e-4) return false;
  return true;
}

const TOI_DA_VUNG = 12;
const TOI_DA_HINH = 12;
const TOI_DA_KHOA = 2000;
const TOI_DA_DIEM = 200;

const so = (v: unknown, md: number, min: number, max: number): number => (typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : md);
const tron4 = (n: number) => Math.round(n * 1e4) / 1e4;
const laMau = (v: unknown): v is string => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);
const laId = (v: unknown): v is string => typeof v === 'string' && /^[A-Za-z0-9_-]{1,40}$/.test(v);

function chuanHoaDiem(v: unknown): Diem[] | undefined {
  if (!Array.isArray(v)) return undefined;
  const ds = v.slice(0, TOI_DA_DIEM).filter((p): p is Diem => Array.isArray(p) && p.length >= 2 && Number.isFinite(p[0]) && Number.isFinite(p[1]))
    .map((p) => [tron4(so(p[0], 0, -4, 5)), tron4(so(p[1], 0, -4, 5))] as Diem);
  return ds.length >= 3 ? ds : undefined;
}

export function chuanHoaHieuUngVung(v: unknown, phu = false): HieuUngVung {
  const o = (typeof v === 'object' && v ? v : {}) as Record<string, unknown>;
  if (phu) return { kieu: 'cat' };
  switch (o.kieu) {
    case 'xoa': { const ket = chuanHoaKetXoa(o.ket); return { kieu: 'xoa', cach: o.cach === 'khong-gian' ? 'khong-gian' : 'tu-dong', ...(ket ? { ket } : {}) }; }
    case 'o-vuong': return { kieu: 'o-vuong', co: so(o.co, 36, 4, 200) };
    case 'mau': return { kieu: 'mau', mau: laMau(o.mau) ? o.mau.toLowerCase() : '#000000' };
    case 'chinh': return { kieu: 'chinh', sang: so(o.sang, 1, 0, 3), tuongPhan: so(o.tuongPhan, 1, 0, 3), baoHoa: so(o.baoHoa, 1, 0, 3) };
    case 'truoc': return { kieu: 'truoc' };
    case 'cat': return { kieu: 'mau', mau: '#000000' };
    default: return { kieu: 'mo', manh: so(o.manh, 24, 1, 200) };
  }
}

function chuanHoaKhoa(v: unknown, goc: MatNaHinh): KhoaMatNa[] | undefined {
  if (!Array.isArray(v)) return undefined;
  const ra: KhoaMatNa[] = [];
  for (const x of v.slice(0, TOI_DA_KHOA)) {
    if (typeof x !== 'object' || !x) continue;
    const o = x as Record<string, unknown>;
    if (typeof o.t !== 'number' || !Number.isFinite(o.t) || o.t < 0) continue;
    const d = chuanHoaDiem(o.diem);
    ra.push({
      t: Math.round(o.t * 1000) / 1000, x: tron4(so(o.x, goc.x, -2, 3)), y: tron4(so(o.y, goc.y, -2, 3)), rong: tron4(so(o.rong, goc.rong, 0.005, 4)), cao: tron4(so(o.cao, goc.cao, 0.005, 4)),
      xoay: Math.round(so(o.xoay, goc.xoay, -3600, 3600) * 10) / 10, ...(d ? { diem: d } : {}),
    });
  }
  ra.sort((a, b) => a.t - b.t);
  const gon = ra.filter((k, i) => i === 0 || k.t - ra[i - 1].t > 1e-4);
  return gon.length ? gon : undefined;
}

export function chuanHoaRoto(v: unknown): RotoMeta | undefined {
  if (typeof v !== 'object' || !v) return undefined;
  const o = v as Record<string, unknown>;
  if (!laId(o.id) || typeof o.n !== 'number' || !Number.isInteger(o.n) || o.n < 1 || o.n > 200_000) return undefined;
  return { id: o.id, a: so(o.a, 0, 0, 24 * 3600), fps: so(o.fps, 30, 1, 120), n: o.n, rN: Math.round(so(o.rN, 1920, 16, 16384)), cN: Math.round(so(o.cN, 1080, 16, 16384)) };
}

export function chuanHoaMatNaHinh(v: unknown, i: number): MatNaHinh | null {
  if (typeof v !== 'object' || !v) return null;
  const o = v as Record<string, unknown>;
  const kieu = (KIEU_MAT_NA as string[]).includes(o.kieu as string) ? (o.kieu as KieuMatNa) : 'chu-nhat';
  const diem = kieu === 'duong' ? chuanHoaDiem(o.diem) : undefined;
  const roto = kieu === 'roto' ? chuanHoaRoto(o.roto) : undefined;
  if ((kieu === 'duong' && !diem) || (kieu === 'roto' && !roto)) return null;
  const h: MatNaHinh = {
    id: laId(o.id) ? o.id : `m${i + 1}`,
    kieu,
    phep: o.phep === 'tru' || o.phep === 'giao' ? o.phep : 'cong',
    x: tron4(so(o.x, 0.5, -2, 3)), y: tron4(so(o.y, 0.5, -2, 3)),
    rong: tron4(so(o.rong, kieu === 'roto' ? 1 : 0.3, 0.005, 4)), cao: tron4(so(o.cao, kieu === 'roto' ? 1 : 0.3, 0.005, 4)),
    xoay: Math.round(so(o.xoay, 0, -3600, 3600) * 10) / 10,
    bo: so(o.bo, 0, 0, 1),
    ...(diem ? { diem } : {}),
    ...(kieu === 'duong' && o.cong === true ? { cong: true } : {}),
    ...(roto ? { roto } : {}),
    mem: so(o.mem, kieu === 'roto' ? 3 : 0, 0, 400),
    no: so(o.no, 0, -200, 200),
    dao: o.dao === true,
    doMo: so(o.doMo, 1, 0, 1),
  };
  const khoa = kieu === 'roto' ? undefined : chuanHoaKhoa(o.khoa, h);
  if (khoa) h.khoa = khoa;
  return h;
}

/** Danh sách vùng mặt nạ của một clip (`phu` = của video phủ: hiệu ứng luôn là "cắt"). Rỗng ⇒ undefined. */
export function chuanHoaVungMatNa(v: unknown, phu = false): VungMatNa[] | undefined {
  if (!Array.isArray(v)) return undefined;
  const ra: VungMatNa[] = [];
  const co = new Set<string>();
  for (const x of v.slice(0, TOI_DA_VUNG)) {
    if (typeof x !== 'object' || !x) continue;
    const o = x as Record<string, unknown>;
    const hinh: MatNaHinh[] = [];
    const coH = new Set<string>();
    for (const m of (Array.isArray(o.matNa) ? o.matNa : []).slice(0, TOI_DA_HINH)) {
      const h = chuanHoaMatNaHinh(m, hinh.length);
      if (!h) continue;
      while (coH.has(h.id)) h.id = `m${coH.size + 1}${coH.has(`m${coH.size + 1}`) ? 'x' : ''}`;
      coH.add(h.id);
      hinh.push(h);
    }
    if (!hinh.length) continue;
    let id = laId(o.id) ? o.id : `v${ra.length + 1}`;
    while (co.has(id)) id = `${id}x`;
    co.add(id);
    const hu = chuanHoaHieuUngVung(o.hieuUng, phu);
    const moc = (x: unknown) => (typeof x === 'number' && Number.isFinite(x) && x >= 0 && x <= 24 * 3600 ? Math.round(x * 1000) / 1000 : undefined);
    // Video phủ đã có điểm vào / ra riêng trên timeline (và vùng của nó là "giữ phần trong") ⇒ không mang khoảng.
    const vao = phu ? undefined : moc(o.vao);
    let raM = phu ? undefined : moc(o.ra);
    if (vao !== undefined && raM !== undefined && raM < vao + 0.01) raM = undefined;
    ra.push({ id, ten: typeof o.ten === 'string' ? o.ten.replace(/\u0000/g, '').slice(0, 60) : '', an: o.an === true, hieuUng: hu, matNa: hinh, ...(vao !== undefined ? { vao } : {}), ...(raM !== undefined ? { ra: raM } : {}) });
  }
  return ra.length ? ra : undefined;
}

// ── Hình học ───────────────────────────────────────────────────────────────────────────────────────────────

export type HinhTai = Pick<MatNaHinh, 'x' | 'y' | 'rong' | 'cao' | 'xoay'> & { diem?: Diem[] };

/** Hình dạng + vị trí ở giây nguồn `tn` (nội suy tuyến tính giữa hai khoá; ngoài khoảng ⇒ khoá gần nhất). */
export function hinhTai(m: MatNaHinh, tn: number): HinhTai {
  const k = m.khoa;
  if (!k?.length) return { x: m.x, y: m.y, rong: m.rong, cao: m.cao, xoay: m.xoay, ...(m.diem ? { diem: m.diem } : {}) };
  const lay = (q: KhoaMatNa): HinhTai => ({ x: q.x, y: q.y, rong: q.rong, cao: q.cao, xoay: q.xoay, ...((q.diem ?? m.diem) ? { diem: q.diem ?? m.diem } : {}) });
  if (tn <= k[0].t) return lay(k[0]);
  if (tn >= k[k.length - 1].t) return lay(k[k.length - 1]);
  let lo = 0;
  let hi = k.length - 1;
  while (hi - lo > 1) { const g = (lo + hi) >> 1; if (k[g].t <= tn) lo = g; else hi = g; }
  const a = k[lo];
  const b = k[hi];
  const u = (tn - a.t) / Math.max(1e-6, b.t - a.t);
  const tr = (p: number, q: number) => p + (q - p) * u;
  const da = a.diem ?? m.diem;
  const db = b.diem ?? m.diem;
  const diem = da && db && da.length === db.length ? da.map((p, i) => [tr(p[0], db[i][0]), tr(p[1], db[i][1])] as Diem) : da;
  return { x: tr(a.x, b.x), y: tr(a.y, b.y), rong: tr(a.rong, b.rong), cao: tr(a.cao, b.cao), xoay: tr(a.xoay, b.xoay), ...(diem ? { diem } : {}) };
}

/** Điểm khép kín Catmull-Rom (đi qua mọi điểm), `moi` mẫu mỗi đoạn. */
export function congKhepKin(ds: Diem[], moi = 10): Diem[] {
  const n = ds.length;
  if (n < 3) return ds;
  const ra: Diem[] = [];
  for (let i = 0; i < n; i += 1) {
    const p0 = ds[(i - 1 + n) % n];
    const p1 = ds[i];
    const p2 = ds[(i + 1) % n];
    const p3 = ds[(i + 2) % n];
    for (let j = 0; j < moi; j += 1) {
      const t = j / moi;
      const t2 = t * t;
      const t3 = t2 * t;
      ra.push([
        0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
      ]);
    }
  }
  return ra;
}

/**
 * Đa giác (px, khung W×H) của một hình ở `tn` — chữ nhật bo, elip và đường tự do đều quy về MỘT đa giác khép kín để
 * khung xem, bản xuất và phép đo (IoU) dùng chung. Roto không có đa giác (null).
 */
export function daGiacMatNa(m: MatNaHinh, tn: number, W: number, H: number): Diem[] | null {
  if (m.kieu === 'roto') return null;
  const h = hinhTai(m, tn);
  const w = h.rong * W;
  const c = h.cao * H;
  let ds: Diem[];
  if (m.kieu === 'elip') {
    const N = 72;
    ds = Array.from({ length: N }, (_, i) => [(Math.cos((i / N) * 2 * Math.PI) * w) / 2, (Math.sin((i / N) * 2 * Math.PI) * c) / 2] as Diem);
  } else if (m.kieu === 'duong') {
    const tho = (h.diem ?? []).map((p) => [(p[0] - 0.5) * w, (p[1] - 0.5) * c] as Diem);
    ds = m.cong ? congKhepKin(tho) : tho;
  } else {
    const r = Math.min(w, c) / 2 * Math.max(0, Math.min(1, m.bo));
    if (r < 0.5) ds = [[-w / 2, -c / 2], [w / 2, -c / 2], [w / 2, c / 2], [-w / 2, c / 2]];
    else {
      ds = [];
      const goc: Array<[number, number, number]> = [[w / 2 - r, -c / 2 + r, -90], [w / 2 - r, c / 2 - r, 0], [-w / 2 + r, c / 2 - r, 90], [-w / 2 + r, -c / 2 + r, 180]];
      for (const [cx, cy, a0] of goc) for (let i = 0; i <= 8; i += 1) { const a = ((a0 + (i / 8) * 90) * Math.PI) / 180; ds.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    }
  }
  const a = (h.xoay * Math.PI) / 180;
  const cs = Math.cos(a);
  const sn = Math.sin(a);
  return ds.map(([x, y]) => [h.x * W + x * cs - y * sn, h.y * H + x * sn + y * cs] as Diem);
}

/** Hộp bao + điểm chuẩn hoá trong hộp từ các điểm khung (0..1) người vẽ — dùng khi tạo "đường tự do". */
export function hopTuDiemKhung(ds: Diem[]): { x: number; y: number; rong: number; cao: number; diem: Diem[] } {
  const xs = ds.map((p) => p[0]);
  const ys = ds.map((p) => p[1]);
  const x0 = Math.min(...xs);
  const x1 = Math.max(...xs);
  const y0 = Math.min(...ys);
  const y1 = Math.max(...ys);
  const rong = Math.max(0.005, x1 - x0);
  const cao = Math.max(0.005, y1 - y0);
  return { x: tron4((x0 + x1) / 2), y: tron4((y0 + y1) / 2), rong: tron4(rong), cao: tron4(cao), diem: ds.map((p) => [tron4((p[0] - x0) / rong), tron4((p[1] - y0) / cao)] as Diem) };
}

/** Chỉ số khung roto ở giây nguồn `tn`; ngoài khúc đã roto (quá 2 khung) ⇒ −1 (mặt nạ rỗng). */
export function khungRoto(r: RotoMeta, tn: number): number {
  const i = Math.round((tn - r.a) * r.fps);
  if (i < -2 || i > r.n + 1) return -1;
  return Math.max(0, Math.min(r.n - 1, i));
}

/** Chỉ số miếng vá xoá-vật ở giây nguồn `tn` (−1 = ngoài khúc đã tính — không vá). */
export function khungXoa(k: Pick<KetXoa, 'a' | 'fps' | 'n'>, tn: number): number {
  const i = Math.round((tn - k.a) * k.fps);
  return i < 0 || i >= k.n ? -1 : i;
}

/** Tên tệp khung roto thứ i. */
export const tenKhungRoto = (i: number) => `${String(i).padStart(5, '0')}.png`;

/** Hình có đổi theo thời gian (có khoá / roto) không — vùng động thì bản xuất vẽ mặt nạ theo từng khung. */
export const hinhDong = (m: MatNaHinh) => m.kieu === 'roto' || (m.khoa?.length ?? 0) > 1;

/**
 * Chỗ video nguồn (rN×cN) nằm trong khung ra tỉ lệ R, chuẩn hoá theo khung ra (x, y, w, h có thể vượt 0..1 khi cắt) —
 * cùng công thức với khung xem (`TrinhDung › kieuVideo`) và `locVua` của bản xuất. `cat` = vùng cắt px nguồn (đã tính
 * reframe / tự zoom); thiếu ⇒ giãn kín khung.
 */
export function hopVideoTrongKhung(cheDo: 'gian' | 'cat' | 'nen-mo', rN: number, cN: number, R: number, cat?: { x: number; y: number; rong: number; cao: number } | null): { x: number; y: number; w: number; h: number } {
  if (cheDo === 'nen-mo') {
    const k = Math.min(R / rN, 1 / cN);
    return { x: (R - rN * k) / 2 / R, y: (1 - cN * k) / 2, w: (rN * k) / R, h: cN * k };
  }
  if (cat) return { x: -cat.x / cat.rong, y: -cat.y / cat.cao, w: rN / cat.rong, h: cN / cat.cao };
  return { x: 0, y: 0, w: 1, h: 1 };
}

// ── Bản xuất ───────────────────────────────────────────────────────────────────────────────────────────────

const s3 = (n: number) => String(Math.round(n * 1000) / 1000);

/** Khoá gộp của hiệu ứng: vùng cùng hiệu ứng (trên các clip khác nhau) đi chung MỘT tầng mặt nạ của bản xuất. */
export const khoaHieuUng = (h: HieuUngVung) => JSON.stringify(h);

/** Ma trận `saturate(s)` của CSS (Filter Effects) — dùng cho cả ctx.filter lẫn colorchannelmixer. */
export function maTranBaoHoa(s: number): number[] {
  return [0.213 + 0.787 * s, 0.715 - 0.715 * s, 0.072 - 0.072 * s, 0.213 - 0.213 * s, 0.715 + 0.285 * s, 0.072 - 0.072 * s, 0.213 - 0.213 * s, 0.715 - 0.715 * s, 0.072 + 0.928 * s];
}

/** Bộ lọc CSS (ctx.filter) của hiệu ứng "chỉnh màu" — thứ tự cố định: bão hoà → sáng → tương phản. */
export const cssChinh = (h: { sang: number; tuongPhan: number; baoHoa: number }) => `saturate(${s3(h.baoHoa)}) brightness(${s3(h.sang)}) contrast(${s3(h.tuongPhan)})`;

/** Độ lệch chuẩn Gauss (px ở khung có cạnh ngắn `canhNgan`) của hiệu ứng làm mờ `manh` (px @1080). */
export const sigmaMo = (manh: number, canhNgan: number) => Math.max(0.3, (manh * canhNgan) / 1080);
/** Cạnh ô (px) của hiệu ứng ô vuông. */
export const coO = (co: number, canhNgan: number) => Math.max(2, Math.round((co * canhNgan) / 1080));

/**
 * Chuỗi lọc ffmpeg chạy hiệu ứng lên CẢ khung (đầu vào / đầu ra yuv, BT.709 tv); mặt nạ ghép sau bằng alphamerge.
 * `null` = hiệu ứng không chạy trên luồng hình ('mau' dùng nguồn `color`, 'truoc' / 'cat' xử lý ở khâu khác).
 */
export function locHieuUngVung(h: HieuUngVung, W: number, H: number): string | null {
  if (h.kieu === 'xoa') return null;
  const ngan = Math.min(W, H);
  if (h.kieu === 'mo') return `format=yuv444p,gblur=sigma=${s3(sigmaMo(h.manh, ngan))}:steps=2`;
  if (h.kieu === 'o-vuong') {
    const n = coO(h.co, ngan);
    return `format=yuv444p,scale=${Math.ceil(W / n)}:${Math.ceil(H / n)}:flags=area,scale=${W}:${H}:flags=neighbor`;
  }
  if (h.kieu === 'chinh') {
    const m = maTranBaoHoa(h.baoHoa).map((x) => s3(x));
    const lut = `clip((clip(val*${s3(h.sang)},0,255)-127.5)*${s3(h.tuongPhan)}+127.5,0,255)`;
    return `${sangRgb('gbrp')},colorchannelmixer=rr=${m[0]}:rg=${m[1]}:rb=${m[2]}:gr=${m[3]}:gg=${m[4]}:gb=${m[5]}:br=${m[6]}:bg=${m[7]}:bb=${m[8]},lutrgb=r='${lut}':g='${lut}':b='${lut}',${sangYuv('yuv444p')}`;
  }
  return null;
}

/**
 * Ghép MỘT tầng mặt nạ vào chuỗi hình: `vao` (yuv420p) → `ra`. `iMat` = chỉ số đầu vào concat của chuỗi PNG mặt nạ
 * (mặt nạ nằm ở kênh ALPHA của PNG ⇒ alphaextract, không qua đổi RGB→xám — phép đổi đó ép về dải 16..235).
 */
export function locTangMatNa(h: HieuUngVung, iMat: number, vao: string, ra: string, k: string, W: number, H: number, fps: number, tong: number): string[] {
  if (h.kieu === 'xoa') {
    // Xoá & tái tạo nền: chuỗi PNG là MIẾNG VÁ RGBA đã đặt đúng chỗ trong khung ra (renderer vẽ bằng cùng hàm với khung
    // xem) ⇒ chỉ phủ lên, đổi RGB→YUV theo 709 như mọi lớp PNG khác.
    return [
      `[${iMat}:v]format=rgba,scale=${W}:${H}:flags=bilinear,${sangYuv('yuva444p')}[${k}a]`,
      `${vao}[${k}a]overlay=0:0:format=auto:eof_action=pass,format=yuv420p${ra}`,
    ];
  }
  const mat = `[${iMat}:v]format=rgba,alphaextract,scale=${W}:${H}:flags=bilinear[${k}m]`;
  if (h.kieu === 'mau') {
    return [
      mat,
      `color=c=0x${h.mau.slice(1)}:s=${W}x${H}:r=${fps},format=rgb24,${sangYuv('yuv444p')},trim=duration=${s3(tong)}[${k}c]`,
      `[${k}c][${k}m]alphamerge[${k}a]`,
      `${vao}[${k}a]overlay=0:0:format=auto:eof_action=pass,format=yuv420p${ra}`,
    ];
  }
  const hu = locHieuUngVung(h, W, H);
  if (!hu) return [`${vao}null${ra}`];
  return [
    mat,
    `${vao}split=2[${k}b][${k}e0]`,
    `[${k}e0]${hu}[${k}e]`,
    `[${k}e][${k}m]alphamerge[${k}a]`,
    `[${k}b][${k}a]overlay=0:0:format=auto:eof_action=pass,format=yuv420p${ra}`,
  ];
}

// ── Chia khung mặt nạ cho bản xuất ───────────────────────────────────────────────────────────────────────────

/** Trạng thái đã nội suy của một hình ở `tn` (đủ để vẽ) — hai khung cùng chuỗi JSON thì dùng chung MỘT ảnh. */
export function trangThaiHinh(m: MatNaHinh, tn: number): unknown[] {
  if (m.kieu === 'roto') return [m.id, 'r', m.roto!.id, khungRoto(m.roto!, tn), m.phep, m.mem, m.no, m.dao, m.doMo];
  const h = hinhTai(m, tn);
  return [m.id, m.kieu, m.phep, tron4(h.x), tron4(h.y), tron4(h.rong), tron4(h.cao), Math.round(h.xoay * 10) / 10, m.bo, m.cong ? 1 : 0, m.mem, m.no, m.dao, m.doMo, h.diem ? h.diem.map((p) => [tron4(p[0]), tron4(p[1])]) : 0];
}

export interface DoanMatNa { a: number; b: number; khoa: string; T: number }

/**
 * Chia [0, tong] theo khung `fps` thành các đoạn liền nhau có cùng `khoaTai(T)` ('' = không có mặt nạ ⇒ khung trống).
 * Đoạn tĩnh dài bao nhiêu cũng chỉ một ảnh; mặt nạ đang chạy theo khoá / roto thì mỗi khung một ảnh.
 */
export function chiaDoanMatNa(tong: number, fps: number, khoaTai: (T: number) => string): DoanMatNa[] {
  const ra: DoanMatNa[] = [];
  const n = Math.max(1, Math.ceil(tong * fps - 1e-6));
  for (let k = 0; k < n; k += 1) {
    const T = k / fps;
    const b = Math.min(tong, (k + 1) / fps);
    const khoa = khoaTai(T);
    const p = ra[ra.length - 1];
    if (p && p.khoa === khoa) p.b = b;
    else ra.push({ a: T, b, khoa, T });
  }
  if (ra.length) ra[ra.length - 1].b = tong;
  return ra;
}

// ── Phép đo ──────────────────────────────────────────────────────────────────────────────────────────────────

/** IoU của hai mặt nạ nhị phân (mảng cùng cỡ, > nguong = trong). */
export function iou(a: ArrayLike<number>, b: ArrayLike<number>, nguong = 127): number {
  let giao = 0;
  let hop = 0;
  const n = Math.min(a.length, b.length);
  for (let i = 0; i < n; i += 1) {
    const x = a[i] > nguong;
    const y = b[i] > nguong;
    if (x && y) giao += 1;
    if (x || y) hop += 1;
  }
  return hop ? giao / hop : 1;
}

/** Tô đa giác (even-odd) vào lưới w×h — bộ vẽ tham chiếu cho test (không cần canvas). */
export function toDaGiac(ds: Diem[], w: number, h: number): Uint8Array {
  const ra = new Uint8Array(w * h);
  for (let y = 0; y < h; y += 1) {
    const py = y + 0.5;
    const xs: number[] = [];
    for (let i = 0; i < ds.length; i += 1) {
      const [x1, y1] = ds[i];
      const [x2, y2] = ds[(i + 1) % ds.length];
      if ((y1 <= py && y2 > py) || (y2 <= py && y1 > py)) xs.push(x1 + ((py - y1) / (y2 - y1)) * (x2 - x1));
    }
    xs.sort((p, q) => p - q);
    for (let i = 0; i + 1 < xs.length; i += 2) {
      for (let x = Math.max(0, Math.ceil(xs[i] - 0.5)); x < Math.min(w, xs[i + 1] - 0.5); x += 1) ra[y * w + x] = 255;
    }
  }
  return ra;
}
