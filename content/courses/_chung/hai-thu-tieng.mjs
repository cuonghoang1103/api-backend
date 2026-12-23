/**
 * Chữ dùng chung cho cả hai khối ngôn ngữ của một bài (bảng, khối mã, thẻ nguồn viết một lần rồi chèn vào cả ml-en lẫn ml-vi):
 * viết 'English|||Tiếng Việt' ngay chỗ đó, veKhoa(spec) giữ đúng một vế ở mỗi khối lúc dựng khoá. Chỗ đứng ngoài cả hai khối
 * thành hai span ml-en / ml-vi. Chỉ đụng tới thân bài (content); tên bài và quiz vẫn tách "|||" ở giao diện như trước.
 */
const CAP = /(\s*)([^<>|]*?)(?<!\|)\|\|\|(?!\|)([^<>|]*?)(\s*)(?=<|$)/g;
const the = /<(\/?)([a-zA-Z][\w-]*)([^>]*)>/g;
export function veHaiThu(html) {
  if (typeof html !== 'string' || !html.includes('|||')) return html;
  const doan = []; const chong = []; let cu = 0; let m; the.lastIndex = 0;
  const ngon = () => chong.findLast((x) => x.n)?.n ?? null;
  while ((m = the.exec(html))) {
    doan.push([html.slice(cu, m.index), ngon()], [m[0], 'the']); cu = the.lastIndex;
    if (m[1]) { const i = chong.findLastIndex((x) => x.t === m[2]); if (i >= 0) chong.length = i; } else if (!/\/$/.test(m[3]) && !/^(?:img|br|hr|input|col|wbr|source|path|rect|line|circle|use)$/i.test(m[2])) chong.push({ t: m[2], n: /\bml-(en|vi)\b/.exec(m[3])?.[1] });
  }
  doan.push([html.slice(cu), ngon()]);
  return doan.map(([s, n]) => (n === 'the' || !s.includes('|||') ? s : s.replace(CAP, (_, a, en, vi, b) => a + (n === 'en' ? en : n === 'vi' ? vi : `<span class="ml-en">${en}</span><span class="ml-vi">${vi}</span>`) + b))).join('');
}
export const veKhoa = (spec) => ({ ...spec, sections: spec.sections.map((s) => ({ ...s, lessons: s.lessons.map((l) => (l.content?.includes('|||') ? { ...l, content: veHaiThu(l.content) } : l)) })) });
