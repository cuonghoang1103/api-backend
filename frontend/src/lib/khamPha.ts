/**
 * Khám phá cùng CuongMini — kiểu dữ liệu + gọi API + tiện ích hiển thị.
 *
 * Nguồn dữ liệu: `content/kham-pha/` ở repo gốc, máy chủ phục vụ qua `GET /api/v1/kham-pha` (xem
 * `src/services/khamPha/khamPha.ts`). Kiểu ở đây là bản chép của kiểu máy chủ — đổi một bên thì đổi bên kia.
 *
 * ⚠️ Không import file này từ code máy chủ của Next (page.tsx) để lấy `api`: axios ở đây dùng đường `/api/v1` tương đối,
 * chỉ chạy được trong trình duyệt. Trang máy chủ tự `fetch` bằng `getServerApiBaseUrl()`.
 */
import api from '@/lib/api';
import { anhTuyetDoi } from '@/lib/anhTuyetDoi';
import { biaVe } from '@/lib/khamPhaBia';

export type TrangThaiKP = 'sap-ra' | 'co-video';

export interface DanhMucKP {
  ma: string;
  ten: string;
  bieuTuong: string;
  mau: [string, string];
  thuTu: number;
  moTa: string;
  soVideo?: number;
}

export interface ChuongKP { t: number; ten: string; y?: string }
export interface LienKetKP { href: string; ten: string; loai: 'khoa-hoc' | 'phong-lab' | 'cong-cu' }

export interface TomTatVideoKP {
  slug: string;
  so: number;
  tieuDe: string;
  moTa: string;
  danhMuc: string;
  the: string[];
  thoiLuong: number;
  trangThai: TrangThaiKP;
  bieuTuong: string;
  noiBat: boolean;
  soChuong: number;
  videoUrl?: string;
  /** Video đăng trên YouTube — trình phát youtube-nocookie khi không có mp4 trên R2. */
  youtubeId?: string;
  anhBia?: string;
  ngayRa?: string;
}

export interface VideoKP extends Omit<TomTatVideoKP, 'soChuong'> {
  diemNhan: string[];
  chuong: ChuongKP[];
  khoa: LienKetKP[];
  cauHoi: string[];
  phuDeUrl?: string;
}

export interface DanhSachKP { phienBan: number; danhMuc: DanhMucKP[]; video: TomTatVideoKP[] }
export interface ChiTietKP { video: VideoKP; danhMuc: DanhMucKP | null; dsDanhMuc: DanhMucKP[]; deXuat: TomTatVideoKP[] }

export const khamPhaApi = {
  async danhSach(): Promise<DanhSachKP> {
    const r = await api.get('/kham-pha');
    return r.data.data as DanhSachKP;
  },
  /** `null` = không có video này (404). Lỗi mạng thì ném. */
  async chiTiet(slug: string): Promise<ChiTietKP | null> {
    try {
      const r = await api.get(`/kham-pha/${encodeURIComponent(slug)}`);
      return r.data.data as ChiTietKP;
    } catch (e) {
      if ((e as { response?: { status?: number } }).response?.status === 404) return null;
      throw e;
    }
  },
};

/* ─── Hiển thị ─── */

/** 754 ⇒ "12:34"; 3725 ⇒ "1:02:05". */
export function dongHo(giay: number): string {
  const g = Math.max(0, Math.floor(giay));
  const h = Math.floor(g / 3600);
  const m = Math.floor((g % 3600) / 60);
  const s = g % 60;
  const ss = String(s).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
}

/** Thời lượng cho thẻ: video có thật ⇒ "12:34"; sắp ra ⇒ "~13 phút" (là dự kiến, không giả làm số đo). */
export function nhanThoiLuong(v: Pick<TomTatVideoKP, 'thoiLuong' | 'trangThai'>): string {
  return v.trangThai === 'co-video' ? dongHo(v.thoiLuong) : `~${Math.round(v.thoiLuong / 60)} phút`;
}

/** '2026-12-05' ⇒ '05/12/2026'. */
export function ngayViet(iso?: string): string {
  if (!iso) return '';
  const [y, m, d] = iso.split('-');
  return y && m && d ? `${d}/${m}/${y}` : iso;
}

/** Bỏ dấu + chữ thường — tìm "may tinh" ra "Máy tính". */
export function boDau(s: string): string {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
}

/** Điểm khớp tìm kiếm (0 = không khớp). Mọi từ phải có mặt; tiêu đề nặng hơn thẻ, thẻ nặng hơn mô tả. */
export function diemTim(v: TomTatVideoKP, tenDanhMuc: string, q: string): number {
  // Bỏ "từ" chỉ gồm dấu ("+", "&", "/", ",") — gõ "AI + GPS" trước đây đòi khớp cả chữ "+" ⇒ luôn 0 kết quả (21/12/2026).
  const tu = boDau(q).split(/[\s,;+&|/]+/).filter((t) => /[\p{L}\p{N}]/u.test(t));
  if (!tu.length) return 1;
  const tieuDe = boDau(v.tieuDe);
  const the = boDau(v.the.join(' '));
  const moTa = boDau(`${v.moTa} ${tenDanhMuc}`);
  let diem = 0;
  for (const t of tu) {
    const d = (tieuDe.includes(t) ? 5 : 0) + (the.includes(t) ? 3 : 0) + (moTa.includes(t) ? 1 : 0);
    if (!d) return 0;
    diem += d;
  }
  return diem;
}

/** Chương đang phát ở giây `g`. */
export function chuongTai(chuong: ChuongKP[], g: number): number {
  let i = 0;
  for (let k = 0; k < chuong.length; k += 1) if (chuong[k]!.t <= g) i = k;
  return i;
}

/** Ảnh bìa: ảnh đã khai trên R2, rồi bìa vẽ sẵn trong web, rồi ảnh của chính video YouTube (i.ytimg.com — đã có trong CSP img-src). */
export function anhBiaCua(v: Pick<TomTatVideoKP, 'anhBia' | 'youtubeId'> & { slug?: string }): string | undefined {
  if (v.anhBia) return v.anhBia;
  const ve = v.slug ? biaVe(v.slug) : undefined;
  if (ve) return anhTuyetDoi(ve);
  return v.youtubeId ? `https://i.ytimg.com/vi/${v.youtubeId}/hqdefault.jpg` : undefined;
}

/** Đã phát được (mp4 R2 hoặc YouTube). */
export const daRaMat = (v: Pick<TomTatVideoKP, 'trangThai' | 'videoUrl' | 'youtubeId'>) =>
  v.trangThai === 'co-video' && !!(v.videoUrl || v.youtubeId);

export const DUONG_KHAM_PHA = '/kham-pha';
export const duongVideo = (slug: string) => `${DUONG_KHAM_PHA}/${slug}`;
