/**
 * Dấu "<" trong công thức hay trong chữ KHÔNG phải là mở thẻ (WEB-48, 22/12/2026).
 *
 * Đề lưu `$(x=y^2)\land(x<y)$` nguyên văn. Trình duyệt (và DOMPurify) đọc `<y)]$ …` thành một thẻ tên lạ rồi nuốt mọi
 * thứ tới dấu ">" kế tiếp, hoặc tới hết chuỗi ⇒ câu hỏi cụt. Hàm này đổi thành `&lt;` những dấu "<" không mở một thẻ
 * HTML thật, chạy TRƯỚC bộ lọc XSS. Chỉ có đổi "<" thành chữ, không bao giờ tạo ra thẻ mới, và DOMPurify vẫn chạy sau
 * ⇒ không nới lỏng gì. Thẻ nguy hiểm (`<script>`, `<iframe>`…) vẫn được nhận là thẻ để bộ lọc gỡ như trước.
 *
 * Coi là thẻ khi: tên có trong HTML/SVG, viết thường hết (hoặc HOA hết, từ 2 chữ: `List<T>`, `Map<String, Object>` là
 * chữ), sau tên là khoảng trắng, "/" hoặc ">", và phần còn lại trống, có thuộc tính `ten=`, hoặc toàn thuộc tính cờ.
 */
const TEN_THE = new Set((
  'a abbr acronym address area article aside audio b base basefont bdi bdo big blink blockquote body br button canvas caption '
  + 'center cite code col colgroup data datalist dd del details dfn dialog dir div dl dt em embed fieldset figcaption figure '
  + 'font footer form frame frameset h1 h2 h3 h4 h5 h6 head header hgroup hr html i iframe img input ins kbd label legend li '
  + 'link main map mark marquee math menu meta meter nav nobr noembed noframes noscript object ol optgroup option output p '
  + 'param picture plaintext portal pre progress q rp rt ruby s samp script search section select slot small source span '
  + 'strike strong style sub summary sup svg table tbody td template textarea tfoot th thead time title tr track tt u ul var '
  + 'video wbr xmp '
  + 'annotation annotation-xml semantics mrow mi mo mn ms mtext mfrac msqrt mroot msub msup msubsup munder mover munderover '
  + 'mtable mtr mtd mspace mpadded mphantom menclose mstyle mglyph malignmark '
  + 'animate animatemotion animatetransform circle clippath defs desc ellipse feblend fecolormatrix fegaussianblur femerge '
  + 'femergenode feoffset feflood fecomposite filter foreignobject g image line lineargradient marker mask path pattern '
  + 'polygon polyline radialgradient rect set stop switch symbol text textpath tspan use view'
).split(' '));

const CO = new Set((
  'open disabled checked controls muted loop autoplay hidden allowfullscreen async defer selected readonly required multiple '
  + 'reversed ismap nomodule novalidate playsinline inert itemscope download contenteditable'
).split(' '));

// Tên thẻ, rồi phần thuộc tính (chuỗi trong nháy được phép chứa ">"), rồi ">".
const MO = /<(\/?)([a-zA-Z][a-zA-Z0-9-]*)((?:[\s/](?:"[^"]*"|'[^']*'|[^"'<>])*)?)>/y;
// Thuộc tính viết lỗi nháy (`class="a"">`): trình duyệt vẫn đọc được, nên lấy tới dấu ">" gần nhất, miễn có `ten=`.
const HONG = /<([a-zA-Z][a-zA-Z0-9-]*)\s+[a-zA-Z-]+\s*=[^<>]*>/y;
// Thẻ bị cắt cụt ở cuối chuỗi (đoạn trích): vẫn coi là thẻ để bộ lọc bỏ đi như cũ.
const CUT = /<([a-zA-Z][a-zA-Z0-9-]*)\s+[a-zA-Z-]+\s*=\s*(?:"[^"<>]*|'[^'<>]*|[^\s"'<>]*)$/y;

const laTen = (ten: string) => {
  const thuong = ten.toLowerCase();
  if (!TEN_THE.has(thuong)) return false;
  return ten === thuong || (ten.length > 1 && ten === ten.toUpperCase())
    // SVG viết lẫn hoa thường (linearGradient, clipPath) — chữ đầu luôn thường.
    || (/^[a-z]/.test(ten) && /[A-Z]/.test(ten));
};

const laThuocTinh = (s: string, dong: boolean) => {
  const t = s.replace(/\/\s*$/, '').trim();
  if (!t) return true;
  if (dong) return false;
  if (/^[a-zA-Z_:@][\w:.@-]*\s*=/.test(t) || /["'\s][a-zA-Z_:][\w:.-]*\s*=\s*["']/.test(t)) return true;
  return t.split(/\s+/).every((w) => CO.has(w.toLowerCase()));
};

export function thoatDauNhoHon(html: string): string {
  if (!html || !html.includes('<')) return html;
  let ra = '';
  let i = 0;
  while (i < html.length) {
    const j = html.indexOf('<', i);
    if (j < 0) { ra += html.slice(i); break; }
    ra += html.slice(i, j);
    if (html.startsWith('<!--', j)) {
      const k = html.indexOf('-->', j + 4);
      if (k >= 0) { ra += html.slice(j, k + 3); i = k + 3; continue; }
    }
    MO.lastIndex = j;
    const m = MO.exec(html);
    if (m && laTen(m[2]) && laThuocTinh(m[3], m[1] === '/')) { ra += m[0]; i = j + m[0].length; continue; }
    HONG.lastIndex = j; CUT.lastIndex = j;
    const c = m ? null : HONG.exec(html) ?? CUT.exec(html);
    if (c && laTen(c[1])) { ra += c[0]; i = j + c[0].length; continue; }
    ra += '&lt;';
    i = j + 1;
  }
  return ra;
}
