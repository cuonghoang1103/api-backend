/**
 * TTF/OTF ⇒ dữ liệu "typeface" của three (`Font`) — đường viền từng glyph cho chữ 3D.
 *
 * KHÔNG dùng `TTFLoader` của three: từ r18x nó `import opentype from 'https://cdn.jsdelivr.net/…'` — vite để nguyên
 * dòng đó ở đầu gói, CSP `script-src 'self'` chặn ⇒ cả app trắng trơn (15/12/2026, docs/so-loi.md). Ở đây dùng
 * opentype.js đóng gói CỤC BỘ và tự chuyển (cùng định dạng `o` mà `Font.generateShapes` đọc). Thuần — có test.
 */
import { parse } from 'opentype.js';

export interface DuLieuFont {
  glyphs: Record<string, { ha: number; x_min: number; x_max: number; o: string }>;
  familyName: string;
  ascender: number;
  descender: number;
  underlinePosition: number;
  underlineThickness: number;
  boundingBox: { xMin: number; xMax: number; yMin: number; yMax: number };
  resolution: number;
}

export function ttfSangTypeface(buf: ArrayBuffer): DuLieuFont {
  const font = parse(buf);
  const scale = 100000 / ((font.unitsPerEm || 2048) * 72);
  const r = Math.round;
  const glyphs: DuLieuFont['glyphs'] = {};
  const bang = (font as unknown as { encoding: { cmap: { glyphIndexMap: Record<string, number> } } }).encoding.cmap.glyphIndexMap;
  for (const ma of Object.keys(bang)) {
    const g = font.glyphs.get(bang[ma]);
    if (!g) continue;
    let o = '';
    for (const c of g.path.commands as Array<{ type: string; x?: number; y?: number; x1?: number; y1?: number; x2?: number; y2?: number }>) {
      const kieu = c.type.toLowerCase() === 'c' ? 'b' : c.type.toLowerCase();
      o += `${kieu} `;
      if (c.x !== undefined && c.y !== undefined) o += `${r(c.x * scale)} ${r(c.y * scale)} `;
      if (c.x1 !== undefined && c.y1 !== undefined) o += `${r(c.x1 * scale)} ${r(c.y1 * scale)} `;
      if (c.x2 !== undefined && c.y2 !== undefined) o += `${r(c.x2 * scale)} ${r(c.y2 * scale)} `;
    }
    const m = g.getMetrics();
    glyphs[String.fromCodePoint(Number(ma))] = { ha: r((g.advanceWidth ?? 0) * scale), x_min: r(m.xMin * scale), x_max: r(m.xMax * scale), o };
  }
  const t = font.tables as { post?: { underlinePosition: number; underlineThickness: number }; head?: { xMin: number; xMax: number; yMin: number; yMax: number } };
  return {
    glyphs,
    familyName: font.names.fullName?.en ?? '',
    ascender: r(font.ascender * scale),
    descender: r(font.descender * scale),
    underlinePosition: t.post?.underlinePosition ?? 0,
    underlineThickness: t.post?.underlineThickness ?? 0,
    boundingBox: { xMin: t.head?.xMin ?? 0, xMax: t.head?.xMax ?? 0, yMin: t.head?.yMin ?? 0, yMax: t.head?.yMax ?? 0 },
    resolution: 1000,
  };
}
