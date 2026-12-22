/**
 * Thẻ HTML thật, để bóc chữ gửi AI. `/<[^>]+>/` coi cả `x<y)]$ … $z>` là một thẻ rồi xoá luôn đoạn giữa (WEB-48):
 * thẻ phải có tên theo sau bởi khoảng trắng, "/" hoặc ">", và không chứa "<" khác bên trong.
 */
export const RE_THE_HTML = /<(?:!--[\s\S]*?--|\/?[a-z][a-z0-9-]*(?:[\s/][^<>]*)?)>/gi;

/** Thực thể có tên hay gặp trong nội dung khoá học (đo 22/12/2026 trên 18.872 bài). Tên lạ thì giữ nguyên chữ, không đoán. */
const TEN_THUC_THE: Record<string, string> = {
  nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'",
  lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”', laquo: '«', raquo: '»', hellip: '…', mdash: '—', ndash: '–', middot: '·', bull: '•',
  rarr: '→', larr: '←', uarr: '↑', darr: '↓', harr: '↔', rArr: '⇒', lArr: '⇐', hArr: '⇔', times: '×', divide: '÷', minus: '−', plusmn: '±',
  ge: '≥', le: '≤', ne: '≠', asymp: '≈', approx: '≈', equiv: '≡', infin: '∞', radic: '√', sum: '∑', prod: '∏', int: '∫', part: '∂', isin: '∈',
  notin: '∉', cap: '∩', cup: '∪', sub: '⊂', sube: '⊆', and: '∧', or: '∨', not: '¬', forall: '∀', exist: '∃', empty: '∅',
  deg: '°', micro: 'µ', sup1: '¹', sup2: '²', sup3: '³', frac12: '½', frac14: '¼', frac34: '¾', permil: '‰', copy: '©', reg: '®', trade: '™', euro: '€',
  alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ε', theta: 'θ', lambda: 'λ', mu: 'μ', pi: 'π', rho: 'ρ', sigma: 'σ', tau: 'τ', phi: 'φ',
  omega: 'ω', Gamma: 'Γ', Delta: 'Δ', Theta: 'Θ', Lambda: 'Λ', Pi: 'Π', Sigma: 'Σ', Phi: 'Φ', Omega: 'Ω',
  lbrace: '{', rbrace: '}', lcub: '{', rcub: '}', dollar: '$', grave: '`', bsol: '\\', ensp: ' ', emsp: ' ', thinsp: ' ', shy: '', zwnj: '', zwj: '',
};

/**
 * Giải mã thực thể HTML, MỘT lượt: `&amp;lt;` ⇒ `&lt;` (đúng như trình duyệt), không thành `<`. Dùng SAU khi đã bỏ thẻ — giải mã
 * trước thì `&lt;User /&gt;` trong khối mã thành một thẻ rồi bị xoá mất. Trong chuỗi `.replace()`: `.replace(RE_THUC_THE, motThucThe)`.
 */
export const RE_THUC_THE = /&(?:#x([0-9a-f]{1,6})|#(\d{1,7})|([a-z][a-z0-9]{1,8}));/gi;
export function motThucThe(nguyen: string, hex?: string, dec?: string, ten?: string): string {
  if (ten) return TEN_THUC_THE[ten] ?? TEN_THUC_THE[ten.toLowerCase()] ?? nguyen;
  const m = parseInt(hex ?? dec ?? '', hex ? 16 : 10);
  if (m === 160) return ' ';
  return m > 0 && m <= 0x10ffff && !(m >= 0xd800 && m <= 0xdfff) ? String.fromCodePoint(m) : nguyen;
}
export const giaiMaThucThe = (s: string): string => s.replace(RE_THUC_THE, motThucThe);
