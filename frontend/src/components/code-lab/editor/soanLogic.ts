/**
 * Code Lab — LÕI THUẦN của ô soạn code (21/12/2026, mục 65 + "BỔ SUNG 65" danh sách rà soát).
 *
 * Ô soạn của Code Lab là <textarea> trong suốt đè lên lớp tô màu highlight.js (components/exp-hub/CodeEditor) — nhẹ, nạp
 * ngay, chạy cả app desktop. Trước đợt này nó chỉ biết Tab = 2 dấu cách: gõ `(` không tự đóng, Enter không giữ thụt lề,
 * không có gợi ý (`console.` + Ctrl+Space im lặng — đã tái hiện bằng đọc mã: không có bộ xử lý nào). Không thay bằng Monaco
 * (vài MB, cần kiểm trên trình duyệt thật mà máy soạn không chạy được Next); thêm các thao tác soạn hay dùng nhất ở đây.
 *
 * Mọi hàm nhận (văn bản, vùng chọn) và trả về MỘT phép sửa `Sua` (thay [tu, den) bằng `chen`, rồi đặt vùng chọn) hoặc
 * `null` = để trình duyệt tự xử lý phím đó. Một phép sửa duy nhất ⇒ thành phần áp bằng `execCommand('insertText')`, giữ
 * được Ctrl/⌘+Z của trình duyệt. Kiểm: `npx tsx --test frontend/src/components/code-lab/editor/soanLogic.test.ts`.
 */

export interface Sua {
  tu: number;
  den: number;
  chen: string;
  /** Vùng chọn SAU khi sửa (toạ độ trong văn bản mới). */
  chonDau: number;
  chonCuoi: number;
}

export interface Vao {
  text: string;
  /** selectionStart / selectionEnd */
  s: number;
  e: number;
  /** Họ ngôn ngữ — xem `hoNgon`. */
  ho: Ho;
}

export type Ho = 'js' | 'jsx' | 'python' | 'java' | 'c' | 'sql' | 'css' | 'html' | 'json' | 'text';

/** Họ ngôn ngữ của một tệp: đuôi tệp trước, rồi tới trường `language`. `.js` có JSX (React) ⇒ 'jsx'. */
export function hoNgon(tenTep: string, ngon: string, text = ''): Ho {
  const t = (tenTep || '').toLowerCase();
  const l = (ngon || '').toLowerCase();
  if (/\.(jsx|tsx)$/.test(t) || l === 'jsx' || l === 'tsx') return 'jsx';
  if (/\.(m?js|cjs|ts|mts)$/.test(t) || ['javascript', 'js', 'typescript', 'ts', 'node'].includes(l)) {
    return /from\s+['"]react['"]|\bReact\.|<\/[A-Za-z]|<[A-Za-z][\w.]*(\s[^<>]*)?\/>/.test(text) ? 'jsx' : 'js';
  }
  if (/\.py$/.test(t) || l === 'python' || l === 'py') return 'python';
  if (/\.(java|kt|cs|go|rs|swift|dart)$/.test(t) || ['java', 'kotlin', 'csharp', 'cs', 'go', 'rust', 'swift', 'dart'].includes(l)) return 'java';
  if (/\.(c|cpp|cc|h|hpp)$/.test(t) || ['c', 'cpp', 'c++'].includes(l)) return 'c';
  if (/\.sql$/.test(t) || l === 'sql' || l === 'postgresql' || l === 'tsql') return 'sql';
  if (/\.(css|scss)$/.test(t) || l === 'css') return 'css';
  if (/\.html?$/.test(t) || l === 'html' || l === 'xml') return 'html';
  if (/\.json$/.test(t) || l === 'json') return 'json';
  return 'text';
}

/** Đơn vị thụt lề: theo chính tệp (tab / bậc nhỏ nhất đang dùng), không có thì theo thói quen ngôn ngữ. */
export function donViThutLe(text: string, ho: Ho): string {
  if (/^\t+\S/m.test(text)) return '\t';
  let min = Infinity;
  for (const m of text.matchAll(/^( +)\S/gm)) min = Math.min(min, m[1].length);
  if (min === 2 || min === 4) return ' '.repeat(min);
  return ho === 'python' || ho === 'java' || ho === 'c' ? '    ' : '  ';
}

const MO: Record<string, string> = { '(': ')', '[': ']', '{': '}' };
const DONG = new Set([')', ']', '}']);
function nhayCua(ho: Ho): string[] {
  if (ho === 'python') return ['"', "'"];
  if (ho === 'java' || ho === 'c') return ['"', "'"];
  if (ho === 'sql') return ["'", '"'];
  if (ho === 'text') return [];
  return ['"', "'", '`'];
}
const laChu = (c: string | undefined) => !!c && /[\p{L}\p{N}_$]/u.test(c);
/** Ký tự sau con trỏ "cho phép" tự đóng: hết dòng, khoảng trắng, dấu đóng hay dấu ngăn. */
const sauChoPhep = (c: string | undefined) => c === undefined || /[\s)\]};,:>]/.test(c);

