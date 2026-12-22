/**
 * Phần THUẦN của ô ⌘K (22/12/2026): chấm điểm trang trong menu + đổi kết quả máy chủ thành liên kết.
 * Test: npx tsx --test frontend/src/components/layout/nav/paletteSearch.test.ts
 */
export type KieuNoiDung = 'khoaHoc' | 'monAcademy' | 'loTrinh' | 'baiViet';

/** `data` của GET /api/v1/tim-kiem/nhanh — máy chủ chỉ trả nội dung công khai. */
export type KetQuaNhanh = Partial<Record<KieuNoiDung, { slug: string; title: string; ma?: string | null }[]>>;

export interface MucNoiDung { kieu: KieuNoiDung; href: string; title: string }

/** Máy chủ bỏ qua câu ngắn hơn ⇒ khỏi gọi. */
export const DAI_TOI_THIEU = 2;

/** 3 = đầu một từ trong tên · 2 = trong tên · 1 = đủ mọi từ ở mô tả/từ khoá · 0 = không khớp. */
export function diemTrang(title: string, hay: string, folded: string): 0 | 1 | 2 | 3 {
  if (title.startsWith(folded) || title.includes(` ${folded}`)) return 3;
  if (title.includes(folded)) return 2;
  return folded.split(/\s+/).filter(Boolean).every((w) => hay.includes(w)) ? 1 : 0;
}

const DUONG: Record<KieuNoiDung, string> = { khoaHoc: '/courses/', monAcademy: '/courses/', loTrinh: '/roadmap/', baiViet: '/tech-trends/' };

/** Nửa đúng ngôn ngữ của tiêu đề `EN|||VI` (cùng luật với `pickLang` ở lib/utils — không import để khỏi kéo DOMPurify). */
function nua(title: string, lang: 'en' | 'vi'): string {
  const [en = '', vi = ''] = title.split('|||').map((x) => x.trim());
  return lang === 'vi' ? vi || en : en || vi;
}

export function mucNoiDung(d: KetQuaNhanh | null, lang: 'en' | 'vi'): MucNoiDung[] {
  return (Object.keys(DUONG) as KieuNoiDung[]).flatMap((kieu) =>
    (d?.[kieu] ?? []).map((x) => ({
      kieu,
      href: DUONG[kieu] + encodeURIComponent(x.slug),
      title: x.ma ? `${x.ma} — ${nua(x.title, lang)}` : nua(x.title, lang),
    })));
}
