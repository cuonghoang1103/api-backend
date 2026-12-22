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

const MU: Record<string, string> = { '+': '⁺', '-': '⁻', '−': '⁻', '(': '⁽', ')': '⁾', n: 'ⁿ' };
/**
 * Số mũ và chỉ số dưới ghi bằng chữ thường: mất thẻ là sai nghĩa, 2<sup>32−p</sup> không được thành "232−p".
 * Toàn số thì dùng ký tự nhỏ (2⁵³, x₁), còn lại ghi ^ và _ (2^(32−p), e^x, x_i). "1st", dấu chú thích thì để nguyên.
 * Dạng không có ngoặc mang theo MOC ở cuối; `noiMu` đổi MOC thành dấu ngăn khi chữ ngay sau sẽ dính vào.
 */
const MOC = '\ue000';
export function soMu(s: string, tren: boolean): string {
  const t = noiMu(s).trim();
  if (!t || (tren && /^(?:st|nd|rd|th|TM|SM)$/.test(t)) || /^[^\p{L}\p{N}∞+\-−]+$/u.test(t)) return s;
  if (tren ? /^[\d+\-−()n]+$/.test(t) : /^\d+$/.test(t)) return t.replace(/./gu, (c) => (/\d/.test(c) ? (tren ? '⁰¹²³⁴⁵⁶⁷⁸⁹' : '₀₁₂₃₄₅₆₇₈₉')[Number(c)]! : MU[c] ?? c));
  const dau = tren ? '^' : '_';
  if (/^\([^()]*\)$/.test(t)) return dau + t;
  return t.length === 1 || (!tren && /^[\p{L}\p{N}]+$/u.test(t)) ? dau + t + MOC : `${dau}(${t})`;
}

/** z_ασ đọc thành một chỉ số "ασ": chèn "·" (z_α·σ). Sau log, max, Σ, ∫ và trước dx thì đó không phải phép nhân, chèn dấu cách. */
const PHEP = /(?:(?<!\p{L})(?:log|lg|lim|max|min|sup|inf|proj|comp|orth|prox|argmax|argmin)|[Σ∑∏∫⋃⋂])(?:[_^](?:\([^()]*\)|[\p{L}\p{N}∞]+)|[⁰¹²³⁴-⁹₀-₉ⁿ⁺⁻])*$/u;
export function noiMu(s: string): string {
  if (!s.includes(MOC)) return s;
  const khuc = s.split(MOC);
  return khuc.reduce((truoc, sau) => {
    if (!/^(?!ⁿ)[\p{L}\p{Nd}Σ∑√]/u.test(sau)) return truoc + sau;
    return truoc + (PHEP.test(truoc) || /^d\p{L}(?!\p{L})/u.test(sau) ? ' ' : '·') + sau;
  });
}

/** Chữ thô, giữ nguyên xuống dòng (cho khối mã, kết quả terminal). */
export const chuTho = (n: Nut | { childNodes: Nut[] }): string => noiMu(tho(n));
function tho(n: Nut | { childNodes: Nut[] }): string {
  if ('value' in n && typeof n.value === 'string') return n.value;
  if ('tagName' in n && n.tagName === 'br') return '\n';
  const s = 'childNodes' in n ? n.childNodes.map(tho).join('') : '';
  return 'tagName' in n && (n.tagName === 'sup' || n.tagName === 'sub') ? soMu(s, n.tagName === 'sup') : s;
}

/** Dấu ` nằm sẵn trong bài (phím Alt+`): giữ riêng để không lẫn với dấu đánh mã; `chuHtml` trả lại nguyên hình. */
export const NHAY_THAT = '\u02cb';

function gom(n: Nut | { childNodes: Nut[] }, ma: boolean): string {
  if ('value' in n && typeof n.value === 'string') return ma ? n.value.replace(/`/g, NHAY_THAT) : n.value;
  if (!('childNodes' in n)) return '';
  if ('tagName' in n) {
    if (n.tagName === 'style' || n.tagName === 'script') return '';
    // Mã trong câu ghi giữa hai dấu `…` để nơi hiện còn tô màu được; dấu ` thật của bài thì thay bằng NHAY_THAT.
    if (n.tagName === 'code' && ma) { const t = chuTho(n).replace(/\s+/g, ' ').trim(); return t && `\`${t.replace(/`/g, NHAY_THAT)}\``; }
  }
  const s = n.childNodes.map((c) => gom(c, ma)).join('');
  if ('tagName' in n && (n.tagName === 'sup' || n.tagName === 'sub')) return soMu(s, n.tagName === 'sup');
  return 'tagName' in n && KHOI.has(n.tagName) ? ` ${s} ` : s;
}
// "tệp .class", "mục :root": dấu chấm hay hai chấm mở đầu một tên thì khoảng trắng trước nó là của bài.
// "optional chaining ?.", "spread ...", "a ?? b": ký hiệu, không phải dấu câu, nên giữ dấu cách.
// Đoạn mã giữa hai dấu ` thì để nguyên: `COPY . .` không được thành `COPY..`.
const gon = (s: string) => noiMu(s).replace(/[\s\u00a0]+/g, ' ').split(/(`[^`]*`)/)
  .map((x, i) => (i % 2 ? x : x.replace(/ ([,;)]|[!?](?![.?=])|[.:](?![\p{L}\p{N}_.:=]))/gu, '$1'))).join('').trim();
/** Chữ một dòng, không đánh dấu mã. */
export const chu = (n: The | { childNodes: Nut[] } | null | undefined): string => (n ? gon(gom(n, false)) : '');
/** Chữ một dòng, mã trong câu nằm giữa hai dấu `…`. */
export const chuMa = (n: The | { childNodes: Nut[] } | null | undefined): string => (n ? gon(gom(n, true)) : '');
