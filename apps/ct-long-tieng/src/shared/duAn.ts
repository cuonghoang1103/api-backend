/**
 * "Dự án chỉnh sửa" — mô tả bản dựng của MỘT mục thư viện, lưu thành `du-an-chinh-sua.json` cạnh video để mở lại
 * sửa tiếp. Hàm ở đây THUẦN (không DOM, không Node) — main dùng để kiểm/chuẩn hoá dữ liệu renderer gửi, renderer
 * dùng để xem trước + chuẩn bị xuất; có test (`duAn.test.ts`).
 *
 * MỌI mốc thời gian tính theo video NGUỒN (giây). Cắt đầu/cuối + cắt bỏ đoạn chỉ quyết định phần nào được GIỮ khi
 * xuất (`doanGiu`) — lớp phủ, phụ đề không phải tính lại khi đổi cắt.
 *
 * Toạ độ lớp phủ chuẩn hoá theo khung hình ra: `x`,`y` là TÂM (0..1), `rong` là bề rộng / bề rộng khung. Cỡ chữ
 * (`co`) tính bằng px khi CẠNH NGẮN của khung = 1080 — khung xem trước nhỏ, bản 720p hay khung dọc 9:16 đều nhân theo `min(rộng, cao) / 1080`.
 */

export const TEP_DU_AN = 'du-an-chinh-sua.json';
export const THU_MUC_TAI_NGUYEN = 'tai-nguyen';

export type LoaiLop = 'chu' | 'anh' | 'hinh' | 'nhan';
export type KieuHinh = 'chu-nhat' | 'tron' | 'khung' | 'gach' | 'mui-ten';
export type RanhAm = 'vi' | 'viGoc' | 'tat';
export type ChatLuong = '720p' | '1080p';
/** Khung bản xuất: giữ tỉ lệ nguồn, hoặc theo nền tảng (YouTube 16:9, Reels/TikTok 9:16, vuông 1:1). */
export type KhungXuat = 'goc' | '16:9' | '9:16' | '1:1';
/** Nguồn khác tỉ lệ khung: cắt bớt (chọn vị trí giữ lại) hoặc thu vừa khung trên nền mờ của chính video. */
export type CachVua = 'cat' | 'nen-mo';

interface LopGoc {
  id: string;
  ten: string;
  batDau: number;
  ketThuc: number;
  x: number;
  y: number;
  rong: number;
  doMo: number;
  xoay: number;
  an: boolean;
}

export interface LopChu extends LopGoc {
  loai: 'chu';
  noiDung: string;
  font: string;
  co: number;
  mau: string;
  dam: boolean;
  nghieng: boolean;
  canh: 'trai' | 'giua' | 'phai';
  vien: { bat: boolean; mau: string; day: number };
  nen: { bat: boolean; mau: string; doMo: number; bo: number };
  bong: boolean;
}

export interface LopAnh extends LopGoc {
  loai: 'anh';
  /** Tên tệp trong `<mục>/tai-nguyen/` (app tự chép ảnh vào — không bao giờ là đường dẫn tuỳ ý). */
  tep: string;
  /** rộng / cao của ảnh gốc. */
  tiLe: number;
  bo: number;
}

export interface LopHinh extends LopGoc {
  loai: 'hinh';
  kieu: KieuHinh;
  /** Chiều cao / chiều cao khung. */
  cao: number;
  mau: string;
  doMoNen: number;
  mauVien: string;
  day: number;
  bo: number;
}

export interface LopNhan extends LopGoc {
  loai: 'nhan';
  kyTu: string;
  co: number;
}

export type Lop = LopChu | LopAnh | LopHinh | LopNhan;

export interface KieuPhuDe {
  /** Đốt phụ đề cứng vào hình. */
  bat: boolean;
  nguon: 'vi' | 'goc' | 'ca-hai';
  font: string;
  co: number;
  mau: string;
  mauGoc: string;
  kieu: 'nen' | 'vien' | 'bong';
  viTri: 'duoi' | 'tren';
}

/**
 * Mốc đánh dấu trên dòng thời gian (giây nguồn). `tay` = người dùng bấm M; `beat`/`downbeat` dành cho đợt 2 (bắt
 * nhịp nhạc) — cùng một danh sách để điểm cắt "hít" vào cả hai như nhau.
 */
export interface DanhDau {
  t: number;
  loai: 'tay' | 'beat' | 'downbeat';
  ten: string;
}