const dauDong = (text: string, i: number) => text.lastIndexOf('\n', i - 1) + 1;
const cuoiDong = (text: string, i: number) => { const k = text.indexOf('\n', i); return k < 0 ? text.length : k; };
const thutLeCua = (dong: string) => /^[ \t]*/.exec(dong)![0];

const diChuyen = (i: number): Sua => ({ tu: i, den: i, chen: '', chonDau: i, chonCuoi: i });

/** Thẻ HTML không có thẻ đóng — gõ `>` sau chúng không tự chèn `</…>`. */
const THE_RONG = new Set(['br', 'hr', 'img', 'input', 'meta', 'link', 'area', 'base', 'col', 'embed', 'source', 'track', 'wbr']);

/**
 * Gõ MỘT ký tự in được. Tự đóng cặp ngoặc/nháy, bọc vùng chọn, nhảy qua dấu đóng đã có, tự đóng thẻ JSX.
 * `null` = để trình duyệt chèn bình thường.
 */
export function goKyTu(v: Vao, ch: string): Sua | null {
  const { text, s, e, ho } = v;
  const chon = text.slice(s, e);
  const truoc = text[s - 1];
  const sau = text[e];

  if (MO[ch]) {
    if (chon) return { tu: s, den: e, chen: ch + chon + MO[ch], chonDau: s + 1, chonCuoi: s + 1 + chon.length };
    if (!sauChoPhep(sau)) return null;
    return { tu: s, den: e, chen: ch + MO[ch], chonDau: s + 1, chonCuoi: s + 1 };
  }
  if (DONG.has(ch)) {
    if (!chon && sau === ch) return diChuyen(s + 1);
    return null;
  }
  if (nhayCua(ho).includes(ch)) {
    if (chon) return { tu: s, den: e, chen: ch + chon + ch, chonDau: s + 1, chonCuoi: s + 1 + chon.length };
    if (sau === ch) return diChuyen(s + 1);
    // "don't", f"…" (Python), \' thoát, '' đã đủ cặp ⇒ không tự đóng
    if (laChu(truoc) || truoc === ch || truoc === '\\') return null;
    if (!sauChoPhep(sau)) return null;
    return { tu: s, den: e, chen: ch + ch, chonDau: s + 1, chonCuoi: s + 1 };
  }
  if (ch === '>' && ho === 'jsx' && !chon) {
    const dong = text.slice(dauDong(text, s), s);
    if (/[=-]$/.test(dong)) return null; // => và -> không phải thẻ
    const m = /<([A-Za-z][\w.:-]*)(?:\s+(?:[^<>{}]|\{[^{}]*\})*)?$/.exec(dong);
    if (!m || /\/\s*$/.test(dong) || THE_RONG.has(m[1].toLowerCase())) return null;
    // `a < b` trong biểu thức JS: chữ sau `<` phải dính liền (đã có trong regex) — và không phải toán tử so sánh có khoảng trắng.
    const dongThe = `</${m[1]}>`;
    if (text.slice(e, e + dongThe.length) === dongThe) return null;
    return { tu: s, den: e, chen: `>${dongThe}`, chonDau: s + 1, chonCuoi: s + 1 };
  }
  return null;
}

