/**
 * Chuyển động của lớp phủ: khung hoá (keyframe) có đường cong nhịp, hiệu ứng vào/ra dựng sẵn, chữ động từng từ
 * (kinetic / karaoke / gõ chữ). Thuần — dùng chung cho xem trước (canvas) và bản xuất (vẽ từng khung PNG).
 *
 * Thời gian trong `khoa[].t` và `chuDong.tu[]` là giây TÍNH TỪ đầu lớp (dời lớp thì chuyển động đi theo).
 */
import { khoangDongMoRong, type BaChieu, type DemSo, type ThiSai } from './baChieu';
import { khoangDongLopDong, type LopLottie, type LopMoHinh } from './lopDong';
import { bamChuoi, phuThuocThoiGian, tinhBieuThuc, type BieuThuc, type ThuocTinhBt } from './bieuThuc';

export type Em = 'tuyen' | 'vao' | 'ra' | 'vao-ra' | 'nay' | 'giu';
export const TEN_EM: Record<Em, string> = { tuyen: 'Tuyến tính', vao: 'Chậm vào', ra: 'Chậm ra', 'vao-ra': 'Mượt hai đầu', nay: 'Nảy', giu: 'Giữ (nhảy cóc)' };

export interface KhoaHinh {
  t: number;
  /**
   * Trường biến hình. Khoá cũ luôn có đủ; khoá chỉ dùng cho thuộc tính khác (vd vẽ dần của lớp hình, J4) có thể
   * bỏ trống ⇒ thuộc tính đó không bị khung hoá (mỗi trường nội suy riêng theo những khoá CÓ nó).
   */
  x?: number;
  y?: number;
  /** Hệ số phóng (1 = cỡ gốc của lớp). */
  tiLe?: number;
  xoay?: number;
  doMo?: number;
  /** J4 — khung hoá thuộc tính số của lớp hình: cỡ hộp, độ dày nét, độ đục tô, vẽ dần (trim path 0..1). */
  rong?: number;
  cao?: number;
  day?: number;
  doMoNen?: number;
  veTu?: number;
  veDen?: number;
  /** Đường cong đi TỪ khoá này tới khoá sau. */
  em: Em;
}

/** Các trường số khung hoá được (thứ tự = thứ tự hiện trong bảng). */
export const TRUONG_KHOA = ['x', 'y', 'tiLe', 'xoay', 'doMo', 'rong', 'cao', 'day', 'doMoNen', 'veTu', 'veDen'] as const;
export type TruongKhoa = (typeof TRUONG_KHOA)[number];
export const TRUONG_BIEN_HINH = ['x', 'y', 'tiLe', 'xoay', 'doMo'] as const;
/** Lớp có khung hoá VỊ TRÍ / cỡ / xoay / độ mờ (kéo trên khung xem ⇒ đặt khoá thay vì sửa lớp). */
export const coKhoaBienHinh = (l: { khoa?: KhoaHinh[] }) => !!l.khoa?.some((k) => TRUONG_BIEN_HINH.some((f) => k[f] !== undefined));

export type KieuVao = 'khong' | 'mo' | 'phong' | 'thu' | 'truot-len' | 'truot-xuong' | 'truot-trai' | 'truot-phai' | 'nhoe' | 'nay' | 'xoay';
export const TEN_VAO: Record<KieuVao, string> = {
  khong: 'Không', mo: 'Hiện dần', phong: 'Phóng to vào', thu: 'Thu nhỏ vào', 'truot-len': 'Trượt lên', 'truot-xuong': 'Trượt xuống',
  'truot-trai': 'Trượt từ phải', 'truot-phai': 'Trượt từ trái', nhoe: 'Nhoè → nét', nay: 'Nảy', xoay: 'Xoay vào',
};

export interface HoatHinh {
  vao: KieuVao;
  ra: KieuVao;
  daiVao: number;
  daiRa: number;
}

