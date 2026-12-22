/**
 * Lộ trình (/roadmap/<slug>) ⇒ dữ liệu sơ đồ dùng chung + sơ đồ "Toàn cảnh" các lộ trình. Hàm thuần.
 * Mọi trường mới của API (`loaiBuoc`, `phut`, `batBuoc`, `canTruoc`, `tenNgan`, `nhom`, `truoc`…) là TUỲ CHỌN: thiếu thì suy
 * ra từ dữ liệu cũ hoặc ẩn. Tiến độ người học vẫn là tập id bước, không đổi khoá.
 */
import type { AnhSoDo, ChangSoDo, OSoDo } from './soDoHoc';
import { chuSach, coChuViet, tachTen } from './soDoHoc';

export type LoaiBuocT = 'hoc' | 'thuc-hanh' | 'kiem-tra' | 'du-an';
export type NhomLoTrinhT = 'nen-tang' | 'nghe' | 'ky-nang' | 'di-lam' | 'san-pham';
type HaiThu = string | { vi?: string; en?: string } | null | undefined;
export interface HinhLoTrinh { url: string; url800?: string; rong: number; cao: number; alt?: HaiThu; chuThich?: HaiThu }

export interface BuocVao {
  id: number; title: string; subtitle?: string | null; description?: string | null; kind: string; nhomChon?: string | null;
  loaiBuoc?: LoaiBuocT; phut?: number; batBuoc?: boolean; canTruoc?: number[]; lamDuoc?: string | null;
}
export interface ChangVao { stage: number; stageLabel: string; tenNgan?: string; nodes: BuocVao[]; khoaHinh?: string }

/**
 * Bản tiếng Anh của dữ liệu lộ trình: API trả thêm `titleEn`, `descriptionEn`, `lamDuocEn` (bước) · `stageLabelEn`, `tenNganEn` (chặng) ·
 * `titleEn` (tài nguyên) · `tenEn`, `nguonEn` (bài học). Thiếu bản Anh ⇒ giữ tiếng Việt. `subtitle` chưa có bản Anh nên ẩn khi nó là
 * tiếng Việt. Làm MỘT chỗ ngay sau khi nhận dữ liệu ⇒ sơ đồ, bảng bước, trang kiểu cũ và ngữ cảnh CuongMini cùng một thứ tiếng.
 */
type Obj = Record<string, unknown>;
const lay = (o: Obj, k: string): unknown => (typeof o[`${k}En`] === 'string' && (o[`${k}En`] as string).trim() ? o[`${k}En`] : o[k]);
const doiChu = (o: Obj, khoa: string[], en: boolean): Obj => {
  const r: Obj = { ...o };
  for (const k of khoa) { const v = en ? lay(o, k) : o[k]; if (typeof v === 'string') r[k] = chuSach(v); }
  return r;
};
export function dichLoTrinh<D extends { stages: unknown[] }>(d: D, lang: 'vi' | 'en'): D {
  const en = lang === 'en';
  const mang = (v: unknown, khoa: string[]) => (Array.isArray(v) ? v.map((x) => doiChu(x as Obj, khoa, en)) : v);
  return {
    ...(doiChu(d as unknown as Obj, ['title', 'description'], en) as unknown as D),
    stages: (d.stages as Obj[]).map((st) => ({
      ...boSoChang(doiChu(st, ['stageLabel', 'tenNgan'], en)),
      // Hình khai theo nhãn chặng gốc ⇒ giữ lại khoá gốc sau khi dịch.
      khoaHinh: st.stageLabel,
      nodes: (st.nodes as Obj[]).map((n) => ({
        ...boPhuTrung(doiChu(n, ['title', 'subtitle', 'description', 'lamDuoc'], en), en),
        lessons: mang(n.lessons, ['ten', 'nguon']), resources: mang(n.resources, ['title']),
      })),
    })),
  };
}
export const dichDanhSach = <R extends object>(ds: readonly R[], lang: 'vi' | 'en'): R[] => ds.map((r) => doiChu(r as unknown as Obj, ['title', 'description'], lang === 'en') as unknown as R);
/** "5 · Lãi lỗ và quyết định" ở chặng 5 ⇒ bỏ số, vì sơ đồ và bảng bước đã ghi "Chặng 5". */
const boSoChang = (st: Obj): Obj => {
  const bo = (v: unknown) => (typeof v === 'string' ? v.replace(new RegExp(`^${Number(st.stage) + 1}\\s*[·.:)–—-]\\s*(?=\\S)`, 'u'), '') : v);
  return { ...st, stageLabel: bo(st.stageLabel), ...(st.tenNgan === undefined ? {} : { tenNgan: bo(st.tenNgan) }) };
};
/** Phụ đề lặp lại đúng tên bước (chỉ khác hoa thường) hoặc còn tiếng Việt ở bản Anh ⇒ không hiện. */
const boPhuTrung = (n: Obj, en: boolean): Obj => {
  const gon = (v: unknown) => String(v ?? '').toLowerCase().replace(/[\s.…]+/g, ' ').trim();
  return n.subtitle && (gon(n.subtitle) === gon(n.title) || (en && coViet(n.subtitle))) ? { ...n, subtitle: null } : n;
};
const coViet = (v: unknown) => typeof v === 'string' && coChuViet(v);

