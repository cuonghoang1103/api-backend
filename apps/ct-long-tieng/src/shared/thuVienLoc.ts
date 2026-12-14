/**
 * Dữ liệu RIÊNG của người dùng về thư viện (không nằm trong thư mục video): vị trí đang xem, đã xem, bộ sưu tập.
 * Lưu ở `<dữ liệu app>/thu-vien-nguoi-dung.json`. Cùng với lọc + sắp xếp — hàm thuần, có test.
 */
import type { MucThuVien } from './ipc';
import { khopTimKiem } from './thuVien';

export interface XemMuc {
  /** Giây đang xem tới. */
  viTri: number;
  thoiLuong: number;
  daXem: boolean;
  capNhat: string;
}

export interface BoSuuTap {
  id: string;
  ten: string;
  mau: string;
}

export interface NguoiDungThuVien {
  xem: Record<string, XemMuc>;
  boSuuTap: BoSuuTap[];
  /** mã mục ⇒ danh sách mã bộ sưu tập. */
  gan: Record<string, string[]>;
}

export const MAU_BO_SUU_TAP = ['#22d3e6', '#5fdc9f', '#f5b94f', '#ff8a7a', '#6cb4ff', '#e7e7ea'] as const;

export function nguoiDungRong(): NguoiDungThuVien {
  return { xem: {}, boSuuTap: [], gan: {} };
}

const laMa = (v: unknown): v is string => typeof v === 'string' && v.length > 0 && v.length <= 255 && !/[\\/\u0000]/.test(v);

export function chuanHoaNguoiDung(v: unknown): NguoiDungThuVien {
  const ra = nguoiDungRong();
  if (typeof v !== 'object' || v === null) return ra;
  const o = v as Record<string, unknown>;
  if (Array.isArray(o.boSuuTap)) {
    for (const b of o.boSuuTap.slice(0, 200)) {
      const x = (b ?? {}) as Record<string, unknown>;
      if (typeof x.id !== 'string' || !/^[a-z0-9-]{1,40}$/.test(x.id) || typeof x.ten !== 'string' || !x.ten.trim()) continue;
      if (ra.boSuuTap.some((y) => y.id === x.id)) continue;
      ra.boSuuTap.push({ id: x.id, ten: x.ten.trim().slice(0, 60), mau: MAU_BO_SUU_TAP.includes(x.mau as never) ? (x.mau as string) : MAU_BO_SUU_TAP[0] });
    }
  }
  const coBst = new Set(ra.boSuuTap.map((b) => b.id));
  if (typeof o.gan === 'object' && o.gan) {
    for (const [k, ds] of Object.entries(o.gan as Record<string, unknown>)) {
      if (!laMa(k) || !Array.isArray(ds)) continue;
      const loc = [...new Set(ds.filter((x): x is string => typeof x === 'string' && coBst.has(x)))];
      if (loc.length) ra.gan[k] = loc;
    }
  }
  if (typeof o.xem === 'object' && o.xem) {
    for (const [k, x] of Object.entries(o.xem as Record<string, unknown>)) {
      if (!laMa(k) || typeof x !== 'object' || !x) continue;
      const y = x as Record<string, unknown>;
      const so = (n: unknown) => (typeof n === 'number' && Number.isFinite(n) && n >= 0 ? Math.min(n, 1e6) : 0);
      ra.xem[k] = {
        viTri: so(y.viTri),
        thoiLuong: so(y.thoiLuong),
        daXem: y.daXem === true,
        capNhat: typeof y.capNhat === 'string' ? y.capNhat.slice(0, 40) : new Date(0).toISOString(),
      };
    }
  }
  return ra;
}

export type TrangThaiXem = 'chua-xem' | 'dang-xem' | 'da-xem';

/** Đã xem = đánh dấu tay hoặc xem quá 95 %; đang xem dở = đã qua 5 s mà chưa tới đó. */
export function trangThaiXem(x: XemMuc | undefined): TrangThaiXem {
  if (!x) return 'chua-xem';
  if (x.daXem) return 'da-xem';
  if (x.thoiLuong > 0 && x.viTri >= x.thoiLuong * 0.95) return 'da-xem';
  if (x.viTri >= 5) return 'dang-xem';
  return 'chua-xem';
}

