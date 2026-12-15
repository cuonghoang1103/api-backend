/**
 * Phần "3D / motion" của lớp phủ — THUẦN (không DOM, không three.js): kiểu dữ liệu + chuẩn hoá + tư thế theo thời gian.
 *
 *  - `baChieu` (lớp chữ, lớp ảnh/logo): khối 3D THẬT dựng bằng three.js ở renderer (`renderer/dung/baChieu.ts`) —
 *    ở đây chỉ có tham số và hàm `tuThe3d` (góc xoay / độ lùi ở giây r) để xem trước và bản xuất ra cùng một hình.
 *  - `thiSai` (lớp ảnh): parallax 2.5D — ảnh tĩnh + bản đồ chiều sâu (tệp tài nguyên) + máy quay ảo `mayQuayThiSai`.
 *  - `demSo` (lớp chữ): số chạy từ A tới B; `chuDemSo` trả chuỗi ở giây r.
 *  - `neo` (lớp chữ): x là MÉP trái/phải của chữ thay vì tâm — để các dòng của mẫu motion thẳng mép dù chữ dài ngắn.
 *
 * Thời gian r luôn là giây tính từ đầu lớp.
 */
import { laDuongKho } from './kho';

export type ChatLieu3d = 'kim-loai' | 'bong' | 'nhua' | 'neon' | 'dat-set';
export const TEN_CHAT_LIEU: Record<ChatLieu3d, string> = { 'kim-loai': 'Kim loại', bong: 'Bóng', nhua: 'Nhựa mờ', neon: 'Neon', 'dat-set': 'Đất sét' };

export type Dong3d = 'khong' | 'xoay' | 'lac' | 'bay-vao' | 'lat' | 'troi';
export const TEN_DONG_3D: Record<Dong3d, string> = { khong: 'Đứng yên', xoay: 'Xoay tròn', lac: 'Lắc qua lại', 'bay-vao': 'Bay vào', lat: 'Lật lên', troi: 'Trôi nhẹ' };

export interface BaChieu {
  /** Độ dày khối 0,02..1 (1 ≈ dày bằng 60 % cỡ chữ / 25 % bề rộng logo). */
  day: number;
  chatLieu: ChatLieu3d;
  dong: Dong3d;
  /** Hệ số tốc độ chuyển động 0,1..5. */
  tocDo: number;
  /** Nghiêng cố định (độ): quanh trục ngang / trục dọc. */
  nghiengX: number;
  nghiengY: number;
  /** Màu mặt bên (thiếu = cùng màu mặt trước; logo ảnh: màu trung bình của ảnh). */
  mauCanh?: string;
  /**
   * Ánh sáng môi trường HDRI (đường dẫn kho của tệp `.hdr` equirect, loại kho `hdri`) — thay phòng studio dựng sẵn:
   * phản chiếu + chiếu sáng theo ảnh 360°. Thiếu = môi trường mặc định.
   */
  hdri?: string;
  /** Độ sáng môi trường HDRI 0,1..3 (1 = như ảnh). */
  hdriSang?: number;
  /** Xoay môi trường HDRI quanh trục dọc (độ, −180..180) — đổi hướng nguồn sáng chính. */
  hdriXoay?: number;
}

export type KieuThiSai = 'zoom' | 'lia-ngang' | 'lia-doc' | 'vong' | 'lac';
export const TEN_THI_SAI: Record<KieuThiSai, string> = { zoom: 'Tiến vào (dolly)', 'lia-ngang': 'Lia ngang', 'lia-doc': 'Lia dọc', vong: 'Vòng tròn', lac: 'Đung đưa' };

export interface ThiSai {
  /** Bản đồ chiều sâu (xám, trắng = gần) — tên tệp trong `tai-nguyen/` do main tạo. */
  tep: string;
  kieu: KieuThiSai;
  /** Độ mạnh 0..1. */
  manh: number;
  tocDo: number;
}

export interface DemSo {
  tu: number;
  den: number;
  /** Số chữ số thập phân 0..3. */
  thapPhan: number;
  truoc: string;
  sau: string;
  /** Chạy trong bao nhiêu giây (0 = 80 % độ dài lớp). */
  dai: number;
  /** Ngăn hàng nghìn bằng dấu chấm (1.250.000). */
  nhom: boolean;
}

export type NeoChu = 'trai' | 'phai';

const kep = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const so = (v: unknown, md: number, a: number, b: number): number => (typeof v === 'number' && Number.isFinite(v) ? kep(v, a, b) : md);
const mot = <T extends string>(v: unknown, ds: readonly T[], md: T): T => (ds.includes(v as T) ? (v as T) : md);
const laMau = (v: unknown): v is string => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);
const laTep = (v: unknown): v is string => typeof v === 'string' && /^[a-f0-9]{8,64}\.(png|jpe?g|webp)$/i.test(v);
/** Đường dẫn kho của tệp HDRI: tương đối, không `..`, đuôi `.hdr` (Radiance). */
export const laTepHdri = (v: unknown): v is string => laDuongKho(v) && /\.hdr$/i.test(v);