export type KieuChuDong = 'tung-tu' | 'karaoke' | 'go-chu' | 'nay-tu' | 'pop-tu' | 'zoom-tu';
export const TEN_CHU_DONG: Record<KieuChuDong, string> = {
  'tung-tu': 'Hiện từng từ', karaoke: 'Karaoke', 'go-chu': 'Gõ chữ', 'nay-tu': 'Nảy từng từ', 'pop-tu': 'Bật từng từ (Hormozi)', 'zoom-tu': 'Đập từng từ (zoom)',
};
export const KIEU_CHU_DONG_DS: KieuChuDong[] = ['tung-tu', 'karaoke', 'go-chu', 'nay-tu', 'pop-tu', 'zoom-tu'];

export interface ChuDong {
  kieu: KieuChuDong;
  /** Mốc hiện của từng từ (giây từ đầu lớp). Rỗng = rải đều trong 70 % đầu của lớp. */
  tu: number[];
  /** Thời gian một từ hiện ra (nhoè → nét). */
  daiTu: number;
  /** Màu xoay vòng cho từng từ (rỗng = màu của lớp). */
  mauTu: string[];
  /** Từ mới hiện thì nhoè rồi nét dần. */
  nhoe: boolean;
  /**
   * K4 — chỉ số các từ NHẤN (từ khoá, đếm theo `tachTu`): tô `mauNhan` + phóng `phongNhan` (caption Hormozi /
   * MrBeast, kinetic typography). Bố cục dòng tính cả phần phóng nên từ nhấn không đè từ bên cạnh.
   */
  nhan?: number[];
  mauNhan?: string;
  /** Hệ số phóng của từ nhấn 1..2 (thiếu = 1,25). */
  phongNhan?: number;
}

/** Từ thứ k có được nhấn không + hệ số phóng của nó. */
export const phongTu = (cd: Pick<ChuDong, 'nhan' | 'phongNhan'>, k: number): number => (cd.nhan?.includes(k) ? cd.phongNhan ?? 1.25 : 1);

/** Trạng thái vẽ của lớp ở một giây. */
export interface TrangThaiHinh extends GiaTriLop {
  dx: number;
  dy: number;
  /** Bán kính nhoè (phần nghìn cạnh ngắn). */
  nhoe: number;
}

const kep = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export function apEm(em: Em, u: number): number {
  const x = kep(u);
  switch (em) {
    case 'vao': return x * x * x;
    case 'ra': return 1 - (1 - x) ** 3;
    case 'vao-ra': return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
    case 'nay': {
      const c1 = 1.70158;
      const c3 = c1 + 1;
      return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2;
    }
    case 'giu': return x < 1 ? 0 : 1;
    default: return x;
  }
}

interface CoBan {
  x: number; y: number; xoay: number; doMo: number; khoa?: KhoaHinh[]; hoatHinh?: HoatHinh; batDau: number; ketThuc: number;
  id?: string; rong?: number; cao?: number; day?: number; doMoNen?: number; veDan?: { tu: number; den: number }; bieuThuc?: BieuThuc;
}

/** Giá trị các thuộc tính số của lớp ở một giây (trường phụ chỉ có khi lớp có thuộc tính đó). */
export interface GiaTriLop {
  x: number; y: number; tiLe: number; xoay: number; doMo: number;
  rong?: number; cao?: number; day?: number; doMoNen?: number; veTu?: number; veDen?: number;
}

function giaTriGoc(l: CoBan): GiaTriLop {
  const g: GiaTriLop = { x: l.x, y: l.y, tiLe: 1, xoay: l.xoay, doMo: l.doMo };
  if (typeof l.rong === 'number') g.rong = l.rong;
  if (typeof l.cao === 'number') g.cao = l.cao;
  if (typeof l.day === 'number') g.day = l.day;
  if (typeof l.doMoNen === 'number') g.doMoNen = l.doMoNen;
  if (l.veDan) { g.veTu = l.veDan.tu; g.veDen = l.veDan.den; }
  return g;
}

/** Nội suy MỘT trường theo các khoá có trường đó; không khoá nào có ⇒ `goc`. */
function noiSuyTruong(k: KhoaHinh[], f: TruongKhoa, r: number, goc: number): number {
  const ds = k.filter((x) => x[f] !== undefined);
  if (!ds.length) return goc;
  if (r <= ds[0].t) return ds[0][f]!;
  const cuoi = ds[ds.length - 1];
  if (r >= cuoi.t) return cuoi[f]!;
  let i = 0;
  while (i < ds.length - 2 && r >= ds[i + 1].t) i += 1;
  const a = ds[i];
  const b = ds[i + 1];
  const u = apEm(a.em, (r - a.t) / Math.max(1e-6, b.t - a.t));
  return a[f]! + (b[f]! - a[f]!) * u;
}