/** Sơ đồ dài hơn mức này mở ra ở mức tổng quan (chỉ chặng + tiến độ); ngắn hơn thì hiện hết như khoá học. */
export const NGUONG_TONG_QUAN = 40;

export function loaiBuoc(n: BuocVao): LoaiBuocT {
  if (n.loaiBuoc) return n.loaiBuoc;
  const t = n.title;
  if (/dự án|đồ án|\bproject\b|capstone/iu.test(t)) return 'du-an';
  if (/kiểm tra|tự đánh giá|\bquiz\b|checkpoint|mock interview|phỏng vấn thử/iu.test(t)) return 'kiem-tra';
  if (/thực hành|luyện tập|\blab\b|bài tập|\bpractice\b|\bCTF\b/iu.test(t)) return 'thuc-hanh';
  return 'hoc';
}
const chonNgu = (x: HaiThu, lang: 'vi' | 'en') => (typeof x === 'string' ? x : x ? x[lang] || x.vi || x.en || '' : '');
export function doiHinh(h: HinhLoTrinh | null | undefined, lang: 'vi' | 'en'): AnhSoDo | null {
  if (!h?.url || !(h.rong > 0) || !(h.cao > 0)) return null;
  return { url: h.url, url800: h.url800, rong: h.rong, cao: h.cao, alt: chonNgu(h.alt, lang), chuThich: chonNgu(h.chuThich, lang) };
}

const khoaDem = (n: BuocVao) => n.nhomChon ?? `#${n.id}`;

export function dungSoDoLoTrinh(
  stages: readonly ChangVao[], done: ReadonlySet<number>, dangId: number | null, lang: 'vi' | 'en',
  hinh?: Record<string, HinhLoTrinh | undefined> | null,
): { chang: ChangSoDo[]; canTruoc: Map<number, number[]> } {
  const canTruoc = new Map<number, number[]>();
  let thuTu = 0;
  const chang = stages.filter((s) => s.nodes.length > 0).map((st): ChangSoDo => {
    const o = st.nodes.map((n): OSoDo => {
      const loai = loaiBuoc(n); const t = tachTen(n.title);
      if (n.canTruoc?.length) canTruoc.set(n.id, n.canTruoc);
      return {
        id: n.id, so: null, ten: t.ten, phu: t.phu || n.subtitle || '', tenDu: n.title, moTa: n.description ?? '', loai, ben: loai === 'hoc' ? 'trai' : 'phai',
        trangThai: done.has(n.id) ? 'xong' : n.id === dangId ? 'dang' : 'chua', phut: n.phut && n.phut > 0 ? n.phut : 0, thuTu: thuTu++,
        tuyChon: !n.nhomChon && (n.batBuoc === undefined ? n.kind === 'alternative' : !n.batBuoc), nhom: n.nhomChon ?? null,
      };
    });
    // Nhóm "chọn một" tính là MỘT bước, xong khi có một lựa chọn xong (như roadmapUi.demTienDo).
    const khoa = new Set(st.nodes.map(khoaDem)); const khoaXong = new Set(st.nodes.filter((n) => done.has(n.id)).map(khoaDem));
    const daDem = new Set<string>();
    const phut = st.nodes.reduce((t, n) => { const k = khoaDem(n); if (daDem.has(k)) return t; daDem.add(k); return t + (n.phut ?? 0); }, 0);
    const ten = tachTen(st.stageLabel);
    return {
      id: st.stage, so: st.stage + 1, nhan: `${lang === 'en' ? 'Stage' : 'Chặng'} ${st.stage + 1}`,
      ten: st.tenNgan || ten.ten, phu: st.tenNgan ? '' : ten.phu, moTa: st.stageLabel, o, tong: khoa.size, xong: khoaXong.size, phut,
      trangThai: khoaXong.size === khoa.size ? 'xong' : o.some((x) => x.id === dangId) ? 'dang' : 'chua',
      anh: doiHinh(hinh?.[st.khoaHinh ?? st.stageLabel], lang),
    };
  });
  return { chang, canTruoc };
}

