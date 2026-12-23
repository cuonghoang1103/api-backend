/**
 * Chữ của đề thi, sửa ở LỚP HIỆN (23/12/2026). Kho đề có hàng nghìn câu chép từ giấy, đi qua nhiều công cụ, nên còn sót dấu của công
 * cụ: rào Markdown ```, `&amp;lt;` thoát hai lần, thẻ <b> hiện thành chữ, mã mất thụt lề, thẻ tô màu chen giữa từ. Sửa một chỗ ở đây
 * thì mọi câu, kể cả câu đã nằm trong CSDL, đều hiện đúng mà không phải sửa dữ liệu.
 *
 * Chạy TRƯỚC `sanitizeHtml`: chỉ tạo ra <pre>, <code>, <b>, <i>, <em>, <strong> không thuộc tính, và bộ lọc XSS vẫn chạy sau cùng.
 */
const VN = 'À-ỹ';
const KHOI_MA = /(<pre[\s\S]*?<\/pre>|<code[\s\S]*?<\/code>)/i;
/** Áp một phép sửa lên phần nằm ngoài <pre> và <code>. */
const ngoaiMa = (s: string, f: (k: string) => string) => s.split(KHOI_MA).map((k, i) => (i % 2 ? k : f(k))).join('');

const XUONG_DAU = /^(?:\s|<br\s?\/?>)/, XUONG_CUOI = /(?:\s|<br\s?\/?>)$/;
/** Bỏ khoảng trắng và <br> ở một đầu. Đi từng mẩu, không dùng `(…)*$` để chuỗi dài không làm chậm bình phương. */
const boDau = (s: string) => { let i = 0; for (let m; (m = XUONG_DAU.exec(s.slice(i, i + 6))); i += m[0].length); return s.slice(i); };
const boCuoi = (s: string) => { let i = s.length; for (let m; i > 0 && (m = XUONG_CUOI.exec(s.slice(Math.max(0, i - 6), i))); i -= m[0].length); return s.slice(0, i); };

/** Rào ```java … ```: nếu bên trong đã là <pre> thì bỏ rào, không thì đóng phần đó thành khối mã. */
function boRao(s: string): string {
  let ra = '', vt = 0;
  for (let i = s.indexOf('```'); i >= 0;) {
    const j = s.indexOf('```', i + 3); if (j < 0) break;
    const than = s.slice(i + 3, j); const nn = /^\w*/.exec(than)![0]; const trong = boDau(than.slice(nn.length)); let moi: string | null = null;
    const pre = trong.startsWith('</p>') ? trong.slice(4).trim() : '';
    if (pre.startsWith('<pre') && /<\/pre>\s*<p>$/.test(pre) && pre.indexOf('</pre>') === pre.lastIndexOf('</pre>')) moi = `</p>${pre.slice(0, pre.indexOf('</pre>') + 6)}<p>`;
    else if (trong && !trong.includes('</p>') && !trong.includes('<p') && trong.length < 20_000) moi = `</p><pre><code${nn ? ` class="language-${nn}"` : ''}>${boCuoi(trong).replace(/<br\s?\/?>\n?/g, '\n')}</code></pre><p>`;
    if (moi === null) { i = j; continue; }
    ra += boCuoi(s.slice(vt, i)) + moi; vt = s.length - boDau(s.slice(j + 3)).length; i = s.indexOf('```', vt);
  }
  return vt ? (ra + s.slice(vt)).replace(/<p>\s?<\/p>/g, '') : s;
}

const HAI_LAN = /&amp;(?:<[^<>]+>)*(?:lt|gt|quot|nbsp|#0?39|#x27)(?:<[^<>]+>)*;/;
const goMau = (s: string) => s.replace(/<span class="hljs[^"]*">|<\/span>/g, '');
const CAT_TU = new RegExp(`[${VN}]<span class="hljs[^>]*>[a-zA-Z${VN}]|</span>[${VN}]`);
/** `&amp;lt;` ⇒ `&lt;`. Câu có `&amp;amp;` là câu HỎI về thực thể HTML/XML nên để nguyên. */
function boThoatDoi(s: string): string {
  const t = s.replace(/<pre[^>]*>[\s\S]*?<\/pre>/g, (p) => (CAT_TU.test(p) || (HAI_LAN.test(p) && p.includes('<span class="hljs')) ? goMau(p) : p));
  return t.includes('&amp;amp;') ? t : t.replace(/&amp;(lt|gt|quot|nbsp|#0?39|#x27);/g, '&$1;');
}

const DAU_NHAY = /`([^`\n<>]{1,200})`/g;
/** Chữ `trong dấu huyền ngược` ⇒ mã. Chuỗi mẫu của JavaScript (có ${…}) hoặc số dấu lẻ thì để nguyên. */
const nhayThanhMa = (s: string) => ngoaiMa(s, (k) => ((k.match(/`/g)?.length ?? 0) % 2 ? k : k.replace(DAU_NHAY, (m, c: string) => (c.includes('${') ? m : `<code>${c}</code>`))));
/** Lời giải: `&lt;b&gt;…&lt;/b&gt;` thành thẻ thật. Đề bài thì không: ở đó thẻ có thể chính là thứ được hỏi. */
const hienThe = (s: string) => ngoaiMa(s, (k) => k.replace(/&lt;(b|i|em|strong|code)&gt;((?:(?!&lt;\/?\1&gt;)[\s\S])*?)&lt;\/\1&gt;/g, '<$1>$2</$1>'));