/** Đoạn con (subclip) chọn ở màn xem nguồn: một khúc hay trong clip dài, có tên + sao để lọc. */
export interface DoanCon {
  id: string;
  a: number;
  b: number;
  ten: string;
  sao: number;
}

export interface DuAn {
  phienBan: 1;
  catDau: number;
  /** null = tới hết video. */
  catCuoi: number | null;
  catBo: Array<{ a: number; b: number }>;
  amThanh: { ranh: RanhAm; amLuong: number };
  lop: Lop[];
  danhDau: DanhDau[];
  doanCon: DoanCon[];
  phuDe: KieuPhuDe;
  anhBia: { bat: boolean; t: number };
  xuat: { chatLuong: ChatLuong; kemPhuDeMem: boolean; khung: KhungXuat; cachVua: CachVua; reX: number; reY: number };
  capNhat: string;
}

export const FONT_CHU = ['Be Vietnam Pro', 'Helvetica Neue', 'Arial', 'Avenir Next', 'Georgia', 'Times New Roman', 'Futura', 'Menlo', 'Impact'] as const;

export const NHAN_DAN = ['⭐', '🔥', '✅', '❌', '⚠️', '💡', '📌', '👉', '🎯', '🚀', '❤️', '👍', '🤔', '📝', '🔔', '🎉', '⏱️', '🧠'] as const;

export function duAnMoi(): DuAn {
  return {
    phienBan: 1,
    catDau: 0,
    catCuoi: null,
    catBo: [],
    amThanh: { ranh: 'vi', amLuong: 1 },
    lop: [],
    danhDau: [],
    doanCon: [],
    phuDe: { bat: false, nguon: 'vi', font: 'Be Vietnam Pro', co: 46, mau: '#ffffff', mauGoc: '#f3c26b', kieu: 'nen', viTri: 'duoi' },
    anhBia: { bat: false, t: 3 },
    xuat: { chatLuong: '1080p', kemPhuDeMem: true, khung: 'goc', cachVua: 'cat', reX: 0.5, reY: 0.5 },
    capNhat: new Date(0).toISOString(),
  };
}

// ── Chuẩn hoá (main kiểm mọi thứ renderer gửi) ─────────────────────────────────

const so = (v: unknown, md: number, min: number, max: number): number =>
  (typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : md);
const chu = (v: unknown, md: string, max = 200): string => (typeof v === 'string' ? v.replace(/\u0000/g, '').slice(0, max) : md);
const bool = (v: unknown, md: boolean): boolean => (typeof v === 'boolean' ? v : md);
const mot = <T extends string>(v: unknown, ds: readonly T[], md: T): T => (ds.includes(v as T) ? (v as T) : md);
export const laMau = (v: unknown): v is string => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);
const mau = (v: unknown, md: string): string => (laMau(v) ? v.toLowerCase() : md);
const font = (v: unknown): string => mot(v, FONT_CHU, 'Be Vietnam Pro');
/** Tên tệp tài nguyên: chỉ `<hex>.<đuôi ảnh>` do main tự đặt. */
export const laTenTaiNguyen = (v: unknown): v is string => typeof v === 'string' && /^[a-f0-9]{8,64}\.(png|jpe?g|webp)$/i.test(v);

const VO_HAN = 24 * 3600;

