/**
 * Phần lệnh của lớp hình + biểu thức (J4) — `lenh.ts` chỉ chuyển tiếp sang đây để tệp lệnh chung đỡ phình.
 * Thuần, trả lớp THÔ (lệnh gọi `chuanHoaLop` sau).
 */
import { phanTich, THUOC_TINH_BT, type ThuocTinhBt } from './bieuThuc';
import { hopTuDiem, TEN_KIEU_HINH, type Diem } from './hinh';
import { noiSuy, TRUONG_BIEN_HINH, TRUONG_KHOA, type Em, type KhoaHinh, type TruongKhoa } from './hoatHinh';
import type { KieuHinh, Lop } from './duAn';

const so = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const laDiem = (v: unknown): v is Diem => Array.isArray(v) && v.length >= 2 && so(v[0]) && so(v[1]);

/** Thuộc tính thô của lớp hình mới từ lệnh themHinh: `tu`/`den` (đường, mũi tên) hoặc `diemKhung` (tự do), toạ độ khung 0..1. */
export function thoHinhMoi(lenh: { kieu: KieuHinh; thuocTinh?: Record<string, unknown>; tu?: unknown; den?: unknown; diemKhung?: unknown }): Record<string, unknown> {
  const tt: Record<string, unknown> = { rong: 0.3, cao: 0.2, ...(lenh.thuocTinh ?? {}) };
  const ds = Array.isArray(lenh.diemKhung) ? lenh.diemKhung.filter(laDiem).slice(0, 400) : laDiem(lenh.tu) && laDiem(lenh.den) ? [lenh.tu, lenh.den] : [];
  if (ds.length >= 2 && (lenh.kieu === 'duong' || lenh.kieu === 'tu-do')) Object.assign(tt, hopTuDiem(ds.map((p) => [p[0], p[1]])));
  return { ...tt, loai: 'hinh', kieu: lenh.kieu, ten: typeof tt.ten === 'string' && tt.ten ? tt.ten : TEN_KIEU_HINH[lenh.kieu] ?? 'Hình' };
}

/**
 * Khoá mới ở giây r (từ đầu lớp) cho datKhoa: chỉ mang những trường đang được khung hoá ở lớp (hoặc vừa được đặt),
 * lấy giá trị đang hiện — để khoá vẽ dần không vô tình khung hoá vị trí (kéo lớp vẫn dời cả lớp).
 */
export function khoaMoi(cu: Lop, r: number, thayDoi: Record<string, unknown>): KhoaHinh {
  const ds = cu.khoa ?? [];
  const g = noiSuy(cu, r) as unknown as Record<string, number | undefined>;
  const coTruong = (f: TruongKhoa) => ds.some((k) => k[f] !== undefined) || so(thayDoi[f]);
  const bienHinh = TRUONG_BIEN_HINH.some(coTruong) || !TRUONG_KHOA.some(coTruong);
  const k: KhoaHinh = { t: r, em: 'vao-ra' };
  for (const f of TRUONG_KHOA) {
    const la = (TRUONG_BIEN_HINH as readonly string[]).includes(f) ? bienHinh : coTruong(f);
    if (la) (k as unknown as Record<string, number>)[f] = g[f] ?? (f === 'veDen' ? 1 : 0);
  }
  return k;
}

/** Đặt một trường của khoá tại r (gộp vào khoá cách < 1/60 s, không thì thêm khoá chỉ có trường đó). */
function datTruong(ds: KhoaHinh[], r: number, f: TruongKhoa, v: number, em: Em): void {
  const j = ds.findIndex((k) => Math.abs(k.t - r) < 1 / 60);
  if (j >= 0) ds[j] = { ...ds[j], [f]: v, em };
  else ds.push({ t: r, em, [f]: v });
}

const conTruong = (k: KhoaHinh) => TRUONG_KHOA.some((f) => k[f] !== undefined);

/**
 * Vẽ dần (trim path) cho lớp hình: nét hiện từ 0 → hết trong `dai` giây bắt đầu ở giây dựng `batDau` (mặc định đầu
 * lớp); `xoaDan` thì nét rút đi từ đầu (veTu 0 → 1). `bo` = bỏ hiệu ứng vẽ dần. Trả `khoa` mới + `veDan` gốc.
 */
export function apVeDan(cu: Lop, lenh: { batDau?: unknown; dai?: unknown; em?: unknown; xoaDan?: unknown; bo?: unknown }): { khoa: KhoaHinh[]; veDan?: { tu: number; den: number } } | string {
  if (cu.loai !== 'hinh') return 'Vẽ dần chỉ dùng cho lớp hình (chữ nhật, elip, đường, mũi tên…).';
  const dai0 = cu.ketThuc - cu.batDau;
  const ds = (cu.khoa ?? []).map((k) => { const x = { ...k }; delete x.veTu; delete x.veDen; return x; }).filter(conTruong);
  if (lenh.bo === true) return { khoa: ds, veDan: undefined };
  const em: Em = typeof lenh.em === 'string' && ['tuyen', 'vao', 'ra', 'vao-ra', 'nay', 'giu'].includes(lenh.em) ? (lenh.em as Em) : 'vao-ra';
  const r0 = Math.max(0, Math.min(dai0, (so(lenh.batDau) ? lenh.batDau : cu.batDau) - cu.batDau));
  const dai = Math.max(0.05, Math.min(30, so(lenh.dai) ? lenh.dai : 0.6));
  datTruong(ds, r0, 'veDen', 0, em);
  datTruong(ds, Math.min(dai0, r0 + dai), 'veDen', 1, em);
  const xd = (typeof lenh.xoaDan === 'object' && lenh.xoaDan ? lenh.xoaDan : null) as { batDau?: unknown; dai?: unknown } | null;
  if (xd) {
    const dx = Math.max(0.05, Math.min(30, so(xd.dai) ? xd.dai : dai));
    const rx = Math.max(0, Math.min(dai0 - 0.05, (so(xd.batDau) ? xd.batDau : cu.ketThuc - dx) - cu.batDau));
    datTruong(ds, rx, 'veTu', 0, em);
    datTruong(ds, Math.min(dai0, rx + dx), 'veTu', 1, em);
  }
  ds.sort((a, b) => a.t - b.t);
  return { khoa: ds, veDan: undefined };
}

/** Kiểm biểu thức của lệnh datBieuThuc; trả lỗi tiếng Việt hoặc null. */
export function loiBieuThuc(thuocTinh: unknown, bieuThuc: unknown, lop: readonly Lop[]): string | null {
  if (typeof thuocTinh !== 'string' || !(THUOC_TINH_BT as readonly string[]).includes(thuocTinh)) return `thuocTinh phải là một trong: ${THUOC_TINH_BT.join(', ')}.`;
  if (bieuThuc === null || bieuThuc === '') return null;
  if (typeof bieuThuc !== 'string') return 'bieuThuc phải là chuỗi (hoặc null để bỏ).';
  const r = phanTich(bieuThuc);
  if (r.loi) return `Biểu thức lỗi: ${r.loi}.`;
  for (const m of bieuThuc.matchAll(/lop\(\s*["']([^"']+)["']\s*\)/g)) if (!lop.some((l) => l.id === m[1])) return `Biểu thức tham chiếu lớp "${m[1]}" không có trong dự án.`;
  return null;
}

export type { ThuocTinhBt };
