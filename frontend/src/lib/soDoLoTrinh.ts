/**
 * Lộ trình (/roadmap/<slug>) ⇒ dữ liệu sơ đồ dùng chung + sơ đồ "Toàn cảnh" các lộ trình. Hàm thuần.
 * Mọi trường mới của API (`loaiBuoc`, `phut`, `batBuoc`, `canTruoc`, `tenNgan`, `nhom`, `truoc`…) là TUỲ CHỌN: thiếu thì suy
 * ra từ dữ liệu cũ hoặc ẩn. Tiến độ người học vẫn là tập id bước, không đổi khoá.
 */
import type { AnhSoDo, ChangSoDo, OSoDo } from './soDoHoc';
import { tachTen } from './soDoHoc';

export type LoaiBuocT = 'hoc' | 'thuc-hanh' | 'kiem-tra' | 'du-an';
export type NhomLoTrinhT = 'nen-tang' | 'nghe' | 'ky-nang' | 'di-lam' | 'san-pham';
type HaiThu = string | { vi?: string; en?: string } | null | undefined;
export interface HinhLoTrinh { url: string; url800?: string; rong: number; cao: number; alt?: HaiThu; chuThich?: HaiThu }

export interface BuocVao {
  id: number; title: string; subtitle?: string | null; description?: string | null; kind: string; nhomChon?: string | null;
  loaiBuoc?: LoaiBuocT; phut?: number; batBuoc?: boolean; canTruoc?: number[]; lamDuoc?: string | null;
}
export interface ChangVao { stage: number; stageLabel: string; tenNgan?: string; nodes: BuocVao[] }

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
      anh: doiHinh(hinh?.[st.stageLabel], lang),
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
  slug: string; ten: string; nhom: NhomLoTrinhT; cot: number; hang: number; x: number; y: number;
  tong: number; xong: number; phut: number; trangThai: TrangThaiToanCanh; truoc: string[]; sau: string[]; bia: HinhLoTrinh | null;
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

export const KTC = { rong: 1180, o: 42, khe: 6, dau: 64, wO: 200, cot: [0, 245, 490, 735, 980] } as const;
const THU_TU_COT: NhomLoTrinhT[] = ['nen-tang', 'ky-nang', 'nghe', 'di-lam', 'san-pham'];

/**
 * Năm cột trái sang phải: nền tảng → kỹ năng → nghề → đi làm → sản phẩm. Dây nối chỉ vẽ giữa hai cột KỀ nhau (nằm gọn trong
 * khe, không cắt ô); quan hệ xa hơn hiện bằng viền màu khi rê hoặc chọn một ô.
 */
export function dungToanCanh(ds: readonly LoTrinhVao[]): { o: OToanCanh[]; cao: number; day: Array<{ tu: string; den: string; d: string }>; cot: Array<{ nhom: NhomLoTrinhT; x: number; so: number }> } {
  const nhom = new Map(ds.map((r) => [r.slug, nhomLoTrinh(r)]));
  const coCot = THU_TU_COT.filter((n) => ds.some((r) => nhom.get(r.slug) === n));
  const co = new Set(ds.map((r) => r.slug));
  const o: OToanCanh[] = [];
  coCot.forEach((n, cot) => {
    ds.filter((r) => nhom.get(r.slug) === n).forEach((r, hang) => {
      const tong = r.soBuoc ?? r.nodeCount; const xong = Math.min(tong, r.soXong ?? r.doneCount);
      o.push({
        slug: r.slug, ten: r.title, nhom: n, cot, hang, x: KTC.cot[cot], y: KTC.dau + hang * (KTC.o + KTC.khe), tong, xong, phut: r.tongPhut ?? 0,
        trangThai: tong > 0 && xong >= tong ? 'xong' : xong > 0 ? 'dang' : 'chua', truoc: [...new Set(r.truoc ?? [])].filter((s) => co.has(s) && s !== r.slug), sau: [], bia: r.bia ?? null,
      });
    });
  });
  const theo = new Map(o.map((x) => [x.slug, x]));
  o.forEach((x) => x.truoc.forEach((t) => theo.get(t)!.sau.push(x.slug)));
  const day = o.flatMap((x) => x.truoc.map((t) => theo.get(t)!).filter((t) => t.cot === x.cot - 1).map((t) => {
    const x1 = t.x + KTC.wO; const y1 = t.y + KTC.o / 2; const y2 = x.y + KTC.o / 2; const g = (x1 + x.x) / 2;
    return { tu: t.slug, den: x.slug, d: `M${x1},${y1}C${g},${y1} ${g},${y2} ${x.x},${y2}` };
  }));
  const cao = Math.max(0, ...o.map((x) => x.y + KTC.o)) + 8;
  return { o, cao, day, cot: coCot.map((n, i) => ({ nhom: n, x: KTC.cot[i], so: o.filter((x) => x.nhom === n).length })) };
}
