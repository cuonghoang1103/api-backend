/**
 * ════════════════════════════════════════════════════════════════════
 *  KHÁM PHÁ CÙNG CUONGMINI — đọc + chuẩn hoá dữ liệu tĩnh `content/kham-pha/`
 * ════════════════════════════════════════════════════════════════════
 *
 * Nội dung là tệp `.mjs` trong repo (đi theo ảnh Docker cùng `content/`), nên đọc MỘT lần rồi giữ trong bộ nhớ —
 * giống `xuong3d.routes.ts`. Không có bảng DB, không ghi gì.
 *
 * ⚠️ HAI CHỐT AN TOÀN ở `chuanHoaKho` (đừng gỡ):
 *   1. Video `co-video` mà thiếu cả `videoUrl` lẫn `youtubeId` hợp lệ ⇒ hạ về `sap-ra`. Trang xem không bao giờ dựng một trình phát trỏ
 *      vào hư không.
 *   2. Video `sap-ra` bị GỠ `videoUrl`/`youtubeId`/`phuDeUrl`. CDN media.cuongthai.com cache cả phản hồi 404: lỡ điền URL trước khi
 *      tệp lên R2 mà web GET thử là "đầu độc" cache — tệp lên sau vẫn 404 tới khi hết hạn cache. Chỉ URL trên CDN
 *      của mình (`https://media.cuongthai.com/`) được nhận.
 */
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export type TrangThaiKP = 'sap-ra' | 'co-video';
export type LoaiLienKetKP = 'khoa-hoc' | 'phong-lab' | 'cong-cu';

export interface DanhMucKP {
  ma: string;
  ten: string;
  bieuTuong: string;
  mau: [string, string];
  thuTu: number;
  moTa: string;
}

export interface ChuongKP { t: number; ten: string; y?: string }
export interface LienKetKP { href: string; ten: string; loai: LoaiLienKetKP }

export interface VideoKP {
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
  diemNhan: string[];
  chuong: ChuongKP[];
  khoa: LienKetKP[];
  cauHoi: string[];
  videoUrl?: string;
  /** Video đăng trên YouTube (id 11 ký tự) — đường thứ hai để "ra mắt" khi chưa đẩy mp4 lên R2. */
  youtubeId?: string;
  anhBia?: string;
  phuDeUrl?: string;
  ngayRa?: string;
}

/** Bản rút gọn cho lưới / danh sách đề xuất — không kèm chương, điểm nhấn, câu hỏi. */
export type TomTatVideoKP = Omit<VideoKP, 'chuong' | 'diemNhan' | 'cauHoi' | 'khoa' | 'phuDeUrl'> & { soChuong: number };

export interface KhoKP {
  phienBan: number;
  danhMuc: DanhMucKP[];
  video: VideoKP[];
}

const CDN = 'https://media.cuongthai.com/';
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const NGAY = /^\d{4}-\d{2}-\d{2}$/;
const LOAI_LIEN_KET: readonly LoaiLienKetKP[] = ['khoa-hoc', 'phong-lab', 'cong-cu'];

const chuoi = (v: unknown): string => (typeof v === 'string' ? v.trim() : '');
const soNguyen = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) ? Math.round(v) : NaN);
const dsChuoi = (v: unknown): string[] => (Array.isArray(v) ? v.map(chuoi).filter(Boolean) : []);
/** Nhận id 11 ký tự hoặc mọi dạng link YouTube (watch?v=, youtu.be/, /shorts/, /embed/, /live/). */
export function layYoutubeId(v: unknown): string | undefined {
  const s = chuoi(v).slice(0, 2000);
  if (!s) return undefined;
  if (/^[A-Za-z0-9_-]{11}$/.test(s)) return s;
  const m = /(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})(?![A-Za-z0-9_-])/.exec(s);
  return m ? m[1] : undefined;
}
const urlCdn = (v: unknown): string | undefined => {
  const s = chuoi(v);
  return s.startsWith(CDN) && !/\s/.test(s) ? s : undefined;
};

