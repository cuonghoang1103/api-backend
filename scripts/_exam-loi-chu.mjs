/**
 * Lỗi chữ trong một câu đề (23/12/2026): những thứ người học NHÌN THẤY sai mà bộ kiểm cấu trúc cho qua.
 * Rào ```, thực thể thoát hai lần, thẻ thô trong lời giải, thụt lề mã: trang tự sửa lúc hiện (frontend/src/lib/phongThi/chuDe.ts).
 * Dùng chung cho exam-check.mjs (từng tệp) và exam-noi-dung.test.mjs (cả ngân hàng, trong npm test).
 */
const LOAI = [
  ['vỡ mã UTF-8', /Ã[\u0080-\u00bf]|â€|áº|á»|Æ°|ï»¿|ãƒ|\ufffd/],
  ['ký tự phông riêng', /[\ue000-\uf8ff]/],
  ['thẻ định dạng hiện thành chữ', /&lt;(b|em|strong)&gt;(?:(?!&lt;)[\s\S]){1,400}&lt;\/\1&gt;/],
  ['lời ghi của người chép đề', /source (?:image|screenshot|scan)\b|TRUNCATED HERE|cut off in source|not (?:captured|visible) in|ảnh nguồn|\bq\d+\.png\b(?![^<]*>)/i],
  ['công thức vỡ vì \\ne thành xuống dòng', /\$[^$<\n]*(?:<br\s*\/?>|\n)e-?\d[^$<]*\$/],
];
/** Môn dạy HTML hay web thì `<b>…</b>` hiện thành chữ là chủ ý. */
const MON_HTML = /^(?:WED|PRJ|FER|SDN|MMA|WDU|web|next|node|tailwind|typescript)/i;
const trong = (s) => !s.replace(/<(?!img)[^>]+>/g, '').replace(/&nbsp;/g, '').trim();
const gon = (s) => s.replace(/\s+/g, ' ').trim();

/** Danh sách lỗi của một câu; rỗng = sạch. `mon` = mã môn hoặc slug khoá. */
export function loiChu(q, mon = '') {
  const loi = [];
  const truong = [['đề', q.prompt], ['giải thích', q.explanation], ...(q.options ?? []).map((o, i) => [`phương án ${'ABCDEFGH'[i]}`, o?.text])];
  for (const [ten, s] of truong) {
    if (typeof s !== 'string' || !s) continue;
    for (const [loai, re] of LOAI) {
      if (loai.startsWith('thẻ định dạng') && (ten === 'giải thích' || MON_HTML.test(mon))) continue;
      if (loai.startsWith('lời ghi') && ten === 'giải thích') continue;
      const m = re.exec(s);
      if (m) loi.push(`${ten}: ${loai} (…${s.slice(Math.max(0, m.index - 20), m.index + 30).replace(/\n/g, '⏎')}…)`);
    }
  }
  if (q.kind === 'MCQ') {
    const ve = (q.options ?? []).map((o) => { const t = String(o?.text ?? ''); const i = t.indexOf('|||'); return i < 0 ? [t, t] : [t.slice(0, i), t.slice(i + 3)]; });
    ve.forEach(([en, vi], i) => { if (trong(en) || trong(vi)) loi.push(`phương án ${'ABCDEFGH'[i]}: trống một vế (nội dung có dấu "|" thì viết &#124;)`); });
    const en = ve.map((v) => gon(v[0]));
    if (en.length && en.every((s) => /^(?:Option|Answer|Choice) [A-F]\b/.test(s))) loi.push('phương án chỉ ghi "Option A, B…", chưa có nội dung');
    const tr = en.findIndex((s, i) => s && en.indexOf(s) < i);
    if (tr >= 0) loi.push(`phương án ${'ABCDEFGH'[tr]} trùng hệt phương án ${'ABCDEFGH'[en.indexOf(en[tr])]}`);
  }
  return loi;
}