export function chuanHoaLop(v: unknown, i: number): Lop | null {
  if (typeof v !== 'object' || v === null) return null;
  const o = v as Record<string, unknown>;
  const batDau = so(o.batDau, 0, 0, VO_HAN);
  const goc: LopGoc = {
    id: typeof o.id === 'string' && /^[A-Za-z0-9_-]{1,40}$/.test(o.id) ? o.id : `lop${i}`,
    ten: chu(o.ten, '', 80),
    batDau,
    ketThuc: Math.max(batDau + 0.1, so(o.ketThuc, batDau + 5, 0, VO_HAN)),
    x: so(o.x, 0.5, -0.5, 1.5),
    y: so(o.y, 0.5, -0.5, 1.5),
    rong: so(o.rong, 0.2, 0.01, 2),
    doMo: so(o.doMo, 1, 0, 1),
    xoay: so(o.xoay, 0, -180, 180),
    an: bool(o.an, false),
  };
  const nen = (typeof o.nen === 'object' && o.nen ? o.nen : {}) as Record<string, unknown>;
  const vien = (typeof o.vien === 'object' && o.vien ? o.vien : {}) as Record<string, unknown>;
  switch (o.loai) {
    case 'chu':
      return {
        ...goc, loai: 'chu',
        noiDung: chu(o.noiDung, 'Chữ', 2000),
        font: font(o.font),
        co: so(o.co, 64, 8, 400),
        mau: mau(o.mau, '#ffffff'),
        dam: bool(o.dam, true),
        nghieng: bool(o.nghieng, false),
        canh: mot(o.canh, ['trai', 'giua', 'phai'] as const, 'giua'),
        vien: { bat: bool(vien.bat, false), mau: mau(vien.mau, '#000000'), day: so(vien.day, 4, 0, 40) },
        nen: { bat: bool(nen.bat, false), mau: mau(nen.mau, '#000000'), doMo: so(nen.doMo, 0.6, 0, 1), bo: so(nen.bo, 12, 0, 200) },
        bong: bool(o.bong, true),
      };
    case 'anh':
      if (!laTenTaiNguyen(o.tep)) return null;
      return { ...goc, loai: 'anh', tep: o.tep, tiLe: so(o.tiLe, 1, 0.05, 20), bo: so(o.bo, 0, 0, 500) };
    case 'hinh':
      return {
        ...goc, loai: 'hinh',
        kieu: mot(o.kieu, ['chu-nhat', 'tron', 'khung', 'gach', 'mui-ten'] as const, 'khung'),
        cao: so(o.cao, 0.2, 0.005, 2),
        mau: mau(o.mau, '#22d3e6'),
        doMoNen: so(o.doMoNen, 1, 0, 1),
        mauVien: mau(o.mauVien, '#22d3e6'),
        day: so(o.day, 6, 0, 80),
        bo: so(o.bo, 12, 0, 500),
      };
    case 'nhan': {
      const k = chu(o.kyTu, '⭐', 16);
      return { ...goc, loai: 'nhan', kyTu: k || '⭐', co: so(o.co, 120, 12, 800) };
    }
    default:
      return null;
  }
}

