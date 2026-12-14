/**
 * Font trong kho CT Studio (OFL): nạp bằng FontFace từ ctlt-media://kho để canvas (xem trước + bản xuất) vẽ được.
 * Bebas Neue / Fira Code đã bị lọc ở `locMucKho` (thiếu dấu tiếng Việt).
 */
import type { MucKho } from '../../shared/kho';
import { FONT_CHU } from '../../shared/duAn';
import { urlKho } from './KhoLuoi';

const daNap = new Set<string>();

function canNang(tep: string): string {
  if (/\[.*wght.*\]/i.test(tep)) return '100 900';
  const m = /(Thin|ExtraLight|Light|Regular|Medium|SemiBold|ExtraBold|Bold|Black)/i.exec(tep.replace(/Italic/i, ''));
  const bang: Record<string, number> = { thin: 100, extralight: 200, light: 300, regular: 400, medium: 500, semibold: 600, bold: 700, extrabold: 800, black: 900 };
  return String(bang[(m?.[1] ?? 'regular').toLowerCase()] ?? 400);
}

/** Đăng ký mọi font kho (một lần); trả danh sách họ font dùng được. */
export function dangKyFontKho(muc: MucKho[]): string[] {
  const ho = new Set<string>();
  for (const m of muc) {
    if (m.loai !== 'font' || !m.duongDan || !m.hoFont) continue;
    ho.add(m.hoFont);
    if (daNap.has(m.duongDan) || (FONT_CHU as readonly string[]).includes(m.hoFont)) continue;
    daNap.add(m.duongDan);
    const nghieng = /italic/i.test(m.duongDan);
    try {
      const f = new FontFace(m.hoFont, `url("${urlKho(m.duongDan)}")`, { weight: canNang(m.duongDan), style: nghieng ? 'italic' : 'normal' });
      document.fonts.add(f);
    } catch { /* tệp hỏng — bỏ qua */ }
  }
  return [...ho].filter((h) => !(FONT_CHU as readonly string[]).includes(h)).sort();
}