/** Giá trị khung hoá ở giây r (từ đầu lớp). Không có khoá ⇒ giá trị gốc của lớp. */
export function noiSuy(l: CoBan, r: number): GiaTriLop {
  const g = giaTriGoc(l);
  const k = l.khoa;
  if (!k || !k.length) return g;
  for (const f of TRUONG_KHOA) {
    const goc = f === 'veTu' ? g.veTu ?? 0 : f === 'veDen' ? g.veDen ?? 1 : g[f];
    if (goc === undefined && !k.some((x) => x[f] !== undefined)) continue;
    g[f] = noiSuyTruong(k, f, r, goc ?? 0);
  }
  g.doMo = kep(g.doMo);
  return g;
}

/**
 * Giá trị thuộc tính ở giây dựng t: khung hoá rồi BIỂU THỨC (J4, `shared/bieuThuc.ts`) — `value` trong biểu thức là
 * giá trị sau khung hoá. `dsLop` cho `lop("id").x`; `sau` chặn vòng tham chiếu (lớp A theo B theo A…).
 */
export function giaTriLop(l: CoBan, t: number, dsLop?: readonly CoBan[], sau = 0): GiaTriLop {
  const r = t - l.batDau;
  const g = noiSuy(l, r);
  const bt = l.bieuThuc;
  if (!bt || sau > 3) return g;
  const id = l.id ?? '';
  for (const f of Object.keys(bt) as ThuocTinhBt[]) {
    const s = bt[f];
    const value = f === 'veTu' ? g.veTu ?? 0 : f === 'veDen' ? g.veDen ?? 1 : g[f];
    if (!s || value === undefined) continue;
    g[f] = tinhBieuThuc(s, {
      time: t, t: r, value, seed: bamChuoi(`${id}:${f}`),
      khungHoa: (rr) => { const v = noiSuy(l, rr)[f]; return v ?? value; },
      lop: (idKhac, ten) => {
        const o = dsLop?.find((x) => x.id === idKhac);
        if (!o) return 0;
        if (ten === 'batDau') return o.batDau;
        if (ten === 'ketThuc') return o.ketThuc;
        const v = (o === l ? noiSuy(o, r) : giaTriLop(o, t, dsLop, sau + 1))[ten as TruongKhoa];
        return v ?? (ten === 'veDen' ? 1 : 0);
      },
    });
  }
  g.doMo = kep(g.doMo);
  if (g.veTu !== undefined) g.veTu = kep(g.veTu);
  if (g.veDen !== undefined) g.veDen = kep(g.veDen);
  if (g.tiLe <= 0) g.tiLe = 0.001;
  return g;
}

/** Ảnh hưởng của hiệu ứng vào/ra: p = 0 (chưa hiện) … 1 (đã hiện hẳn). */
function hieuUngVao(kieu: KieuVao, p: number): Partial<TrangThaiHinh> & { doMoNhan: number; tiLeNhan: number } {
  const q = 1 - p;
  switch (kieu) {
    case 'mo': return { doMoNhan: apEm('ra', p), tiLeNhan: 1 };
    case 'phong': return { doMoNhan: apEm('ra', p), tiLeNhan: 0.4 + 0.6 * apEm('ra', p) };
    case 'thu': return { doMoNhan: apEm('ra', p), tiLeNhan: 1 + 0.8 * apEm('vao', q) };
    case 'truot-len': return { doMoNhan: apEm('ra', p), tiLeNhan: 1, dy: 0.12 * apEm('vao', q) };
    case 'truot-xuong': return { doMoNhan: apEm('ra', p), tiLeNhan: 1, dy: -0.12 * apEm('vao', q) };
    case 'truot-trai': return { doMoNhan: apEm('ra', p), tiLeNhan: 1, dx: 0.25 * apEm('vao', q) };
    case 'truot-phai': return { doMoNhan: apEm('ra', p), tiLeNhan: 1, dx: -0.25 * apEm('vao', q) };
    case 'nhoe': return { doMoNhan: apEm('ra', p), tiLeNhan: 1 + 0.08 * q, nhoe: 40 * q };
    case 'nay': return { doMoNhan: kep(p * 3), tiLeNhan: Math.max(0, apEm('nay', p)) };
    case 'xoay': return { doMoNhan: apEm('ra', p), tiLeNhan: 0.5 + 0.5 * apEm('ra', p), xoay: -90 * apEm('vao', q) };
    default: return { doMoNhan: 1, tiLeNhan: 1 };
  }
}