export const CHAT_LIEU: ChatLieu3d[] = ['kim-loai', 'bong', 'nhua', 'neon', 'dat-set'];
export const DONG_3D: Dong3d[] = ['khong', 'xoay', 'lac', 'bay-vao', 'lat', 'troi'];
export const KIEU_THI_SAI: KieuThiSai[] = ['zoom', 'lia-ngang', 'lia-doc', 'vong', 'lac'];

export const BA_CHIEU_MAC_DINH: BaChieu = { day: 0.5, chatLieu: 'kim-loai', dong: 'lac', tocDo: 1, nghiengX: 0, nghiengY: 0 };

export function chuanHoaBaChieu(v: unknown): BaChieu | undefined {
  if (v === true) return { ...BA_CHIEU_MAC_DINH };
  if (typeof v !== 'object' || !v) return undefined;
  const o = v as Record<string, unknown>;
  return {
    day: so(o.day, 0.5, 0.02, 1),
    chatLieu: mot(o.chatLieu, CHAT_LIEU, 'kim-loai'),
    dong: mot(o.dong, DONG_3D, 'khong'),
    tocDo: so(o.tocDo, 1, 0.1, 5),
    nghiengX: so(o.nghiengX, 0, -80, 80),
    nghiengY: so(o.nghiengY, 0, -80, 80),
    ...(laMau(o.mauCanh) ? { mauCanh: o.mauCanh.toLowerCase() } : {}),
    ...(laTepHdri(o.hdri) ? { hdri: o.hdri, hdriSang: so(o.hdriSang, 1, 0.1, 3), hdriXoay: so(o.hdriXoay, 0, -180, 180) } : {}),
  };
}

export function chuanHoaThiSai(v: unknown): ThiSai | undefined {
  if (typeof v !== 'object' || !v) return undefined;
  const o = v as Record<string, unknown>;
  if (!laTep(o.tep)) return undefined;
  return { tep: o.tep, kieu: mot(o.kieu, KIEU_THI_SAI, 'zoom'), manh: so(o.manh, 0.6, 0, 1), tocDo: so(o.tocDo, 1, 0.1, 5) };
}

export function chuanHoaDemSo(v: unknown): DemSo | undefined {
  if (typeof v !== 'object' || !v) return undefined;
  const o = v as Record<string, unknown>;
  const chu = (x: unknown) => (typeof x === 'string' ? x.replace(/[\u0000\n]/g, '').slice(0, 16) : '');
  return {
    tu: so(o.tu, 0, -1e12, 1e12), den: so(o.den, 100, -1e12, 1e12), thapPhan: Math.round(so(o.thapPhan, 0, 0, 3)),
    truoc: chu(o.truoc), sau: chu(o.sau), dai: so(o.dai, 0, 0, 600), nhom: o.nhom !== false,
  };
}

/** Trường mở rộng của lớp chữ (gọi từ `chuanHoaLop`). */
export function moRongChu(o: Record<string, unknown>): { baChieu?: BaChieu; demSo?: DemSo; neo?: NeoChu } {
  const bc = chuanHoaBaChieu(o.baChieu);
  const ds = chuanHoaDemSo(o.demSo);
  return { ...(bc ? { baChieu: bc } : {}), ...(ds ? { demSo: ds } : {}), ...(o.neo === 'trai' || o.neo === 'phai' ? { neo: o.neo } : {}) };
}

/** Trường mở rộng của lớp ảnh. */
export function moRongAnh(o: Record<string, unknown>): { baChieu?: BaChieu; thiSai?: ThiSai } {
  const ts = chuanHoaThiSai(o.thiSai);
  // Parallax và khối 3D không dùng cùng lúc — parallax thắng (ảnh chụp), logo thì không có bản đồ sâu.
  const bc = ts ? undefined : chuanHoaBaChieu(o.baChieu);
  return { ...(bc ? { baChieu: bc } : {}), ...(ts ? { thiSai: ts } : {}) };
}

// ── Tư thế 3D theo thời gian ────────────────────────────────────────────────

const raBa = (x: number) => 1 - (1 - kep(x)) ** 3;
const raNay = (x: number) => { const c1 = 1.70158; const c3 = c1 + 1; const u = kep(x); return 1 + c3 * (u - 1) ** 3 + c1 * (u - 1) ** 2; };

/** Thời gian (giây) của chuyển động một lần (bay vào / lật). */
export const dai3d = (bc: BaChieu): number => (bc.dong === 'bay-vao' ? 1.2 : bc.dong === 'lat' ? 0.9 : 0) / bc.tocDo;

export interface TuThe3d {
  /** Góc xoay (độ) quanh trục ngang, trục dọc. */
  rx: number;
  ry: number;
  /** Lùi ra xa (bội số cạnh dài của hộp; 0 = tại chỗ). */
  xa: number;
  /** Dời dọc (bội số chiều cao hộp, dương = xuống). */
  dy: number;
  doMo: number;
}