/**
 * Kiểm + chuẩn hoá dữ liệu thô. Trả kho SẠCH và danh sách lỗi (để test báo đỏ, máy chủ chỉ ghi cảnh báo).
 * Mục hỏng nặng (thiếu slug, slug trùng, danh mục lạ) bị BỎ; mục hỏng nhẹ được sửa và vẫn ghi lỗi.
 */
export function chuanHoaKho(raw: unknown): { kho: KhoKP; loi: string[] } {
  const loi: string[] = [];
  const r = (raw ?? {}) as { phienBan?: unknown; danhMuc?: unknown; video?: unknown };

  const danhMuc: DanhMucKP[] = [];
  for (const d of Array.isArray(r.danhMuc) ? r.danhMuc : []) {
    const x = d as Record<string, unknown>;
    const ma = chuoi(x.ma);
    const mau = Array.isArray(x.mau) ? x.mau.map(chuoi) : [];
    if (!SLUG.test(ma)) { loi.push(`danh mục: mã "${ma}" không hợp lệ`); continue; }
    if (danhMuc.some((k) => k.ma === ma)) { loi.push(`danh mục: mã "${ma}" trùng`); continue; }
    if (mau.length !== 2 || !mau.every((m) => /^#[0-9a-f]{6}$/i.test(m))) loi.push(`danh mục ${ma}: "mau" phải là 2 mã #rrggbb`);
    danhMuc.push({
      ma,
      ten: chuoi(x.ten) || ma,
      bieuTuong: chuoi(x.bieuTuong) || '✨',
      mau: mau.length === 2 ? [mau[0]!, mau[1]!] : ['#2563eb', '#7c3aed'],
      thuTu: Number.isFinite(soNguyen(x.thuTu)) ? soNguyen(x.thuTu) : 99,
      moTa: chuoi(x.moTa),
    });
  }
  danhMuc.sort((a, b) => a.thuTu - b.thuTu);
  const maDanhMuc = new Set(danhMuc.map((d) => d.ma));

  const video: VideoKP[] = [];
  const soDaDung = new Set<number>();
  for (const v of Array.isArray(r.video) ? r.video : []) {
    const x = v as Record<string, unknown>;
    const slug = chuoi(x.slug);
    const ten = `video ${slug || '(thiếu slug)'}`;
    if (!SLUG.test(slug)) { loi.push(`${ten}: slug không hợp lệ`); continue; }
    if (video.some((k) => k.slug === slug)) { loi.push(`${ten}: slug trùng`); continue; }
    const danhMucV = chuoi(x.danhMuc);
    if (!maDanhMuc.has(danhMucV)) { loi.push(`${ten}: danh mục "${danhMucV}" không có trong danh-muc.mjs`); continue; }

    const tieuDe = chuoi(x.tieuDe);
    const moTa = chuoi(x.moTa);
    if (!tieuDe) loi.push(`${ten}: thiếu tiêu đề`);
    if (tieuDe.length > 110) loi.push(`${ten}: tiêu đề dài ${tieuDe.length} ký tự (> 110)`);
    if (moTa.length < 40) loi.push(`${ten}: mô tả quá ngắn`);

    const so = soNguyen(x.so);
    if (!Number.isFinite(so) || so <= 0) loi.push(`${ten}: "so" phải là số nguyên dương`);
    else if (soDaDung.has(so)) loi.push(`${ten}: "so" ${so} trùng`);
    soDaDung.add(so);

    let thoiLuong = soNguyen(x.thoiLuong);
    if (!Number.isFinite(thoiLuong) || thoiLuong < 60 || thoiLuong > 3600) {
      loi.push(`${ten}: thời lượng ${String(x.thoiLuong)} giây ngoài khoảng 60–3600`);
      thoiLuong = Number.isFinite(thoiLuong) ? Math.min(3600, Math.max(60, thoiLuong)) : 600;
    }

    const chuong: ChuongKP[] = [];
    for (const c of Array.isArray(x.chuong) ? x.chuong : []) {
      const cx = c as Record<string, unknown>;
      const t = soNguyen(cx.t);
      const tenC = chuoi(cx.ten);
      if (!Number.isFinite(t) || !tenC) { loi.push(`${ten}: chương thiếu t/ten`); continue; }
      const truoc = chuong[chuong.length - 1];
      if (truoc && t <= truoc.t) { loi.push(`${ten}: chương "${tenC}" (t=${t}) không tăng dần`); continue; }
      if (t >= thoiLuong) { loi.push(`${ten}: chương "${tenC}" (t=${t}) vượt thời lượng`); continue; }
      chuong.push({ t, ten: tenC, ...(chuoi(cx.y) ? { y: chuoi(cx.y) } : {}) });
    }
    if (chuong.length && chuong[0]!.t !== 0) loi.push(`${ten}: chương đầu phải bắt đầu ở t = 0`);

    const khoa: LienKetKP[] = [];
    for (const k of Array.isArray(x.khoa) ? x.khoa : []) {
      const kx = k as Record<string, unknown>;
      const href = chuoi(kx.href);
      const loai = chuoi(kx.loai) as LoaiLienKetKP;
      // Chỉ đường NỘI BỘ: một `//host` hay `https://` ở đây là cửa ra ngoài mang danh "khoá liên quan".
      if (!/^\/(?!\/)[\w\-/]*$/.test(href)) { loi.push(`${ten}: liên kết "${href}" không phải đường nội bộ`); continue; }
      khoa.push({ href, ten: chuoi(kx.ten) || href, loai: LOAI_LIEN_KET.includes(loai) ? loai : 'khoa-hoc' });
    }
    if (!khoa.length) loi.push(`${ten}: chưa có khoá/phòng lab liên quan`);

    let trangThai: TrangThaiKP = chuoi(x.trangThai) === 'co-video' ? 'co-video' : 'sap-ra';
    if (chuoi(x.trangThai) && !['co-video', 'sap-ra'].includes(chuoi(x.trangThai))) loi.push(`${ten}: trạng thái "${chuoi(x.trangThai)}" lạ`);
    let videoUrl = urlCdn(x.videoUrl);
    let youtubeId = layYoutubeId(x.youtubeId);
    let phuDeUrl = urlCdn(x.phuDeUrl);
    if (chuoi(x.youtubeId) && !youtubeId) loi.push(`${ten}: youtubeId "${chuoi(x.youtubeId)}" không phải id/link YouTube hợp lệ`);
    const anhBia = urlCdn(x.anhBia);
    if (chuoi(x.videoUrl) && !videoUrl) loi.push(`${ten}: videoUrl phải nằm trên ${CDN}`);
    if (chuoi(x.anhBia) && !anhBia) loi.push(`${ten}: anhBia phải nằm trên ${CDN}`);
    if (trangThai === 'co-video' && !videoUrl && !youtubeId) {
      loi.push(`${ten}: trạng thái co-video nhưng thiếu videoUrl/youtubeId hợp lệ ⇒ hạ về sap-ra`);
      trangThai = 'sap-ra';
    }
    if (trangThai === 'sap-ra') { videoUrl = undefined; youtubeId = undefined; phuDeUrl = undefined; }
    const ngayRa = chuoi(x.ngayRa);
    if (ngayRa && !NGAY.test(ngayRa)) loi.push(`${ten}: ngayRa "${ngayRa}" phải dạng YYYY-MM-DD`);

    video.push({
      slug,
      so: Number.isFinite(so) ? so : 999,
      tieuDe: tieuDe || slug,
      moTa,
      danhMuc: danhMucV,
      the: dsChuoi(x.the),
      thoiLuong,
      trangThai,
      bieuTuong: chuoi(x.bieuTuong) || danhMuc.find((d) => d.ma === danhMucV)!.bieuTuong,
      noiBat: x.noiBat === true,
      diemNhan: dsChuoi(x.diemNhan),
      chuong,
      khoa,
      cauHoi: dsChuoi(x.cauHoi),
      ...(videoUrl ? { videoUrl } : {}),
      ...(youtubeId ? { youtubeId } : {}),
      ...(anhBia ? { anhBia } : {}),
      ...(phuDeUrl ? { phuDeUrl } : {}),
      ...(ngayRa && NGAY.test(ngayRa) ? { ngayRa } : {}),
    });
  }

  /* Thứ tự mặc định: đã có video (mới ra trước) → sắp ra (theo thứ tự sản xuất). */
  video.sort((a, b) => {
    if (a.trangThai !== b.trangThai) return a.trangThai === 'co-video' ? -1 : 1;
    if (a.trangThai === 'co-video') return (b.ngayRa ?? '').localeCompare(a.ngayRa ?? '') || a.so - b.so;
    return a.so - b.so;
  });

  const phienBan = soNguyen(r.phienBan);
  return { kho: { phienBan: Number.isFinite(phienBan) ? phienBan : 0, danhMuc, video }, loi };
}

export function tomTat(v: VideoKP): TomTatVideoKP {
  const { chuong, diemNhan: _d, cauHoi: _c, khoa: _k, phuDeUrl: _p, ...con } = v;
  return { ...con, soChuong: chuong.length };
}

/**
 * Đề xuất cho trang xem: cùng danh mục trước, rồi chung thẻ, rồi phần còn lại (ưu tiên video đã có).
 * Ổn định (không ngẫu nhiên) để SSR và client ra cùng một danh sách.
 */
export function deXuatCho(kho: KhoKP, slug: string, toiDa = 12): TomTatVideoKP[] {
  const goc = kho.video.find((v) => v.slug === slug);
  if (!goc) return [];
  const theGoc = new Set(goc.the.map((t) => t.toLowerCase()));
  return kho.video
    .filter((v) => v.slug !== slug)
    .map((v) => {
      const chungThe = v.the.filter((t) => theGoc.has(t.toLowerCase())).length;
      const diem = (v.danhMuc === goc.danhMuc ? 10 : 0) + chungThe * 3 + (v.trangThai === 'co-video' ? 2 : 0) + (v.noiBat ? 1 : 0);
      return { v, diem };
    })
    .sort((a, b) => b.diem - a.diem || a.v.so - b.v.so)
    .slice(0, toiDa)
    .map(({ v }) => tomTat(v));
}

/* ─── Nạp từ đĩa, giữ trong bộ nhớ ─── */

const TEP = path.resolve('content/kham-pha/index.mjs');
let dem: Promise<KhoKP> | null = null;

async function napTuDia(): Promise<KhoKP> {
  try {
    const m = (await import(pathToFileURL(TEP).href)) as { default?: unknown };
    const { kho, loi } = chuanHoaKho(m.default);
    if (loi.length) console.warn(`[kham-pha] ${loi.length} cảnh báo dữ liệu:\n  - ${loi.slice(0, 20).join('\n  - ')}`);
    return kho;
  } catch (e) {
    // Thiếu tệp / tệp hỏng ⇒ kho RỖNG, không 500: trang hiện "chưa có video" thay vì lỗi đỏ.
    console.error('[kham-pha] không nạp được content/kham-pha/index.mjs:', (e as Error).message);
    dem = null; // lần sau thử lại
    return { phienBan: 0, danhMuc: [], video: [] };
  }
}

export function layKho(): Promise<KhoKP> {
  if (!dem) dem = napTuDia();
  return dem;
}

export async function danhSachKhamPha(): Promise<{ phienBan: number; danhMuc: (DanhMucKP & { soVideo: number })[]; video: TomTatVideoKP[] }> {
  const kho = await layKho();
  return {
    phienBan: kho.phienBan,
    danhMuc: kho.danhMuc.map((d) => ({ ...d, soVideo: kho.video.filter((v) => v.danhMuc === d.ma).length })),
    video: kho.video.map(tomTat),
  };
}

export async function chiTietKhamPha(slug: string): Promise<{
  video: VideoKP; danhMuc: DanhMucKP | null; dsDanhMuc: DanhMucKP[]; deXuat: TomTatVideoKP[];
} | null> {
  const kho = await layKho();
  const video = kho.video.find((v) => v.slug === slug);
  if (!video) return null;
  return {
    video,
    danhMuc: kho.danhMuc.find((d) => d.ma === video.danhMuc) ?? null,
    // Cả bảng danh mục (11 mục, vài trăm byte) — thẻ đề xuất khác danh mục cần màu + tên của danh mục đó.
    dsDanhMuc: kho.danhMuc,
    deXuat: deXuatCho(kho, slug),
  };
}