/** Dữ liệu bất kỳ ⇒ DuAn hợp lệ (giá trị lạ về mặc định; đoạn cắt sắp xếp + gộp; tối đa 200 lớp). */
export function chuanHoaDuAn(v: unknown): DuAn {
  const md = duAnMoi();
  if (typeof v !== 'object' || v === null) return md;
  const o = v as Record<string, unknown>;
  const am = (typeof o.amThanh === 'object' && o.amThanh ? o.amThanh : {}) as Record<string, unknown>;
  const pd = (typeof o.phuDe === 'object' && o.phuDe ? o.phuDe : {}) as Record<string, unknown>;
  const bia = (typeof o.anhBia === 'object' && o.anhBia ? o.anhBia : {}) as Record<string, unknown>;
  const xuat = (typeof o.xuat === 'object' && o.xuat ? o.xuat : {}) as Record<string, unknown>;
  const catDau = so(o.catDau, 0, 0, VO_HAN);
  const catCuoiTho = o.catCuoi === null || o.catCuoi === undefined ? null : so(o.catCuoi, VO_HAN, 0, VO_HAN);
  const catBo = Array.isArray(o.catBo)
    ? gopDoan(o.catBo.slice(0, 500).flatMap((d) => {
      if (typeof d !== 'object' || d === null) return [];
      const a = so((d as Record<string, unknown>).a, -1, 0, VO_HAN);
      const b = so((d as Record<string, unknown>).b, -1, 0, VO_HAN);
      return a >= 0 && b > a ? [{ a, b }] : [];
    }))
    : [];
  return {
    phienBan: 1,
    catDau,
    catCuoi: catCuoiTho !== null && catCuoiTho > catDau ? catCuoiTho : null,
    catBo,
    amThanh: { ranh: mot(am.ranh, ['vi', 'viGoc', 'tat'] as const, 'vi'), amLuong: so(am.amLuong, 1, 0, 2) },
    lop: Array.isArray(o.lop) ? o.lop.slice(0, 200).map(chuanHoaLop).filter((l): l is Lop => !!l) : [],
    danhDau: Array.isArray(o.danhDau)
      ? o.danhDau.slice(0, 5000).flatMap((d) => {
        if (typeof d !== 'object' || d === null) return [];
        const x = d as Record<string, unknown>;
        const t = so(x.t, -1, 0, VO_HAN);
        return t >= 0 ? [{ t, loai: mot(x.loai, ['tay', 'beat', 'downbeat'] as const, 'tay'), ten: chu(x.ten, '', 80) }] : [];
      }).sort((a, b) => a.t - b.t)
      : [],
    doanCon: Array.isArray(o.doanCon)
      ? o.doanCon.slice(0, 500).flatMap((d, i) => {
        if (typeof d !== 'object' || d === null) return [];
        const x = d as Record<string, unknown>;
        const a = so(x.a, -1, 0, VO_HAN);
        const b = so(x.b, -1, 0, VO_HAN);
        if (a < 0 || b - a < 0.1) return [];
        const id = typeof x.id === 'string' && /^[A-Za-z0-9_-]{1,40}$/.test(x.id) ? x.id : `d${i + 1}`;
        return [{ id, a, b, ten: chu(x.ten, '', 80), sao: Math.round(so(x.sao, 0, 0, 5)) }];
      })
      : [],
    phuDe: {
      bat: bool(pd.bat, md.phuDe.bat),
      nguon: mot(pd.nguon, ['vi', 'goc', 'ca-hai'] as const, 'vi'),
      font: font(pd.font),
      co: so(pd.co, md.phuDe.co, 12, 160),
      mau: mau(pd.mau, md.phuDe.mau),
      mauGoc: mau(pd.mauGoc, md.phuDe.mauGoc),
      kieu: mot(pd.kieu, ['nen', 'vien', 'bong'] as const, 'nen'),
      viTri: mot(pd.viTri, ['duoi', 'tren'] as const, 'duoi'),
    },
    anhBia: { bat: bool(bia.bat, false), t: so(bia.t, 3, 0, VO_HAN) },
    xuat: {
      chatLuong: mot(xuat.chatLuong, ['720p', '1080p'] as const, '1080p'),
      kemPhuDeMem: bool(xuat.kemPhuDeMem, true),
      khung: mot(xuat.khung, ['goc', '16:9', '9:16', '1:1'] as const, 'goc'),
      cachVua: mot(xuat.cachVua, ['cat', 'nen-mo'] as const, 'cat'),
      reX: so(xuat.reX, 0.5, 0, 1),
      reY: so(xuat.reY, 0.5, 0, 1),
    },
    capNhat: typeof o.capNhat === 'string' && !Number.isNaN(Date.parse(o.capNhat)) ? o.capNhat : md.capNhat,
  };
}

// ── Thời gian: phần giữ lại, ánh xạ nguồn ⇄ bản xuất ────────────────────────────

export type Doan = { a: number; b: number };

/** Sắp xếp + gộp các đoạn chồng/chạm nhau. */
export function gopDoan(ds: Doan[]): Doan[] {
  const s = ds.filter((d) => d.b > d.a).map((d) => ({ ...d })).sort((x, y) => x.a - y.a);
  const ra: Doan[] = [];
  for (const d of s) {
    const cuoi = ra[ra.length - 1];
    if (cuoi && d.a <= cuoi.b + 1e-6) cuoi.b = Math.max(cuoi.b, d.b);
    else ra.push(d);
  }
  return ra;
}

/** Các đoạn NGUỒN được giữ khi xuất: [catDau, catCuoi] trừ các đoạn cắt bỏ; bỏ mẩu < 0,05 s. */
export function doanGiu(d: Pick<DuAn, 'catDau' | 'catCuoi' | 'catBo'>, thoiLuong: number): Doan[] {
  const dau = Math.max(0, Math.min(d.catDau, thoiLuong));
  const cuoi = Math.min(thoiLuong, d.catCuoi ?? thoiLuong);
  if (cuoi - dau < 0.05) return [];
  let ds: Doan[] = [{ a: dau, b: cuoi }];
  for (const c of gopDoan(d.catBo)) {
    ds = ds.flatMap((g) => {
      if (c.b <= g.a || c.a >= g.b) return [g];
      const ra: Doan[] = [];
      if (c.a > g.a) ra.push({ a: g.a, b: c.a });
      if (c.b < g.b) ra.push({ a: c.b, b: g.b });
      return ra;
    });
  }
  return ds.filter((g) => g.b - g.a >= 0.05);
}