// ── Toàn cảnh ───────────────────────────────────────────────────────────────
export interface LoTrinhVao {
  slug: string; title: string; type: string; nodeCount: number; doneCount: number; description?: string | null;
  nhom?: NhomLoTrinhT; truoc?: string[]; tongPhut?: number; soBuoc?: number; soXong?: number;
  bia?: HinhLoTrinh | null;
}
export interface OToanCanh {
  slug: string; ten: string; nhom: NhomLoTrinhT; tong: number; xong: number; phut: number; trangThai: TrangThaiToanCanh;
  truoc: string[]; sau: string[]; bia: HinhLoTrinh | null;
}
export type TrangThaiToanCanh = 'xong' | 'dang' | 'chua';

/** Máy chủ cũ chưa trả `nhom` ⇒ xếp tạm theo slug; không biết thì theo loại (vai trò = nghề, còn lại = kỹ năng). */
const NEN_TANG = new Set(['git', 'sql', 'dsa', 'sinh-vien-se', 'tu-duy-giai-quyet-van-de']);
export function nhomLoTrinh(r: LoTrinhVao): NhomLoTrinhT {
  if (r.nhom) return r.nhom;
  if (NEN_TANG.has(r.slug)) return 'nen-tang';
  if (/^phong-van|^leetcode|xin-viec|di-lam/.test(r.slug)) return 'di-lam';
  if (/san-pham|kinh-doanh|marketing/.test(r.slug)) return 'san-pham';
  return r.type === 'role' ? 'nghe' : 'ky-nang';
}

/** Đường đi chính trái sang phải; "ky-nang" là dải đỡ nằm dưới, học khi nghề cần tới. */
export const DUONG_CHINH: readonly NhomLoTrinhT[] = ['nen-tang', 'nghe', 'di-lam', 'san-pham'];

/** Gom lộ trình theo nhóm (giữ thứ tự máy chủ trả), nối hai chiều "nên học trước" ↔ "học tiếp được"; bỏ slug lạ. */
export function dungToanCanh(ds: readonly LoTrinhVao[]): Map<NhomLoTrinhT, OToanCanh[]> {
  const co = new Set(ds.map((r) => r.slug));
  const o = ds.map((r): OToanCanh => {
    const tong = r.soBuoc ?? r.nodeCount; const xong = Math.min(tong, r.soXong ?? r.doneCount);
    return {
      slug: r.slug, ten: r.title, nhom: nhomLoTrinh(r), tong, xong, phut: r.tongPhut ?? 0, trangThai: tong > 0 && xong >= tong ? 'xong' : xong > 0 ? 'dang' : 'chua',
      truoc: [...new Set(r.truoc ?? [])].filter((x) => co.has(x) && x !== r.slug), sau: [], bia: r.bia ?? null,
    };
  });
  const theo = new Map(o.map((x) => [x.slug, x]));
  o.forEach((x) => x.truoc.forEach((t) => theo.get(t)!.sau.push(x.slug)));
  const ra = new Map<NhomLoTrinhT, OToanCanh[]>();
  for (const n of [...DUONG_CHINH, 'ky-nang'] as const) { const c = o.filter((x) => x.nhom === n); if (c.length) ra.set(n, c); }
  return ra;
}
