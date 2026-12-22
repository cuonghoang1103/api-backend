/** Vài hàm đọc cây HTML của parse5 — đủ cho bộ rút, không cần cả một DOM. */
import { parseFragment, type DefaultTreeAdapterMap } from 'parse5';

type Nut = DefaultTreeAdapterMap['childNode'];
export type The = DefaultTreeAdapterMap['element'];

export const laThe = (n: Nut): n is The => 'tagName' in n;
export const conThe = (e: { childNodes: Nut[] }): The[] => e.childNodes.filter(laThe);
export const thuocTinh = (e: The, ten: string): string => e.attrs.find((a) => a.name === ten)?.value ?? '';
export const coLop = (e: The, lop: string): boolean => thuocTinh(e, 'class').split(/\s+/).includes(lop);

export function docCay(html: string): { childNodes: Nut[] } {
  return parseFragment(html) as unknown as { childNodes: Nut[] };
}

/** Mọi thẻ theo thứ tự trong tài liệu; `bo` = nhánh không đi vào. */
export function moiThe(goc: { childNodes: Nut[] }, loc: (e: The) => boolean, bo?: (e: The) => boolean): The[] {
  const ra: The[] = [];
  const di = (n: { childNodes: Nut[] }) => {
    for (const c of n.childNodes) {
      if (!laThe(c) || bo?.(c)) continue;
      if (loc(c)) ra.push(c);
      di(c);
    }
  };
  di(goc);
  return ra;
}

const KHOI = new Set(['p', 'div', 'li', 'ul', 'ol', 'table', 'tr', 'td', 'th', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'pre', 'blockquote', 'section', 'br', 'dd', 'dt', 'figure', 'figcaption']);

/** Chữ thô, giữ nguyên xuống dòng (cho khối mã, kết quả terminal). */
export function chuTho(n: Nut | { childNodes: Nut[] }): string {
  if ('value' in n && typeof n.value === 'string') return n.value;
  if ('tagName' in n && n.tagName === 'br') return '\n';
  return 'childNodes' in n ? n.childNodes.map(chuTho).join('') : '';
}

function gom(n: Nut | { childNodes: Nut[] }, ma: boolean): string {
  if ('value' in n && typeof n.value === 'string') return n.value;
  if (!('childNodes' in n)) return '';
  if ('tagName' in n) {
    if (n.tagName === 'style' || n.tagName === 'script') return '';
    // Mã trong câu ghi giữa hai dấu `…` để nơi hiện còn tô màu được; mã có sẵn dấu ` thì bỏ dấu.
    if (n.tagName === 'code' && ma) { const t = chuTho(n).replace(/\s+/g, ' ').trim(); return t && !t.includes('`') ? `\`${t}\`` : t; }
  }
  const s = n.childNodes.map((c) => gom(c, ma)).join('');
  return 'tagName' in n && KHOI.has(n.tagName) ? ` ${s} ` : s;
}
const gon = (s: string) => s.replace(/[\s\u00a0]+/g, ' ').replace(/ ([,.;:!?)])/g, '$1').trim();
/** Chữ một dòng, không đánh dấu mã. */
export const chu = (n: The | { childNodes: Nut[] } | null | undefined): string => (n ? gon(gom(n, false)) : '');
/** Chữ một dòng, mã trong câu nằm giữa hai dấu `…`. */
export const chuMa = (n: The | { childNodes: Nut[] } | null | undefined): string => (n ? gon(gom(n, true)) : '');
