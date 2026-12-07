/**
 * Phần THUẦN của ngân hàng câu luyện (NganHang.tsx) — khoá, xáo, tiến độ. Không React để dễ đọc/kiểm.
 */
import type { CauNH, LoaiNH } from '../types';

export const TEN_LOAI: Record<LoaiNH, { ten: string; icon: string }> = {
  'tu-vn': { ten: 'Từ vựng Việt → Nhật', icon: '🇻🇳' },
  'tu-nv': { ten: 'Từ vựng Nhật → Việt', icon: '🇯🇵' },
  han: { ten: 'Đọc chữ Hán', icon: '漢' },
  kata: { ten: 'Katakana', icon: 'カ' },
  so: { ten: 'Số · ngày · giờ', icon: '🔢' },
  chao: { ten: 'Chào hỏi · câu cửa miệng', icon: '🙇' },
  np: { ten: 'Ngữ pháp (ポイント)', icon: '📐' },
  ghep: { ten: 'Ghép câu', icon: '🧩' },
  dich: { ten: 'Dịch câu', icon: '🔁' },
  nghe: { ten: 'Nghe', icon: '🔊' },
};
export const THU_TU_LOAI: LoaiNH[] = ['tu-vn', 'tu-nv', 'han', 'kata', 'so', 'chao', 'np', 'ghep', 'dich', 'nghe'];

export type MucNH = { khoa: string; bai: number; c: CauNH };

/** Băm FNV-1a ⇒ khoá ổn định theo NỘI DUNG câu (đổi thứ tự câu không mất tiến độ). */
export function bam(t: string): string {
  let h = 2166136261;
  for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(36);
}

export function khoaCauNH(bai: number, c: CauNH): string {
  const dap = c.k === 'chon' ? c.dung : c.k === 'go' ? c.dap : c.dap.join('');
  return `${bai}-${bam(`${c.l}|${c.q}|${'nghe' in c ? c.nghe ?? '' : ''}|${dap}`)}`;
}

export function xao<T>(a: T[], rnd: () => number = Math.random): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

/** Tiến độ một câu: d = số lần đúng, s = số lần sai, k = lần gần nhất đúng (1) / sai (0). */
export type TienDoNH = { d: number; s: number; k: 0 | 1 };
export type KhoNH = Record<string, TienDoNH>;
export const KHOA_LUU = 'dekiru-ngan-hang-v1';

export function docKho(): KhoNH {
  try { return JSON.parse(localStorage.getItem(KHOA_LUU) || '{}') as KhoNH; } catch { return {}; }
}
export function ghiKho(k: KhoNH) {
  try { localStorage.setItem(KHOA_LUU, JSON.stringify(k)); } catch { /* đầy bộ nhớ / chế độ riêng tư */ }
}
export function ghiLuotNH(kho: KhoNH, khoa: string, dung: boolean): KhoNH {
  const cu = kho[khoa] ?? { d: 0, s: 0, k: 0 };
  return { ...kho, [khoa]: { d: cu.d + (dung ? 1 : 0), s: cu.s + (dung ? 0 : 1), k: dung ? 1 : 0 } };
}
/** "Đã thuộc" = lần gần nhất trả lời đúng. "Câu sai" = lần gần nhất trả lời sai. */
export const daThuoc = (kho: KhoNH, khoa: string) => kho[khoa]?.k === 1;
export const dangSai = (kho: KhoNH, khoa: string) => kho[khoa]?.k === 0 && (kho[khoa]?.s ?? 0) > 0;

/** Bỏ furigana + dấu markup ⇒ chữ để máy đọc. */
export const chuDoc = (t: string) => t.replace(/\{([^|}]+)\|([^}]+)\}/g, '$1').replace(/\*\*|==|~~/g, '');
/** So ghép câu: bỏ dấu cách. */
export const gonGhep = (a: string[]) => a.join('').replace(/\s+/g, '');
