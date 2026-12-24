/**
 * Gợi ý và ràng buộc của đề Code Lab là CHỮ THƯỜNG, nhưng nhiều bộ đề bọc mã trong `<code>…</code>` (GOIYMA2412). In thẳng thì người học
 * thấy nguyên cả thẻ. Tách ra thành khúc chữ và khúc mã để vẽ bằng phần tử React: chỉ nhận đúng cặp `<code>`, mọi dấu `<` khác giữ là chữ
 * (đề React, HTML có thẻ thật trong gợi ý), nên không cần và không được chèn HTML.
 */
export type KhucChu = { ma: boolean; chu: string };

const giaiMa = (s: string) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');

export function tachChuCoMa(s: string): KhucChu[] {
  const ra: KhucChu[] = []; let tu = 0;
  for (const m of s.matchAll(/<code>([\s\S]*?)<\/code>/g)) {
    if (m.index > tu) ra.push({ ma: false, chu: s.slice(tu, m.index) });
    if (m[1]) ra.push({ ma: true, chu: giaiMa(m[1]) });
    tu = m.index + m[0].length;
  }
  if (!ra.length && tu === 0) return [{ ma: false, chu: s }];
  if (tu < s.length) ra.push({ ma: false, chu: s.slice(tu) });
  // Đề có thẻ <code> là đề viết kiểu HTML ⇒ phần chữ quanh nó cũng dùng &lt; &amp;.
  return ra.map((k) => (k.ma ? k : { ...k, chu: giaiMa(k.chu) }));
}
