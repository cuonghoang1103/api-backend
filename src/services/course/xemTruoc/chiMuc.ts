/**
 * Số liệu để web quyết bài giáo trình nào cho Google lập chỉ mục (24/12/2026). Ở đây CHỈ đo và kê; luật nằm một chỗ ở web:
 * `frontend/src/lib/seo/giaoTrinhSeo.ts`. Không trả nội dung bài, không đổi quyền xem của ai.
 */
import type { LessonPreview } from '@prisma/client';
import { prisma } from '../../../config/database.js';
import { COT_QUYEN, hieuLucKhoa } from '../cheDoQuyen.js';
import { laRiengAdmin } from '../quyenNoiDung.js';
import { laSapRaMat } from '../../khoaSapRaMat.js';
import { COT_RUT } from './kieu.js';
import type { NgonNgu } from './rut.js';

export type HangDo = Pick<LessonPreview, 'trangThai' | 'cauHoi' | 'lienTuong' | 'hinh' | 'noiLienTuong' | 'moXe' | 'chuyenThat' | 'namDuoc' | 'khaiNiem' | 'cauHoi3' | 'thucHanh' | 'nguon'> & { moTa?: LessonPreview['moTa'] };
export const COT_DO = {
  trangThai: true, cauHoi: true, lienTuong: true, hinh: true, noiLienTuong: true, moXe: true, chuyenThat: true, namDuoc: true, khaiNiem: true, cauHoi3: true, thucHanh: true, nguon: true, moTa: true,
} as const;

type Tho = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
const chu = (v: unknown): string => (typeof v === 'string' ? v : Array.isArray(v) ? v.map((x) => (typeof x === 'object' && x ? String((x as Tho).t ?? '') : String(x))).join('') : '');

/**
 * THUẦN. Số chữ KHÁCH đọc được ngay khi mở trang: đúng các phần `dungNoiDung(h, false)` trả ra và trang vẽ sẵn (mẫu mổ xẻ đầu,
 * câu hỏi đầu). Mô phỏng, lệnh, mẫu thứ hai, đáp án không tính. Đo từ dữ liệu thô nên rẻ, đủ để chạy cho cả nghìn bài.
 */