export function tuThe3d(bc: BaChieu, r: number): TuThe3d {
  const s: TuThe3d = { rx: bc.nghiengX, ry: bc.nghiengY, xa: 0, dy: 0, doMo: 1 };
  const t = Math.max(0, r) * bc.tocDo;
  switch (bc.dong) {
    case 'xoay': s.ry += (t / 4) * 360; break;
    case 'lac': s.ry += 28 * Math.sin((2 * Math.PI * t) / 3); s.rx += 6 * Math.sin((2 * Math.PI * t) / 4.1); break;
    case 'troi': s.ry += 12 * Math.sin((2 * Math.PI * t) / 5); s.rx += 5 * Math.cos((2 * Math.PI * t) / 6.3); s.dy = 0.06 * Math.sin((2 * Math.PI * t) / 3.2); break;
    case 'bay-vao': { const p = t / 1.2; const e = raBa(p); s.ry += (1 - e) * -120; s.rx += (1 - e) * 35; s.xa = (1 - e) * 5; s.doMo = kep(p * 4); break; }
    case 'lat': { const p = t / 0.9; s.rx += (1 - raNay(p)) * -95; s.doMo = kep(p * 5); break; }
    default: break;
  }
  return s;
}

/** Máy quay ảo của parallax ở giây r: dời (đơn vị UV, nhân với (sâu − 0,5)), phóng (tâm), tiến (dolly: gần nở nhanh hơn xa). */
export function mayQuayThiSai(ts: ThiSai, r: number, dai: number): { dx: number; dy: number; phong: number; tien: number } {
  const u = kep(r / Math.max(0.1, dai));
  const m = ts.manh * 0.05;
  const w = (2 * Math.PI * Math.max(0, r) * ts.tocDo) / 6;
  const le = 1 + ts.manh * 0.1; // phóng nền để mép ảnh không lộ khi dời
  switch (ts.kieu) {
    case 'lia-ngang': return { dx: m * (2 * kep(u * ts.tocDo) - 1), dy: 0, phong: le, tien: 0 };
    case 'lia-doc': return { dx: 0, dy: m * (2 * kep(u * ts.tocDo) - 1), phong: le, tien: 0 };
    case 'vong': return { dx: m * Math.cos(w), dy: m * 0.6 * Math.sin(w), phong: le, tien: 0 };
    case 'lac': return { dx: m * Math.sin(w), dy: 0, phong: le, tien: 0 };
    default: { const p = kep(u * ts.tocDo); return { dx: 0, dy: 0, phong: 1.02 + ts.manh * 0.1 * p, tien: ts.manh * 0.22 * p }; }
  }
}

// ── Đếm số ──────────────────────────────────────────────────────────────────

export function dinhDangSo(v: number, thapPhan: number, nhom: boolean): string {
  const am = v < 0 && Math.abs(v) >= 0.5 * 10 ** -thapPhan;
  const [nguyen, le] = Math.abs(v).toFixed(thapPhan).split('.');
  const n = nhom ? nguyen.replace(/\B(?=(\d{3})+(?!\d))/g, '.') : nguyen;
  return `${am ? '−' : ''}${n}${le ? `,${le}` : ''}`;
}

/** Thời gian chạy số của lớp dài `daiLop` giây. */
export const daiDemSo = (ds: DemSo, daiLop: number): number => Math.min(daiLop, ds.dai > 0 ? ds.dai : daiLop * 0.8);

/** Chuỗi hiện ở giây r (r ≥ thời gian chạy ⇒ số cuối). */
export function chuDemSo(ds: DemSo, r: number, daiLop: number): string {
  const p = raBa(r / Math.max(0.05, daiDemSo(ds, daiLop)));
  const v = p >= 1 ? ds.den : ds.tu + (ds.den - ds.tu) * p;
  return `${ds.truoc}${dinhDangSo(v, ds.thapPhan, ds.nhom)}${ds.sau}`;
}

/** Khoảng (giây dựng) lớp đổi hình vì 3D / parallax / đếm số — `khoangDong` gộp thêm vào. */
export function khoangDongMoRong(l: { batDau: number; ketThuc: number; baChieu?: BaChieu; thiSai?: ThiSai; demSo?: DemSo }): Array<[number, number]> {
  const ra: Array<[number, number]> = [];
  const a = l.batDau;
  const b = l.ketThuc;
  if (l.thiSai && l.thiSai.manh > 0) ra.push([a, b]);
  if (l.baChieu) {
    const d = l.baChieu.dong;
    if (d === 'xoay' || d === 'lac' || d === 'troi') ra.push([a, b]);
    else if (d !== 'khong') ra.push([a, Math.min(b, a + dai3d(l.baChieu))]);
  }
  if (l.demSo && l.demSo.tu !== l.demSo.den) ra.push([a, a + daiDemSo(l.demSo, b - a)]);
  return ra;
}