const chuTran = (l: string) => l.replace(/<[^<>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#0?39;|&#x27;/g, "'").replace(/&amp;/g, '&');
const DIEU_KHIEN = /^(?:(?:else\s+)?(?:if|for|while)\s*\(.*\)|else|if\b.*\bthen|.*\bthì|ngược lại|nếu không)\s*$/i;
/**
 * Thụt lề lại mã dùng ngoặc nhọn đã mất hết khoảng trắng đầu dòng (đề Java/C chép từ ảnh). Chỉ thêm khoảng trắng: không thêm, bớt
 * hay đổi chỗ dòng nào. Mã còn dù một dòng thụt lề, mã đánh số dòng, hoặc ngoặc không cân thì để nguyên.
 */
export function thutLeMa(ma: string): string {
  const dong = ma.split('\n'); if (dong.length < 4 || dong.length > 400) return ma;
  const tran = dong.map(chuTran); const co = tran.filter((l) => l.trim());
  if (co.length < 4 || tran.some((l) => /^[ \t]+\S/.test(l)) || co.filter((l) => /^(?:\d+\s*[.:)>|]?\s|line\s?\d+|[$+-] )/i.test(l)).length > 1) return ma;
  const sach = tran.map((l) => l.replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, '""').replace(/\/\/.*$/, '').trim());
  const dem = (s: string, c: string) => s.split(c).length - 1; const mo = dem(sach.join(''), '{'), dg = dem(sach.join(''), '}');
  if (!mo || Math.abs(mo - dg) > 1 || !/[(:]/.test(sach.join(''))) return ma; // tập hợp như `{ AB -> C ; … }` không phải mã
  let sau = 0, treo = 0; const nhan: boolean[] = []; // nhan[k]: khối sâu k đang ở trong một `case`
  return dong.map((goc, i) => {
    let c = sach[i]; if (!tran[i].trim()) return goc;
    if (!c) return '    '.repeat(sau) + goc; // dòng chỉ có chú thích
    const dinh = /^\{(?=[^\s}])/.test(c); // "{if (n < 0)" ⇒ "{   if (n < 0)"
    const l = dinh ? goc.replace(/^((?:<[^<>]+>)*)\{((?:<\/span>)?)/, '$1{$2   ') : goc;
    const dau = dem(/^[}\])]+/.exec(c)?.[0] ?? '', '}'); const muc = Math.max(0, sau - dau);
    if (dau) { nhan.length = Math.min(nhan.length, muc + 1); treo = 0; }
    const laNhan = /^(?:case\b.*|default\s*):/.test(c); if (laNhan) nhan[muc] = true;
    const them = nhan.slice(0, muc + 1).filter(Boolean).length - (laNhan || (dau > 0 && nhan[muc]) ? 1 : 0);
    const thut = muc + Math.max(0, them) + (c.startsWith('{') ? 0 : treo);
    sau = Math.max(0, sau + dem(c, '{') - dem(c, '}')); if (sau < muc) nhan.length = sau + 1;
    const moDau = c.startsWith('{'); c = c.replace(/^[{}\s]+/, '');
    treo = DIEU_KHIEN.test(c) ? (moDau ? 0 : treo) + 1 : 0;
    return c.startsWith('#') ? l : '    '.repeat(thut) + l;
  }).join('\n');
}
const thutKhoi = (s: string) => s.replace(/(<pre[^>]*>(?:<code[^>]*>)?)([\s\S]*?)((?:<\/code>)?<\/pre>)/g, (m, a: string, b: string, c: string) => (/mermaid/.test(a) || !b.includes('{') ? m : a + thutLeMa(b) + c));

/** Mã nhiều dòng nằm thẳng trong một phương án (không có <pre>): phải giữ xuống dòng, không thì dồn thành một hàng. */
export const canGiuDong = (html: string) => /\S[ \t]*\n[ \t]*\S/.test(html.replace(/<pre[\s\S]*?<\/pre>/g, '')) && !/<(?:p|div|ul|ol|table)\b/.test(html);

/** Một nửa ngôn ngữ của đề, phương án hoặc lời giải ⇒ HTML để đưa qua `sanitizeHtml`. */
export function chuanChuDe(html: string, loiGiai = false): string {
  if (!html) return html;
  let s = html;
  if (loiGiai) s = hienThe(s);
  s = boThoatDoi(boRao(s));
  // Đề tiếng Nhật chép từ giấy còn sót `<br>` bị thoát thành chữ. Đề hỏi về HTML không có chữ Nhật nên không bị đụng.
  if (s.includes('&lt;br') && /[\u3040-\u30ff]/.test(s)) s = ngoaiMa(s, (k) => k.replace(/&lt;br\s?\/?&gt;/g, '<br>'));
  if (s.includes('`')) s = nhayThanhMa(s);
  return s.includes('<pre') ? thutKhoi(s) : s;
}
