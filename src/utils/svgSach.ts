/**
 * Lọc SVG không tin được bằng cách ĐỌC TỪNG THẺ một lượt từ trái sang phải, rồi ghi lại những gì được giữ. Trước 23/12/2026 bộ lọc là
 * một chuỗi phép thay regex: thẻ viết méo thì lọt, và chuỗi thẻ mở lặp lại làm máy chủ đứng lâu (REGEXTREO2312).
 *
 * Gặp chỗ không đọc được (thẻ không đóng, dấu "<" lạc, khối bị cấm không có thẻ đóng) ⇒ trả `null`, không đoán.
 */
export interface ThuocThe { ten: string; giaTri: string | null; dau: number; cuoi: number }
export interface The { ten: string; thuoc: ThuocThe[]; tuDong: boolean; cuoi: number }

const RE_TEN = /<([A-Za-z_][\w:.-]*)/y;
const RE_THUOC = /[\s/]*([^\s"'<>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'<>=`]+)))?/y;
const RE_KET = /\s*(\/?)>/y;

/** Đọc một thẻ mở bắt đầu ở `i`, hiểu cả dấu "<" và ">" nằm trong ngoặc kép. Sai cú pháp ⇒ `null`. */
export function docThe(s: string, i: number): The | null {
  RE_TEN.lastIndex = i; const t = RE_TEN.exec(s);
  if (!t) return null;
  const thuoc: ThuocThe[] = []; let vt = RE_TEN.lastIndex;
  for (;;) {
    RE_KET.lastIndex = vt; const k = RE_KET.exec(s);
    if (k) return { ten: t[1], thuoc, tuDong: k[1] === '/', cuoi: RE_KET.lastIndex };
    if (!/[\s/]/.test(s[vt] ?? '') && s[vt - 1] !== '"' && s[vt - 1] !== "'") return null;
    RE_THUOC.lastIndex = vt; const a = RE_THUOC.exec(s);
    if (!a) return null;
    thuoc.push({ ten: a[1], giaTri: a[2] ?? a[3] ?? a[4] ?? null, dau: vt, cuoi: RE_THUOC.lastIndex }); vt = RE_THUOC.lastIndex;
  }
}

/** Thẻ `<meta>`: thuộc tính của từng thẻ, đọc một lượt. */
export function theMeta(html: string): Map<string, string>[] {
  const ra: Map<string, string>[] = []; let n = 0;
  for (const m of html.matchAll(/<meta\b/gi)) {
    if (++n > 500) break;
    const the = docThe(html.slice(m.index, m.index + 10_000), 0); // tiêu đề thật hay có dấu ">" hoặc "<" trong ngoặc kép
    if (the) ra.push(new Map(the.thuoc.map((a) => [a.ten.toLowerCase(), a.giaTri ?? ''])));
  }
  return ra;
}

/** `svg:script` ⇒ `script`: tiền tố không gian tên đặt tuỳ ý nên không được tin. */
const tenTran = (ten: string) => ten.slice(ten.lastIndexOf(':') + 1).toLowerCase();
/** Bỏ cả thẻ lẫn phần bên trong. */
const CAM = new Set(['script', 'iframe', 'object', 'embed', 'audio', 'video', 'handler', 'listener', 'base', 'meta', 'link', 'frame', 'frameset']);
const HOAT_HINH = new Set(['set', 'animate', 'animatetransform', 'animatemotion']);

/** Giá trị như trình duyệt hiểu: giải mã thực thể, bỏ khoảng trắng và ký tự điều khiển chen giữa chữ. */
const giaTriThat = (v: string) => v.replace(/&#x([0-9a-f]{1,6});?/gi, (_, h: string) => chu(parseInt(h, 16))).replace(/&#(\d{1,7});?/g, (_, d: string) => chu(Number(d)))
  .replace(/&(?:tab|newline);/gi, '').replace(/&colon;/gi, ':').replace(/&amp;/gi, '&').replace(/[\s\p{C}]/gu, '');
const chu = (n: number) => (n > 0 && n < 0x110000 ? String.fromCodePoint(n) : '');
const CHAY_DUOC = /(?:javascript|vbscript|livescript):|data:(?:text\/html|image\/svg)/i;

export interface CachLoc {
  /** Địa chỉ được giữ trong `href`. */
  href: (giaTri: string) => boolean;
  /** `bo` = bỏ thuộc tính; `rong` = đổi thành "#". */
  hrefKhac: 'bo' | 'rong';
  /** `true` = bỏ mọi foreignObject; `false` = chỉ bỏ khi nằm trong `<switch>` (có chữ thay thế bên cạnh), chỗ khác thì từ chối cả ảnh. */
  boNgoai: boolean;
}

function mot(s: string, o: CachLoc): string | null {
  const thap = s.toLowerCase(); let ra = ''; let i = 0; let trongSwitch = 0;
  while (i < s.length) {
    const j = s.indexOf('<', i);
    ra += s.slice(i, j < 0 ? s.length : j).replace(/javascript:/gi, '');
    if (j < 0) break;
    const nhay = (dau: string) => { const k = s.indexOf(dau, j + 2); return k < 0 ? -1 : k + dau.length; };
    if (s.startsWith('<!--', j)) { i = nhay('-->'); if (i < 0) return null; continue; }
    if (s.startsWith('<![CDATA[', j)) {
      i = nhay(']]>'); if (i < 0) return null;
      ra += s.slice(j + 9, i - 3).replace(/javascript:/gi, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); continue;
    }
    if (s[j + 1] === '?') { i = nhay('?>'); if (i < 0) return null; continue; }
    if (s[j + 1] === '!') {
      // <!DOCTYPE … [ … ]>: phần trong ngoặc vuông có dấu ">" của các khai báo ENTITY.
      const dong = s.indexOf('>', j); const mo = s.slice(j, dong < 0 ? j : dong).indexOf('[');
      if (dong < 0) return null;
      if (mo < 0) { i = dong + 1; continue; }
      const k = s.indexOf(']', j + mo); i = k < 0 ? -1 : s.indexOf('>', k) + 1; if (i <= 0) return null; continue;
    }
    if (s[j + 1] === '/') {
      const k = s.indexOf('>', j); if (k < 0) return null;
      const ten = /^<\/([A-Za-z_][\w:.-]*)\s*$/.exec(s.slice(j, k))?.[1]; if (!ten) return null;
      i = k + 1; const t = tenTran(ten);
      if (CAM.has(t) || t === 'foreignobject') continue;
      if (t === 'switch' && trongSwitch) trongSwitch--;
      ra += `</${ten}>`; continue;
    }
    const the = docThe(s, j); if (!the) return null;
    i = the.cuoi; const t = tenTran(the.ten);
    if (t === 'foreignobject' && !o.boNgoai && !trongSwitch) return null;
    if (CAM.has(t) || t === 'foreignobject') {
      if (the.tuDong) continue;
      const k = thap.indexOf(`</${the.ten.toLowerCase()}`, i); if (k < 0) return null;
      i = k; continue; // thẻ đóng rơi vào nhánh trên
    }
    if (HOAT_HINH.has(t) && the.thuoc.some((a) => tenTran(a.ten) === 'attributename' && /^(?:.*:)?(?:href|on.*)$/i.test(giaTriThat(a.giaTri ?? '')))) {
      if (the.tuDong) continue;
      const k = thap.indexOf(`</${the.ten.toLowerCase()}`, i); if (k < 0) return null;
      i = s.indexOf('>', k) + 1; if (!i) return null; continue;
    }
    if (t === 'switch' && !the.tuDong) trongSwitch++;
    ra += `<${the.ten}`;
    for (const a of the.thuoc) {
      const n = tenTran(a.ten); const v = a.giaTri ?? '';
      if (n.startsWith('on') || n === 'srcdoc' || n === 'formaction') continue;
      if (n === 'href' && !o.href(giaTriThat(v))) { if (o.hrefKhac === 'rong') ra += ` ${a.ten}="#"`; continue; }
      if (n !== 'href' && CHAY_DUOC.test(giaTriThat(v))) continue;
      const tho = s.slice(a.dau, a.cuoi); const trang = /^\s*/.exec(tho)![0];
      ra += `${trang || ' '}${tho.slice(trang.length).replace(/^[\s/]+/, '').replace(/</g, '&lt;')}`;
    }
    ra += the.tuDong ? `${s[the.cuoi - 3] === ' ' ? ' ' : ''}/>` : '>';
  }
  return ra.trim();
}

/** Thứ không được có trong kết quả. Dấu "<" trong chữ và trong giá trị đã được mã hoá, nên `<script` ở đây là thẻ thật. */
const CON_LAI = /<\/?(?:[\w.-]{1,60}:)?(?:script|iframe|object|embed|foreignobject|handler)\b|javascript:|<![a-z]|<\?/i;

/**
 * Lọc rồi KIỂM LẠI kết quả: còn thứ bị cấm, hoặc lọc lần nữa mà vẫn đổi (nghĩa là còn sót) ⇒ `null`.
 */
export function locSvg(svg: string, o: CachLoc): string | null {
  const a = mot(svg, o);
  if (a == null || !/^<svg[\s>]/i.test(a) || !/<\/svg>$/i.test(a) || CON_LAI.test(a)) return null;
  return mot(a, o) === a ? a : null;
}
