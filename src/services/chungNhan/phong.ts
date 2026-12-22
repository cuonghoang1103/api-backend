/**
 * Phông của tờ chứng nhận (22/12/2026). Tệp nằm trong data/phong-chung-nhan (bản đã cắt còn Latin + tiếng Việt, giấy phép
 * OFL kèm theo). Container không cài phông nào nên mọi chữ trong ẢNH phải đổi thành nét vẽ ở đây; PDF thì nhúng thẳng tệp.
 */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

export type TenPhong = 'thuong' | 'dam' | 'dam7' | 'chan' | 'nghieng';
const TEP: Record<TenPhong, string> = {
  thuong: 'BeVietnamPro-Regular.ttf', dam: 'BeVietnamPro-SemiBold.ttf', dam7: 'BeVietnamPro-Bold.ttf',
  chan: 'NotoSerifDisplay-SemiBold.ttf', nghieng: 'NotoSerifDisplay-MediumItalic.ttf',
};
interface Glyph { path: { transform(...m: number[]): { toSVG(): string } } }
interface Phong {
  unitsPerEm: number; ascent: number; descent: number;
  hasGlyphForCodePoint(c: number): boolean;
  layout(s: string): { glyphs: Glyph[]; advanceWidth: number; positions: { xAdvance: number; xOffset: number; yOffset: number }[] };
}
// fontkit là phần của pdfkit (không phải phụ thuộc trực tiếp) ⇒ tìm từ chỗ của pdfkit để luôn đúng bản nó dùng.
const can = createRequire(import.meta.url);
const fontkit = createRequire(can.resolve('pdfkit'))('fontkit') as { create(b: Buffer): Phong };

const goc = () => path.join(process.cwd(), 'data');
const nho = new Map<TenPhong, { tep: Buffer; p: Phong }>();
function nap(t: TenPhong) {
  let r = nho.get(t);
  if (!r) { const tep = readFileSync(path.join(goc(), 'phong-chung-nhan', TEP[t])); r = { tep, p: fontkit.create(tep) }; nho.set(t, r); }
  return r;
}
export const tepPhong = (t: TenPhong): Buffer => nap(t).tep;
const nhoAnh = new Map<string, Buffer>();
export function tepAnh(ten: string): Buffer {
  let b = nhoAnh.get(ten);
  if (!b) { b = readFileSync(path.join(goc(), 'anh-chung-nhan', `${ten}.webp`)); nhoAnh.set(ten, b); }
  return b;
}

/** Bỏ ký tự phông không có (emoji, chữ Hán…) — thà thiếu một ký tự còn hơn ô vuông trên giấy. */
export function chuVeDuoc(s: string, t: TenPhong = 'nghieng'): string {
  const { p } = nap(t);
  return [...s.normalize('NFC')].filter((c) => p.hasGlyphForCodePoint(c.codePointAt(0)!)).join('').replace(/\s+/g, ' ').trim();
}
export function rong(s: string, t: TenPhong, co: number, dan = 0): number {
  const { p } = nap(t);
  return (p.layout(s).advanceWidth / p.unitsPerEm + dan * [...s].length) * co;
}
/** Đường chân chữ trong một dòng cao `cao` (đơn vị em), tính như trình duyệt: phần thừa chia đều trên dưới. */
export function chanChu(t: TenPhong, cao: number): number {
  const { p } = nap(t); const a = p.ascent / p.unitsPerEm; const d = -p.descent / p.unitsPerEm;
  return (cao - a - d) / 2 + a;
}
/** Chữ ⇒ một thuộc tính `d` của SVG, chân chữ tại (x, y). */
export function netChu(s: string, t: TenPhong, co: number, x: number, y: number, dan = 0): string {
  const { p } = nap(t); const k = co / p.unitsPerEm; const l = p.layout(s); let D = ''; let cx = x;
  l.glyphs.forEach((g, i) => {
    const v = l.positions[i]!;
    D += g.path.transform(k, 0, 0, -k, cx + v.xOffset * k, y - v.yOffset * k).toSVG();
    cx += v.xAdvance * k + dan * co;
  });
  return D;
}