export const tongDai = (ds: Doan[]): number => ds.reduce((s, d) => s + (d.b - d.a), 0);

/** Giây NGUỒN ⇒ giây trong BẢN XUẤT; null nếu mốc đó bị cắt bỏ. */
export function nguonSangXuat(t: number, giu: Doan[]): number | null {
  let truoc = 0;
  for (const d of giu) {
    if (t >= d.a && t < d.b) return truoc + (t - d.a);
    truoc += d.b - d.a;
  }
  const cuoi = giu[giu.length - 1];
  if (cuoi && Math.abs(t - cuoi.b) < 1e-6) return truoc;
  return null;
}

/** Giây trong BẢN XUẤT ⇒ giây NGUỒN. */
export function xuatSangNguon(t: number, giu: Doan[]): number {
  let con = Math.max(0, t);
  for (const d of giu) {
    const dai = d.b - d.a;
    if (con < dai) return d.a + con;
    con -= dai;
  }
  const cuoi = giu[giu.length - 1];
  return cuoi ? cuoi.b : 0;
}

/** Mốc nguồn `t` đang nằm trong phần bị cắt bỏ ⇒ mốc giữ lại kế tiếp (null = hết). Dùng khi xem trước. */
export function nhayQuaCat(t: number, giu: Doan[]): number | null {
  for (const d of giu) {
    if (t < d.a) return d.a;
    if (t < d.b) return t;
  }
  return null;
}

export interface CauTg { batDau: number; ketThuc: number; chu: string }

/** Phụ đề theo thời gian nguồn ⇒ theo bản xuất (câu bị cắt một phần được xén, câu nằm trọn trong phần cắt bị bỏ). */
export function doiPhuDe(ds: CauTg[], giu: Doan[]): CauTg[] {
  const ra: CauTg[] = [];
  let truoc = 0;
  for (const d of giu) {
    for (const c of ds) {
      const a = Math.max(c.batDau, d.a);
      const b = Math.min(c.ketThuc, d.b);
      if (b - a >= 0.05) ra.push({ batDau: truoc + (a - d.a), ketThuc: truoc + (b - d.a), chu: c.chu });
    }
    truoc += d.b - d.a;
  }
  // Câu bị chia đôi bởi một chỗ cắt thành hai mẩu liền nhau ⇒ gộp lại.
  const gop: CauTg[] = [];
  for (const c of ra.sort((x, y) => x.batDau - y.batDau)) {
    const p = gop[gop.length - 1];
    if (p && p.chu === c.chu && Math.abs(p.ketThuc - c.batDau) < 0.01) p.ketThuc = c.ketThuc;
    else gop.push({ ...c });
  }
  return gop;
}

function moc(t: number): string {
  const ms = Math.max(0, Math.round(t * 1000));
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  const p = (n: number, d = 2) => String(n).padStart(d, '0');
  return `${p(h)}:${p(m)}:${p(s)},${p(ms % 1000, 3)}`;
}

export function vietSrt(ds: CauTg[]): string {
  return ds.map((c, i) => `${i + 1}\n${moc(c.batDau)} --> ${moc(c.ketThuc)}\n${c.chu}\n`).join('\n');
}

// ── Khung phủ: chia thời gian thành các đoạn mà ảnh phủ không đổi ────────────────

export interface DoanPhu {
  a: number;
  b: number;
  /** Khoá nội dung — hai đoạn cùng khoá dùng chung một ảnh PNG. '' = không có gì để vẽ. */
  khoa: string;
  lop: string[];
  cauVi: number;
  cauGoc: number;
}

function chiSoCau(ds: CauTg[], t: number): number {
  for (let i = 0; i < ds.length; i += 1) if (ds[i].batDau <= t && t < ds[i].ketThuc) return i;
  return -1;
}

/**
 * Chia [tu, den] (thời gian nguồn) thành các đoạn liên tiếp mà tập lớp đang hiện + câu phụ đề đốt cứng không đổi.
 * Renderer vẽ mỗi KHOÁ một lần thành PNG; ffmpeg ghép thành một luồng ảnh phủ (concat demuxer) chồng lên video.
 */