/** Ghi vị trí xem mới — tự gắn "đã xem" khi tới gần cuối. */
export function capNhatViTri(cu: XemMuc | undefined, viTri: number, thoiLuong: number, bayGio: string): XemMuc {
  const tl = thoiLuong > 0 ? thoiLuong : cu?.thoiLuong ?? 0;
  const den = Math.max(0, Math.min(viTri, tl || viTri));
  return { viTri: den, thoiLuong: tl, daXem: (cu?.daXem ?? false) || (tl > 0 && den >= tl * 0.95), capNhat: bayGio };
}

export type SapXep = 'ngay-moi' | 'ngay-cu' | 'ten' | 'thoi-luong' | 'dung-luong' | 'xem-gan';

export interface BoLoc {
  tim: string;
  /** 'tat-ca' | trạng thái xem | 'da-chinh-sua' | 'tu-quay' | 'bst:<id>' */
  khay: string;
  ngonNgu: 'tat-ca' | 'en' | 'zh' | 'khac';
  sapXep: SapXep;
}

export function locVaSap(ds: MucThuVien[], nd: NguoiDungThuVien, b: BoLoc): MucThuVien[] {
  const ra = ds.filter((m) => {
    if (!khopTimKiem([m.tieuDe, m.nguon, m.link, m.ngay], b.tim)) return false;
    if (b.ngonNgu !== 'tat-ca') {
      const ng = m.ngonNgu === 'en' || m.ngonNgu === 'zh' ? m.ngonNgu : 'khac';
      if (ng !== b.ngonNgu) return false;
    }
    if (b.khay === 'tat-ca') return true;
    if (b.khay === 'da-chinh-sua') return m.daChinhSua;
    if (b.khay === 'tu-quay') return m.loai === 'tu-quay';
    if (b.khay.startsWith('bst:')) return (nd.gan[m.id] ?? []).includes(b.khay.slice(4));
    return trangThaiXem(nd.xem[m.id]) === b.khay;
  });
  const so = (x: number | null) => x ?? -1;
  const ss: Record<SapXep, (a: MucThuVien, c: MucThuVien) => number> = {
    'ngay-moi': (a, c) => c.taoLuc - a.taoLuc || c.id.localeCompare(a.id),
    'ngay-cu': (a, c) => a.taoLuc - c.taoLuc || a.id.localeCompare(c.id),
    ten: (a, c) => a.tieuDe.localeCompare(c.tieuDe, 'vi', { sensitivity: 'base', numeric: true }),
    'thoi-luong': (a, c) => so(c.thoiLuong) - so(a.thoiLuong),
    'dung-luong': (a, c) => c.tongDungLuong - a.tongDungLuong,
    'xem-gan': (a, c) => (nd.xem[c.id]?.capNhat ?? '').localeCompare(nd.xem[a.id]?.capNhat ?? ''),
  };
  return ra.sort(ss[b.sapXep] ?? ss['ngay-moi']);
}

/** Đếm cho các khay bên trái. */
export function demKhay(ds: MucThuVien[], nd: NguoiDungThuVien): Record<string, number> {
  const d: Record<string, number> = { 'tat-ca': ds.length, 'chua-xem': 0, 'dang-xem': 0, 'da-xem': 0, 'da-chinh-sua': 0, 'tu-quay': 0 };
  for (const m of ds) {
    if (m.loai === 'tu-quay') d['tu-quay'] += 1;
    d[trangThaiXem(nd.xem[m.id])] += 1;
    if (m.daChinhSua) d['da-chinh-sua'] += 1;
    for (const b of nd.gan[m.id] ?? []) d[`bst:${b}`] = (d[`bst:${b}`] ?? 0) + 1;
  }
  return d;
}

/** "Bài giảng Docker" ⇒ "bai-giang-docker" (+ hậu tố nếu trùng). */
export function maBoSuuTap(ten: string, daCo: string[]): string {
  const goc = ten.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 32) || 'bo-suu-tap';
  let ma = goc;
  for (let i = 2; daCo.includes(ma); i += 1) ma = `${goc}-${i}`;
  return ma;
}