/** Backspace: xoá cả cặp rỗng `(|)` `"|"`; đầu dòng toàn khoảng trắng ⇒ lùi một bậc thụt lề. */
export function xoaLui(v: Vao): Sua | null {
  const { text, s, e, ho } = v;
  if (s !== e || s === 0) return null;
  const truoc = text[s - 1];
  const sau = text[s];
  if ((MO[truoc] && MO[truoc] === sau) || (nhayCua(ho).includes(truoc) && truoc === sau)) {
    return { tu: s - 1, den: s + 1, chen: '', chonDau: s - 1, chonCuoi: s - 1 };
  }
  const dd = dauDong(text, s);
  const dau = text.slice(dd, s);
  if (dau.length >= 2 && /^ +$/.test(dau)) {
    const dv = donViThutLe(text, ho);
    if (dv === '\t') return null;
    const bo = dau.length % dv.length || dv.length;
    return { tu: s - bo, den: s, chen: '', chonDau: s - bo, chonCuoi: s - bo };
  }
  return null;
}

/** Enter: giữ thụt lề dòng hiện tại; sau `{ [ (` (hay `:` của Python) thụt thêm một bậc; `{|}` ⇒ tách ba dòng. */
export function xuongDong(v: Vao): Sua {
  const { text, s, e, ho } = v;
  const dd = dauDong(text, s);
  const dong = text.slice(dd, s);
  const thut = thutLeCua(dong);
  const dv = donViThutLe(text, ho);
  const gon = dong.replace(/\s+$/, '');
  const cuoi = gon[gon.length - 1];
  const sau = text[e];
  let them = '';
  if (cuoi && MO[cuoi]) them = dv;
  else if (ho === 'python' && cuoi === ':' && !/^\s*#/.test(gon)) them = dv;
  const tachCap = (cuoi && MO[cuoi] && MO[cuoi] === sau)
    || (ho === 'jsx' && /<([A-Za-z][\w.:-]*)(?:\s[^<>]*)?>$/.test(gon) && !/\/>$/.test(gon) && text.slice(e, e + 2) === '</');
  if (tachCap) {
    const them2 = them || dv;
    const chen = `\n${thut}${them2}\n${thut}`;
    const c = s + 1 + thut.length + them2.length;
    return { tu: s, den: e, chen, chonDau: c, chonCuoi: c };
  }
  const chen = `\n${thut}${them}`;
  return { tu: s, den: e, chen, chonDau: s + chen.length, chonCuoi: s + chen.length };
}

/** Khoảng các dòng chạm vùng chọn [s, e): [đầu dòng đầu, cuối dòng cuối). Chọn tới hết dòng (con trỏ ở đầu dòng sau) không tính dòng sau. */
function khoangDong(text: string, s: number, e: number): [number, number] {
  const ls = dauDong(text, s);
  const eThat = e > s && text[e - 1] === '\n' ? e - 1 : e;
  return [ls, cuoiDong(text, eThat)];
}

/** Áp một phép biến đổi lên từng dòng của khoảng, trả phép sửa + vùng chọn dời theo. */
function suaTungDong(v: Vao, bien: (dong: string, i: number) => string): Sua {
  const { text, s, e } = v;
  const [ls, le] = khoangDong(text, s, e);
  const cu = text.slice(ls, le).split('\n');
  const moi = cu.map(bien);
  const chen = moi.join('\n');
  const d0 = moi[0].length - cu[0].length;
  const chonDau = Math.max(ls, s + d0);
  const chonCuoi = s === e ? chonDau : Math.max(chonDau, e + (chen.length - (le - ls)));
  return { tu: ls, den: le, chen, chonDau, chonCuoi };
}

/**
 * Tab / Shift+Tab. Không có vùng chọn: Tab chèn một bậc, Shift+Tab lùi dòng hiện tại. Có vùng chọn (hoặc nhiều dòng):
 * thụt/lùi mọi dòng — không xoá chữ đang chọn như textarea thường.
 */
export function thutLe(v: Vao, lui: boolean): Sua | null {
  const { text, s, e, ho } = v;
  const dv = donViThutLe(text, ho);
  if (!lui && s === e) return { tu: s, den: e, chen: dv, chonDau: s + dv.length, chonCuoi: s + dv.length };
  if (!lui) return suaTungDong(v, (d, i) => (d.trim() || (i === 0 && s === e) ? dv + d : d));
  const boDau = (d: string) => {
    if (d.startsWith('\t')) return d.slice(1);
    const sp = /^ */.exec(d)![0].length;
    return d.slice(Math.min(sp, dv === '\t' ? 4 : dv.length));
  };
  const sua = suaTungDong(v, boDau);
  return sua.chen === text.slice(sua.tu, sua.den) ? null : sua;
}

/** Ký hiệu chú thích một dòng của họ ngôn ngữ (null = không hỗ trợ bật/tắt). */
export function kyHieuChuThich(ho: Ho): string | null {
  if (ho === 'js' || ho === 'jsx' || ho === 'java' || ho === 'c') return '//';
  if (ho === 'python') return '#';
  if (ho === 'sql') return '--';
  return null;
}

/** Ctrl/⌘ + / : bật/tắt chú thích cho các dòng đang chọn (mọi dòng đã chú thích ⇒ bỏ, không thì thêm). */
export function batTatChuThich(v: Vao): Sua | null {
  const kh = kyHieuChuThich(v.ho);
  if (!kh) return null;
  const { text, s, e } = v;
  const [ls, le] = khoangDong(text, s, e);
  const dong = text.slice(ls, le).split('\n');
  const coChu = dong.filter((d) => d.trim());
  if (!coChu.length) return null;
  const daCo = coChu.every((d) => d.trimStart().startsWith(kh));
  if (daCo) {
    return suaTungDong(v, (d) => {
      const t = thutLeCua(d);
      const r = d.slice(t.length);
      if (!r.startsWith(kh)) return d;
      const sau = r.slice(kh.length);
      return t + (sau.startsWith(' ') ? sau.slice(1) : sau);
    });
  }
  const minThut = Math.min(...coChu.map((d) => thutLeCua(d).length));
  return suaTungDong(v, (d) => (d.trim() ? `${d.slice(0, minThut)}${kh} ${d.slice(minThut)}` : d));
}

/** Alt + ↑/↓ : dời các dòng đang chọn lên/xuống một dòng (như VS Code). */
export function doiDong(v: Vao, len: boolean): Sua | null {
  const { text, s, e } = v;
  const [ls, le] = khoangDong(text, s, e);
  if (len) {
    if (ls === 0) return null;
    const pls = dauDong(text, ls - 1);
    const tren = text.slice(pls, ls - 1);
    const khoi = text.slice(ls, le);
    const chen = `${khoi}\n${tren}`;
    const d = -(tren.length + 1);
    return { tu: pls, den: le, chen, chonDau: s + d, chonCuoi: e + d };
  }
  if (le >= text.length) return null;
  const nle = cuoiDong(text, le + 1);
  const duoi = text.slice(le + 1, nle);
  const khoi = text.slice(ls, le);
  const chen = `${duoi}\n${khoi}`;
  const d = duoi.length + 1;
  return { tu: ls, den: nle, chen, chonDau: s + d, chonCuoi: e + d };
}

/** Shift + Alt + ↓ : nhân đôi các dòng đang chọn xuống dưới. */
export function nhanDoiDong(v: Vao): Sua {
  const { text, s, e } = v;
  const [ls, le] = khoangDong(text, s, e);
  const khoi = text.slice(ls, le);
  const d = khoi.length + 1;
  return { tu: le, den: le, chen: `\n${khoi}`, chonDau: s + d, chonCuoi: e + d };
}

/** Áp một phép sửa lên chuỗi (dùng cho test và cho đường lùi khi trình duyệt không có execCommand). */
export function apSua(text: string, sua: Sua): string {
  return text.slice(0, sua.tu) + sua.chen + text.slice(sua.den);
}