export function chiaKhungPhu(d: Pick<DuAn, 'lop' | 'phuDe'>, cauVi: CauTg[], cauGoc: CauTg[], tu: number, den: number): DoanPhu[] {
  const lop = d.lop.filter((l) => !l.an && l.ketThuc > tu && l.batDau < den);
  const dungVi = d.phuDe.bat && d.phuDe.nguon !== 'goc' ? cauVi.filter((c) => c.ketThuc > tu && c.batDau < den) : [];
  const dungGoc = d.phuDe.bat && d.phuDe.nguon !== 'vi' ? cauGoc.filter((c) => c.ketThuc > tu && c.batDau < den) : [];
  const moc = new Set<number>([tu, den]);
  for (const l of lop) { moc.add(l.batDau); moc.add(l.ketThuc); }
  for (const c of [...dungVi, ...dungGoc]) { moc.add(c.batDau); moc.add(c.ketThuc); }
  const ds = [...moc].filter((t) => t >= tu && t <= den).sort((a, b) => a - b);
  const ra: DoanPhu[] = [];
  for (let i = 0; i < ds.length - 1; i += 1) {
    const a = ds[i];
    const b = ds[i + 1];
    if (b - a < 1e-4) continue;
    const giua = (a + b) / 2;
    const dangLop = lop.filter((l) => l.batDau <= giua && giua < l.ketThuc).map((l) => l.id);
    const cv = dungVi.length ? chiSoCau(cauVi, giua) : -1;
    const cg = dungGoc.length ? chiSoCau(cauGoc, giua) : -1;
    const khoa = dangLop.length || cv >= 0 || cg >= 0 ? `${dangLop.join(',')}|${cv}|${cg}` : '';
    const p = ra[ra.length - 1];
    if (p && p.khoa === khoa) p.b = b;
    else ra.push({ a, b, khoa, lop: dangLop, cauVi: cv, cauGoc: cg });
  }
  return ra;
}

export const TI_LE_KHUNG: Record<Exclude<KhungXuat, 'goc'>, number> = { '16:9': 16 / 9, '9:16': 9 / 16, '1:1': 1 };

/** Tỉ lệ rộng/cao của khung ra. */
export function tiLeKhung(khung: KhungXuat, rongNguon: number, caoNguon: number): number {
  if (khung !== 'goc') return TI_LE_KHUNG[khung];
  return rongNguon > 0 && caoNguon > 0 ? rongNguon / caoNguon : 16 / 9;
}

/**
 * Kích thước bản xuất (cả hai chẵn — yuv420p). "Chất lượng" là CẠNH NGẮN: 1080p dọc = 1080×1920, vuông = 1080×1080.
 * Khung gốc không phóng to nguồn nhỏ hơn.
 */
export function kichThuocXuat(chatLuong: ChatLuong, khung: KhungXuat, rongNguon: number, caoNguon: number): { rong: number; cao: number } {
  const chan = (n: number) => Math.max(2, Math.round(n / 2) * 2);
  let canhNgan = chatLuong === '720p' ? 720 : 1080;
  const tl = tiLeKhung(khung, rongNguon, caoNguon);
  if (khung === 'goc' && rongNguon > 0 && caoNguon > 0) canhNgan = Math.min(canhNgan, Math.min(rongNguon, caoNguon));
  return tl >= 1 ? { rong: chan(canhNgan * tl), cao: chan(canhNgan) } : { rong: chan(canhNgan), cao: chan(canhNgan / tl) };
}

/**
 * Vùng nguồn giữ lại khi CẮT cho vừa khung (px nguồn, số chẵn). `reX`/`reY` 0..1 = trượt vùng cắt từ trái→phải /
 * trên→dưới (0,5 = giữa). Cùng tỉ lệ ⇒ cả khung.
 */
export function vungCat(rongNguon: number, caoNguon: number, tiLe: number, reX: number, reY: number): { x: number; y: number; rong: number; cao: number } {
  const chan = (n: number) => Math.max(2, Math.floor(n / 2) * 2);
  const tlNguon = rongNguon / caoNguon;
  if (Math.abs(tlNguon - tiLe) < 0.01) return { x: 0, y: 0, rong: chan(rongNguon), cao: chan(caoNguon) };
  if (tlNguon > tiLe) {
    const rong = chan(caoNguon * tiLe);
    return { x: Math.floor(((rongNguon - rong) * reX) / 2) * 2, y: 0, rong, cao: chan(caoNguon) };
  }
  const cao = chan(rongNguon / tiLe);
  return { x: 0, y: Math.floor(((caoNguon - cao) * reY) / 2) * 2, rong: chan(rongNguon), cao };
}
