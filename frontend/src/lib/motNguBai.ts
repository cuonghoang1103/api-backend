/**
 * Thân bài song ngữ còn đúng một thứ tiếng: bỏ mọi khối `ml-en` khi đọc tiếng Việt, `ml-vi` khi đọc tiếng Anh. Cùng luật với
 * `boNgonNguKhac` ở máy chủ (src/services/courseTutor.context.ts). Đếm cặp thẻ vì khối giảng thường lồng <div> con.
 * Bài chỉ có một thứ tiếng thì giữ nguyên, không được mất trắng.
 */
export function motNguBai(html: string, locale: string): string {
  const bo = locale === 'en' ? 'vi' : 'en'; const giu = locale === 'en' ? 'en' : 'vi';
  const co = (l: string) => new RegExp(`class="[^"]*\\bml-${l}\\b`).test(html);
  if (!co(bo) || !co(giu)) return html;
  const mo = new RegExp(`<(div|span|p|section)\\b[^>]*\\bclass="[^"]*\\bml-${bo}\\b[^"]*"[^>]*>`, 'g');
  let ra = ''; let tu = 0; let m: RegExpExecArray | null;
  while ((m = mo.exec(html))) {
    ra += html.slice(tu, m.index);
    const the = new RegExp(`</?${m[1]}\\b[^>]*>`, 'g'); the.lastIndex = mo.lastIndex;
    let sau = 1; let t: RegExpExecArray | null = null;
    while (sau > 0 && (t = the.exec(html))) sau += t[0][1] === '/' ? -1 : 1;
    tu = sau === 0 ? the.lastIndex : html.length; mo.lastIndex = tu;
  }
  return ra + html.slice(tu);
}