/** Trạng thái vẽ của lớp ở giây t (thời gian dựng). */
export function trangThaiHinh(l: CoBan, t: number, dsLop?: readonly CoBan[]): TrangThaiHinh {
  const r = t - l.batDau;
  const g = giaTriLop(l, t, dsLop);
  const s: TrangThaiHinh = { ...g, dx: 0, dy: 0, nhoe: 0 };
  const h = l.hoatHinh;
  if (h) {
    const dai = l.ketThuc - l.batDau;
    const ap = (e: ReturnType<typeof hieuUngVao>) => {
      s.doMo *= e.doMoNhan;
      s.tiLe *= e.tiLeNhan;
      s.dx += e.dx ?? 0;
      s.dy += e.dy ?? 0;
      s.xoay += e.xoay ?? 0;
      s.nhoe = Math.max(s.nhoe, e.nhoe ?? 0);
    };
    if (h.vao !== 'khong' && r < h.daiVao) ap(hieuUngVao(h.vao, r / Math.max(1e-3, h.daiVao)));
    if (h.ra !== 'khong' && r > dai - h.daiRa) {
      const e = hieuUngVao(h.ra, (dai - r) / Math.max(1e-3, h.daiRa));
      // Ra = vào chạy ngược, nhưng trượt đi tiếp theo cùng hướng thay vì quay lại.
      ap({ ...e, dx: e.dx !== undefined ? -e.dx : undefined, dy: e.dy !== undefined ? -e.dy : undefined });
    }
  }
  return s;
}

/** Tách nội dung chữ thành từ (giữ xuống dòng). */
export function tachTu(noiDung: string): Array<{ tu: string; dong: number }> {
  const ra: Array<{ tu: string; dong: number }> = [];
  noiDung.split('\n').forEach((d, i) => { for (const w of d.split(/\s+/).filter(Boolean)) ra.push({ tu: w, dong: i }); });
  return ra;
}

/** Mốc hiện của từng từ (giây từ đầu lớp) — theo `tu[]` nếu có đủ, không thì rải đều theo độ dài từ. */
export function mocTu(cd: ChuDong, soTu: number, daiLop: number, cacTu?: string[]): number[] {
  if (cd.tu.length >= soTu) return cd.tu.slice(0, soTu);
  const khung = daiLop * 0.7;
  if (cacTu && cacTu.length === soTu) {
    const nang = cacTu.map((w) => 1 + w.length * 0.15);
    const tong = nang.reduce((a, b) => a + b, 0);
    let acc = 0;
    return nang.map((n) => { const v = (acc / tong) * khung; acc += n; return v; });
  }
  return Array.from({ length: soTu }, (_, i) => (i / Math.max(1, soTu)) * khung);
}

