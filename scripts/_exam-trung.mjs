/**
 * Luật nhận ra "cùng một câu" giữa các đề của một môn: cùng đề bài, cùng bộ phương án (thứ tự nào cũng được), so theo vế Anh.
 * PHẢI giống src/services/exam/traiDapAn.ts (scripts/exam-trung.test.mjs so hai bản trên toàn kho đề).
 */
const veAnh = (s) => (String(s).includes('|||') ? String(s).split('|||')[0] : String(s).split('<div class="ml-vi"')[0]);
export const chu = (s) => veAnh(s ?? '').replace(/<\/?(?:div|p|span|strong|em|b|i|u|code|pre|sub|sup|br)\b[^>]*>/g, '').replace(/\s+/g, '').toLowerCase();

/** Khoá của câu; null khi không so được (đề bài trống, hai phương án giống hệt nhau). */
export function khoaCau(q) {
  const de = chu(q.prompt); const pa = (Array.isArray(q.options) ? q.options : []).map((o) => chu(o?.text));
  if (!de || pa.length < 2 || new Set(pa).size !== pa.length) return null;
  return [de, ...pa.sort()].join('¦');
}
export const dapCau = (q) => (q.correctIndexes ?? []).map((i) => chu(q.options[i]?.text)).sort().join('¦');

/** Các nhóm cùng câu mà khác đáp án. Một đề có hai câu cùng chữ khác đáp án thì đó là hai câu khác hình: bỏ cả nhóm. */
export function nhomTrai(cau) {
  const nhom = new Map();
  for (const x of cau) { const k = x.q.correctIndexes?.length ? khoaCau(x.q) : null; if (k) nhom.set(k, [...(nhom.get(k) ?? []), x]); }
  return new Map([...nhom].filter(([, v]) => {
    if (new Set(v.map((x) => dapCau(x.q))).size < 2) return false;
    const theoDe = new Map();
    for (const x of v) theoDe.set(x.de, (theoDe.get(x.de) ?? new Set()).add(dapCau(x.q)));
    return [...theoDe.values()].every((s) => s.size === 1);
  }));
}