export function soChuKhach(h: HangDo): number {
  const cot = (c: string, v: unknown): unknown => (h.trangThai === 'da-soat' || (COT_RUT as readonly string[]).includes(c) ? v : null);
  const ra: string[] = [h.cauHoi ?? ''];
  const mau = (m: Tho | undefined) => { if (m) ra.push(chu(m.mau), ...((m.truong ?? []) as Tho[]).flatMap((t) => [chu(t.t), chu(t.nghia)]), chu(m.chuGiai)); };
  const hinh = h.hinh as Tho | null; const lt = h.lienTuong as Tho | null;
  ra.push(chu(hinh ? hinh.chuThich || lt?.chu : lt?.chu));
  for (const x of ((cot('noiLienTuong', h.noiLienTuong) as Tho | null)?.cau ?? []) as Tho[]) ra.push(chu(x.cau), chu(x.mau));
  if (Array.isArray(h.moXe)) mau(h.moXe[0] as Tho);
  else {
    const p = cot('moXe', h.moXe) as Tho | null;
    ra.push(chu(p?.gioiThieu));
    for (const k of (p?.khoi ?? []) as Tho[]) {
      if (k.kieu === 'mo-xe') mau(k.muc?.[0]);
      else if (k.kieu === 'truong') for (const t of (k.muc ?? []) as Tho[]) ra.push(chu(t.t), chu(t.nghia));
      else if (k.kieu === 'dem') { ra.push(chu(k.tieuDe), chu(k.moTa)); for (const n of (k.nhom ?? []) as Tho[]) ra.push(chu(n.ten), chu(n.ghiChu)); }
      else if (k.kieu === 'chu') ra.push(chu(k.tieuDe), chu(k.chu));
      else if (k.kieu === 'lenh') ra.push(chu(k.hien ?? k.lenh), chu(((k.ketQua ?? []) as string[][])[0]?.join('\n')));
    }
  }
  for (const c of (h.chuyenThat ?? []) as Tho[]) ra.push(chu(c.ten), chu(c.chu));
  const nam = (h.namDuoc ?? []) as string[];
  ra.push(...(nam.length ? nam : [chu((h.moTa as Tho | null)?.lamDuoc)]));
  for (const k of (h.khaiNiem ?? []) as Tho[]) ra.push(chu(k.ten), chu(k.nghia));
  const q = ((cot('cauHoi3', h.cauHoi3) ?? []) as Tho[])[0];
  if (q) ra.push(chu(q.hoi), ...((q.dapAn ?? []) as string[]));
  const th = h.thucHanh as Tho | null;
  if (th) ra.push(chu(th.ten), ...((th.de ?? []) as string[]), chu(th.dat));
  for (const n of (h.nguon ?? []) as Tho[]) ra.push(chu(n.ten), chu(n.deLam));
  return ra.join(' ').replace(/`/g, '').replace(/\s+/g, ' ').trim().length;
}

export interface BaiChiMuc {
  /** `ten`, `chuong`: nguyên "EN|||VI" như trong kho, web tự chọn thứ tiếng. */
  khoa: string; slug: string; ten: string; chuong: string; loai: string; mienPhi: boolean; dangSoan: boolean;
  /** Ngôn ngữ của bản sẽ phục vụ khi hỏi `ngon`, và số chữ khách đọc được trong bản đó. */
  ngonNgu: string; soChu: number;
  /** Từng bản ngôn ngữ có thật — luật của web xét riêng từng bản. */
  ban: BanNgonNgu;
}
export type BanNgonNgu = Partial<Record<NgonNgu, { soChu: number; dangSoan: boolean }>>;
export const banCua = (ds: ReadonlyArray<HangDo & { ngonNgu: string; dangSoan: boolean }>): BanNgonNgu =>
  Object.fromEntries(ds.map((h) => [h.ngonNgu, { soChu: soChuKhach(h), dangSoan: h.dangSoan }]));

/** Mọi bài đã xuất bản, có phần đọc, của MỘT khoá công khai. Khoá nháp, riêng admin, sắp ra mắt ⇒ rỗng. */
async function cuaKhoa(slug: string, ngon: NgonNgu): Promise<BaiChiMuc[]> {
  const k = await prisma.course.findUnique({ where: { slug }, select: { ...COT_QUYEN, slug: true, status: true, isPublished: true } });
  if (!k || !k.isPublished || laRiengAdmin(k) || laSapRaMat(k)) return [];
  const mienPhi = (await hieuLucKhoa(k)).kieu === 'FREE';
  const bai = await prisma.lesson.findMany({
    where: { isPublished: true, slug: { not: null }, section: { courseId: k.id } },
    orderBy: [{ section: { sortOrder: 'asc' } }, { sectionId: 'asc' }, { sortOrder: 'asc' }, { id: 'asc' }],
    select: { slug: true, title: true, lessonType: true, section: { select: { title: true } }, xemTruoc: { select: { ngonNgu: true, dangSoan: true, ...COT_DO } } },
  });
  return bai.flatMap((b) => {
    const h = b.xemTruoc.find((x) => x.ngonNgu === ngon) ?? b.xemTruoc.find((x) => x.ngonNgu === 'vi');
    return h ? [{ khoa: k.slug, slug: b.slug!, ten: b.title, chuong: b.section.title, loai: b.lessonType, mienPhi, dangSoan: h.dangSoan, ngonNgu: h.ngonNgu, soChu: soChuKhach(h), ban: banCua(b.xemTruoc) }] : [];
  });
}

const NHO_MS = 3600_000;
const nho = new Map<string, { het: number; v: Promise<BaiChiMuc[]> }>();
export const _quenChiMuc = () => nho.clear();

/** Kê bài của nhiều khoá, lần lượt từng khoá (không dội CSDL), nhớ một giờ. Khoá hỏng thì bỏ khoá đó và không nhớ. */
export async function keBaiChiMuc(khoa: readonly string[], ngon: NgonNgu, bayGio = Date.now()): Promise<BaiChiMuc[]> {
  const ra: BaiChiMuc[] = [];
  for (const s of khoa) {
    const ma = `${ngon}:${s}`;
    let x = nho.get(ma);
    if (!x || x.het <= bayGio) { x = { het: bayGio + NHO_MS, v: cuaKhoa(s, ngon) }; nho.set(ma, x); }
    try { ra.push(...await x.v); } catch (e) { nho.delete(ma); throw e; }
  }
  if (nho.size > 400) nho.clear();
  return ra;
}
