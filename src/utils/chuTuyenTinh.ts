/**
 * Phép dò chữ chạy trong thời gian TỶ LỆ THUẬN với độ dài, thay cho các regex quen tay chạy theo bình phương hoặc lập phương
 * (REGEXTREO2312). Node chỉ có một luồng: một regex như vậy trên chữ client gửi là cả web đứng chờ. THUẦN, không thư viện.
 * Quy tắc: cắt trần TRƯỚC khi dò, và không viết hai phép lặp cạnh nhau cùng nhận một ký tự. `scripts/kiem-regex.test.mjs` canh chỗ mới.
 */

/** Chữ client gửi, đã cắt trần. Không phải chuỗi ⇒ ''. */
export const chuNgan = (v: unknown, tran: number): string => (typeof v === 'string' ? v.slice(0, tran) : '');

/** Địa chỉ email đúng dạng `a@b.c`, tối đa 254 ký tự (trần của chuẩn SMTP). */
export const laEmail = (v: unknown): v is string => typeof v === 'string' && v.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

/** Bỏ mọi ký tự thuộc `tap` ở CUỐI chuỗi — thay cho `/[.,;]+$/`, `/\/+$/`. */
export function boCuoi(s: string, tap: string): string {
  let n = s.length;
  while (n > 0 && tap.includes(s[n - 1])) n--;
  return n === s.length ? s : s.slice(0, n);
}
/** Bỏ mọi ký tự thuộc `tap` ở hai đầu. */
export function boHaiDau(s: string, tap: string): string {
  let i = 0;
  while (i < s.length && tap.includes(s[i])) i++;
  return boCuoi(s.slice(i), tap);
}

/** Bỏ khoảng trắng và tab đứng trước dấu xuống dòng — thay cho `/[ \t]+\n/g`. Dòng cuối (không có xuống dòng sau) giữ nguyên. */
export function boTrangCuoiDong(s: string): string {
  if (!s.includes('\n')) return s;
  const d = s.split('\n');
  for (let i = 0; i < d.length - 1; i++) d[i] = boCuoi(d[i], ' \t');
  return d.join('\n');
}

/** Thẻ HTML. Khác `/<[^>]+>/`: không nuốt `<` ở giữa, nên "a < b, <b>c</b>" giữ được chữ "a < b" và mỗi vị trí chỉ xét một lần. */
export const RE_THE = /<[^<>]+>/g;

/** Bỏ cả khối `<ten …>…</ten>` (script, style…). Khối không có thẻ đóng thì để nguyên. */
export function boKhoiThe(html: string, ten: readonly string[], thay = ''): string {
  const mo = new RegExp(`<(${ten.join('|')})`, 'gi');
  const hetDong = new Set<string>(); // thẻ không còn thẻ đóng nào phía sau: khỏi tìm lại
  let ra = ''; let tu = 0; let m: RegExpExecArray | null;
  while ((m = mo.exec(html))) {
    const t = m[1].toLowerCase();
    if (hetDong.has(t)) continue;
    const dong = new RegExp(`</${t}>`, 'gi'); dong.lastIndex = mo.lastIndex;
    if (!dong.exec(html)) { hetDong.add(t); continue; }
    ra += html.slice(tu, m.index) + thay; tu = dong.lastIndex; mo.lastIndex = tu;
  }
  return ra + html.slice(tu);
}