/** Trạng thái một từ ở giây r (từ đầu lớp): hien 0..1, nhoè, phóng, đã "hát" (karaoke). */
export function trangThaiTu(cd: ChuDong, moc: number, mocSau: number | null, r: number): { hien: number; nhoe: number; tiLe: number; daHat: number } {
  const p = kep((r - moc) / Math.max(0.02, cd.daiTu));
  if (cd.kieu === 'karaoke') {
    const ket = mocSau ?? moc + cd.daiTu * 2;
    return { hien: 1, nhoe: 0, tiLe: 1, daHat: kep((r - moc) / Math.max(0.02, ket - moc)) };
  }
  if (cd.kieu === 'go-chu') return { hien: r >= moc ? 1 : 0, nhoe: 0, tiLe: 1, daHat: 1 };
  if (cd.kieu === 'nay-tu') return { hien: kep(p * 3), nhoe: 0, tiLe: Math.max(0, apEm('nay', p)), daHat: 1 };
  // Bật (Hormozi): bật nhanh từ 55 % lên hơi quá cỡ rồi về đúng cỡ — gọn, không nhoè.
  if (cd.kieu === 'pop-tu') return { hien: kep(p * 4), nhoe: 0, tiLe: 0.55 + 0.45 * Math.max(0, apEm('nay', p)), daHat: 1 };
  // Đập (kinetic): từ lao từ cỡ 2,4× xuống đúng cỡ, nhoè nhẹ lúc đầu.
  if (cd.kieu === 'zoom-tu') return { hien: apEm('ra', kep(p * 1.6)), nhoe: 14 * (1 - apEm('ra', p)), tiLe: 1 + 1.4 * (1 - apEm('ra', p)), daHat: 1 };
  return { hien: apEm('ra', p), nhoe: cd.nhoe ? 30 * (1 - apEm('ra', p)) : 0, tiLe: 1 + (cd.nhoe ? 0.12 : 0) * (1 - apEm('ra', p)), daHat: 1 };
}

/**
 * Các khoảng (giây dựng) lớp đang CHUYỂN ĐỘNG — bản xuất vẽ từng khung trong các khoảng này, ngoài ra một ảnh tĩnh.
 */
export function khoangDong(l: CoBan & { chuDong?: ChuDong; noiDung?: string; loai?: string; dong?: boolean; baChieu?: BaChieu; thiSai?: ThiSai; demSo?: DemSo; lottie?: LopLottie; moHinh?: LopMoHinh }): Array<[number, number]> {
  const ra: Array<[number, number]> = [];
  const a = l.batDau;
  const b = l.ketThuc;
  const them = (x: number, y: number) => { const p = Math.max(a, x); const q = Math.min(b, y); if (q - p > 1e-4) ra.push([p, q]); };
  if (l.dong) them(a, b); // sticker động: đổi khung suốt thời gian hiện
  for (const [x, y] of khoangDongMoRong(l)) them(x, y); // 3D xoay / parallax / đếm số
  for (const [x, y] of khoangDongLopDong(l)) them(x, y); // hoạt hình Lottie / hoạt hoạ glTF
  if (l.khoa && l.khoa.length > 1) them(a + l.khoa[0].t, a + l.khoa[l.khoa.length - 1].t);
  // Biểu thức theo thời gian (wiggle, loop, time, lop()) ⇒ đổi suốt thời gian hiện.
  if (l.bieuThuc && Object.values(l.bieuThuc).some((x) => typeof x === 'string' && phuThuocThoiGian(x))) them(a, b);
  if (l.hoatHinh) {
    if (l.hoatHinh.vao !== 'khong') them(a, a + l.hoatHinh.daiVao);
    if (l.hoatHinh.ra !== 'khong') them(b - l.hoatHinh.daiRa, b);
  }
  if (l.chuDong && typeof l.noiDung === 'string') {
    const tu = tachTu(l.noiDung);
    const moc = mocTu(l.chuDong, tu.length, b - a, tu.map((x) => x.tu));
    if (l.chuDong.kieu === 'karaoke') them(a + (moc[0] ?? 0), a + (moc[moc.length - 1] ?? 0) + l.chuDong.daiTu * 2);
    else if (l.chuDong.kieu === 'go-chu') for (const m of moc) them(a + m, a + m + 0.001);
    else for (const m of moc) them(a + m, a + m + l.chuDong.daiTu);
  }
  ra.sort((p, q) => p[0] - q[0]);
  const gop: Array<[number, number]> = [];
  for (const k of ra) {
    const p = gop[gop.length - 1];
    if (p && k[0] <= p[1] + 1e-4) p[1] = Math.max(p[1], k[1]);
    else gop.push([k[0], k[1]]);
  }
  return gop;
}

export const coChuyenDong = (l: { khoa?: KhoaHinh[]; hoatHinh?: HoatHinh; chuDong?: ChuDong; bieuThuc?: BieuThuc }) =>
  !!((l.khoa && l.khoa.length > 1) || (l.bieuThuc && Object.keys(l.bieuThuc).length) || (l.hoatHinh && (l.hoatHinh.vao !== 'khong' || l.hoatHinh.ra !== 'khong')) || l.chuDong);
