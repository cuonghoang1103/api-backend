/**
 * Dãy liệt kê bị dồn vào một dòng ⇒ mỗi mục một dòng (24/12/2026). Đề chép từ giấy hay thành "Regression testing should be performed: i. Every week
 * ii. After … iii. As often …": rất khó đọc và khó chọn. Sửa ở LỚP HIỆN như chuDe.ts nên mọi câu trong kho đều được lợi mà dữ liệu giữ nguyên.
 *
 * Chỉ tách khi là một dãy TĂNG ĐÚNG THỨ TỰ từ mục đầu (i, ii, iii…), mỗi mục có nội dung thật, và không phải các mục đã nằm riêng dòng sẵn.
 * Không thêm, bớt hay đổi chữ nào: chỉ chèn thẻ <span> bọc và <br>. Chạy SAU bộ lọc XSS.
 */
export interface KieuLietKe { ten: string; /** Số mục tối thiểu để coi là dãy. */ it: number; re: RegExp; so: (nhan: string) => number; /** Trước mục đầu phải là đầu dòng hoặc dấu câu. */ dauCau?: boolean; /** Dãy chữ đứng ngay trước nhãn như thế này thì nhãn không phải mục. */ chan?: RegExp }

const LA_MA = ['', 'i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x', 'xi', 'xii'];
const laMa = (s: string) => LA_MA.indexOf(s.toLowerCase()); const chuCai = (s: string) => s.toLowerCase().charCodeAt(0) - 96;
const RM = 'viii|vii|iii|xii|xi|ii|iv|ix|vi|x|v|i'; /** Chữ liền trước nhãn không được là chữ, số hay các dấu này. Kiểm bằng mã chứ không bằng "(?<!…)": Safari trước 16.4 không đọc được và hỏng cả trang. */
const CHAN = /[\p{L}\p{N}_.,(\[/=<>+*^'"-]/u; const CHAN_SO = /[\p{L}\p{N}_.,(/=<>+*^'"-]/u; const CHO_TRONG = /[_＿][\s\u0001]{0,3}$/;
const K = (ten: string, it: number, re: string, so: (n: string) => number, dauCau = false, chan: RegExp | undefined = CHAN): KieuLietKe => ({ ten, it, re: new RegExp(re, 'gu'), so, dauCau, chan });
/** Thứ tự là độ ưu tiên. Nhóm 1 của mỗi biểu thức là số thứ tự, nhóm 0 là cả nhãn. */
export const KIEU: KieuLietKe[] = [
  K('(i)', 2, `\\((${RM})\\)`, laMa), K('(I)', 2, `\\((${RM.toUpperCase()})\\)`, laMa),
  K('i)', 2, `(${RM})\\)`, laMa), K('I)', 2, `(${RM.toUpperCase()})\\)`, laMa),
  K('i.', 2, `(${RM})\\.(?=[\\s\\u0001])`, laMa), K('I.', 2, `(${RM.toUpperCase()})\\.(?=[\\s\\u0001])`, laMa),
  K('Statement 1', 2, '(?:Statement|Assertion|Step|Bước|Phát biểu|Mệnh đề|Khẳng định|Nhận định)\\s(\\d)\\s?[:.](?=[\\s\\u0001])', Number, false, /$^/),
  K('Statement I', 2, `(?:Statement|Phát biểu|Mệnh đề|Khẳng định|Nhận định)\\s(${RM.toUpperCase()})\\s?[:.](?=[\\s\\u0001])`, laMa, false, /$^/),
  K('(1)', 2, `\\((\\d{1,2})\\)(?=[\\s\\u0001\\p{L}])`, Number), K('1)', 3, `(\\d{1,2})\\)(?=[\\s\\u0001])`, Number, true), K('1.', 3, `(\\d{1,2})\\.(?=[\\s\\u0001])`, Number, true, CHAN_SO),
  K('(a)', 3, `\\(([a-h])\\)`, chuCai), K('a)', 3, `([a-h])\\)(?=[\\s\\u0001])`, chuCai, true), K('a.', 3, `([a-h])\\.(?=[\\s\\u0001])`, chuCai, true),
  // Câu ghép đôi của ISTQB: "… s) Inspection t) Peer review u) Informal review"; và danh sách A) B) C) trong đề bài.
  K('A)', 3, `([A-H])\\)(?=[\\s\\u0001])`, chuCai, true), K('s)', 3, `([s-x])\\)(?=[\\s\\u0001])`, (x) => x.charCodeAt(0) - 114),
  // "＿＿①＿＿" là chỗ trống đánh số trong bài đọc, không phải mục.
  K('①', 3, '([①②③④⑤⑥⑦⑧⑨⑩])(?![\\s\\u0001]{0,3}[_＿])', (s) => '①②③④⑤⑥⑦⑧⑨⑩'.indexOf(s) + 1, false, CHO_TRONG),
];

/** Bản che cùng độ dài: thẻ khối và <br> thành xuống dòng, thẻ trong dòng thành \u0001, mã và công
 *  thức thành \u0002 (vẫn là nội dung), để vị trí tìm được dùng thẳng trên HTML. */
const KHOI = /^<\/?(?:p|div|br|li|ul|ol|h[1-6]|table|tr|td|th|thead|tbody|blockquote|section|hr|figure|details|summary|dl|dt|dd|img)\b/i;
const BO_QUA = /<(pre|code|table|svg)\b[\s\S]*?<\/\1>|<span>\$<\/span>|<[^>]*>|\$\$[\s\S]*?\$\$|\$[^$\n]*\$|\\\([\s\S]*?\\\)|\\\[[\s\S]*?\\\]|&(?:nbsp|#160);|&[a-z#0-9]{2,8};/gi;
/** `giuDong`: nơi hiện chữ giữ nguyên xuống dòng của nguồn (white-space: pre-wrap); nơi khác thì trình duyệt vẽ nó thành dấu cách. */
export function che(html: string, giuDong = false): string {
  return (giuDong ? html : html.replace(/[\n\r\t]/g, ' ')).replace(BO_QUA, (m) => (m[0] === '$' || m[0] === '\\' || /^<(?:code\b|span>\$)/i.test(m) ? '\u0002'.repeat(m.length) : m[0] === '&' ? (/nbsp|160/.test(m) ? ' '.repeat(m.length) : '\u0002'.repeat(m.length)) : (KHOI.test(m) || /^<(?:pre|table|svg)\b/i.test(m) ? '\n' : '\u0001').repeat(m.length)));
}

export interface Day { kieu: string; muc: Array<{ i: number; j: number }>; /** Hết mục cuối. */ het: number }
const NOI = /^[\s\u0001,;&]*(?:and|or|nor|và|hoặc|hay|cũng không|lẫn|to|đến|-|–|&)?[\s\u0001,;]*$/i;
/** Mục chỉ chứa nhãn khác, như phương án "(1) (5) (2) (4)": đó là một THỨ TỰ, không phải danh sách. */
const CHI_NHAN = new RegExp(`^[\\s\\u0001,;→>-]*(?:\\(?(?:${RM}|\\d{1,2}|[a-h])[.)][\\s\\u0001,;→>-]*)+$`, 'i');
/** Câu hỏi kết đứng sau mục cuối: "Which of the above are true?", "Phát biểu nào đúng?" */
const KET = /[.;:?!)\u0001\s]\s*(?=(?:Which|What|How many|Choose|Select|Pick|Identify|The correct|The statement|The above|Phát biểu nào|Những phát biểu|Mệnh đề nào|Khẳng định nào|Câu nào|Điều nào|Đáp án nào|Phương án nào|Chọn|Hãy chọn|Có bao nhiêu|Số phát biểu)(?![\p{L}]))/gu;

/** Tìm dãy liệt kê trong bản che. Trả null khi không có dãy nào chắc chắn, hoặc các mục đã nằm riêng dòng. */
export function timDay(m: string, long = false): Day | null {
  const dauDong = (i: number) => /(?:^|\n)[ \t\u0001]*$/.test(m.slice(Math.max(0, i - 400), i));
  for (const k of KIEU) {
    const ds = [...m.matchAll(k.re)].map((x) => ({ i: x.index!, j: x.index! + x[0].length, n: k.so(x[1]) })).filter((x) => x.n > 0 && !k.chan?.test(k.chan === CHO_TRONG ? m.slice(Math.max(0, x.i - 5), x.i) : m.slice(Math.max(0, x.i - 1), x.i)));
    if (ds.length < k.it) continue;
    for (let a = 0; a < ds.length; a++) {
      if (ds[a].n !== 1) continue;
      if (k.dauCau && !long && !/(?:^|[\n.:;?!,)[\u0001])\s*$/.test(m.slice(Math.max(0, ds[a].i - 12), ds[a].i))) continue;
      const day = [ds[a]];
      for (let b = a + 1; b < ds.length; b++) {
        if (ds[b].n !== day.length + 1) continue; const giua = m.slice(day[day.length - 1].j, ds[b].i);
        // "(1) và (2)", "(i), because …" là nhắc lại, không phải mục; đã sang dòng mới mà số đứng giữa câu thì cũng là nhắc lại ("What does code (5) mean?").
        if (NOI.test(giua) || CHI_NHAN.test(giua) || /^\s?,/.test(giua) || (giua.includes('\n') && !dauDong(ds[b].i))) break; day.push(ds[b]);
      }
      if (day.length < k.it) continue;
      // "Chart (i): … Chart (ii): …", "Biểu đồ (i) có …": tên đứng trước là một phần của nhãn. Tên giữa câu ("histogram (1) and …") thì đó là nhắc lại, không tách.
      const truoc = day.map((x) => m.slice(Math.max(0, x.i - 40), x.i)); const cuoiTu = truoc.map((x) => /(\p{L}+)[\s\u0001]?$/u.exec(x)?.[1].toLowerCase());
      if (cuoiTu[0] && cuoiTu.every((x) => x === cuoiTu[0])) {
        const ten = truoc.map((x) => /(?:^|[.;:?!\n\u0001\u0002])\s*(\p{Lu}\p{L}*(?: \p{L}+){0,2}[\s\u0001]?)$/u.exec(x)?.[1]); if (!ten[0] || ten.some((x) => x?.trim() !== ten[0]!.trim())) continue;
        day.forEach((x, n) => { x.i -= ten[n]!.length; if (m[x.j] === ':') x.j += 1; });
      }
      let het = m.length; const cuoi = day[day.length - 1];
      const xuong = m.indexOf('\n', cuoi.j + (/^[\s\u0001]*/.exec(m.slice(cuoi.j))?.[0].length ?? 0)); if (xuong >= 0) het = xuong;
      for (const q of m.slice(cuoi.j, het).matchAll(KET)) { const v = cuoi.j + q.index! + 1; if (/[\p{L}\p{N}\u0001\u0002]/u.test(m.slice(cuoi.j, v))) { het = v; break; } }
      if (!/[\p{L}\p{N}\u0001\u0002]/u.test(m.slice(cuoi.j, het))) continue; // mục cuối rỗng
      if (day.every((x) => dauDong(x.i))) break; // đề đã xuống dòng sẵn
      return { kieu: k.ten, muc: day, het };
    }
  }
  return null;
}

/** Thẻ trong một đoạn có đóng mở cân nhau không; lệch thì không bọc được, chỉ chèn xuống dòng. */
function can(s: string): boolean {
  const ngan: string[] = [];
  for (const [, dong, ten, tu] of s.matchAll(/<(\/)?([a-z][a-z0-9]*)\b[^>]*?(\/)?>/gi)) { const t = ten.toLowerCase(); if (tu || /^(?:br|img|hr|input|wbr)$/.test(t)) continue; if (!dong) ngan.push(t); else if (ngan.pop() !== t) return false; }
  return !ngan.length;
}
const goBr = (s: string) => s.replace(/^(?:\s|&nbsp;|<br\s?\/?>)+/i, '').replace(/(?:\s|&nbsp;){1,20}$/, '').replace(/(?:<br\s?\/?>){1,4}$/i, '');

/** Hội thoại "A: … B: …" của đề tiếng Nhật dồn một dòng: mỗi lượt nói một dòng. Chỉ khi có chữ Nhật: "machine A: 0.01, B: 0.05" không phải hội thoại. */
function hoiThoai(html: string, m: string): string {
  if (!/[\u3040-\u30ff]/.test(m)) return html;
  const ds = [...m.matchAll(/([AB])\s?[:：](?=[\s\u0001"「]|[\u3040-\u9fff]|\p{L})/gu)].filter((x) => !/[\p{L}\p{N}]/u.test(m.slice(Math.max(0, x.index! - 1), x.index!))); if (ds.length < 2 || ds[0][1] !== 'A' || ds.some((x, i) => i > 0 && x[1] === ds[i - 1][1])) return html;
  let ra = ''; let vt = 0; for (const x of ds) { const p = x.index!; if (/(?:^|\n)[\s\u0001]*$/.test(m.slice(Math.max(0, p - 60), p))) continue; ra += `${html.slice(vt, p).replace(/\s+$/, '')}<br>`; vt = p; }
  return ra + html.slice(vt);
}

/** `soMuc`: bản dịch chỉ tách khi ra đúng số mục của bản gốc (và ngược lại). */
export function xuongDongLietKe(html: string, soMuc?: number, giuDong = false, long = false): string {
  if (!html || html.length > 30_000) return html;
  const m = che(html, giuDong); const d = timDay(m, long);
  if (!d) return /[AB]\s?[:：]/.test(m) ? hoiThoai(html, m) : html;
  if (soMuc != null && d.muc.length !== soMuc) return html;
  const doan = d.muc.map((x, n) => ({ nhan: html.slice(x.i, x.j), chu: html.slice(x.j, d.muc[n + 1]?.i ?? d.het) }));
  // Câu ghép đôi có hai dãy: dãy thứ hai nằm trong mục cuối của dãy đầu.
  const cuoi = doan[doan.length - 1]; if (cuoi.chu.length > 40) cuoi.chu = xuongDongLietKe(cuoi.chu, undefined, giuDong, true); const dan = html.slice(0, d.muc[0].i); let ket = html.slice(d.het); if (m[d.het] === '\n' && timDay(m.slice(d.het))?.kieu !== d.kieu) ket = xuongDongLietKe(ket, undefined, giuDong); // đoạn sau có thể còn một dãy nữa: "Descriptions: (a) … (b) …"
  if (!doan.every((x) => can(x.chu)) || /<(?:p|div|ul|ol|table|pre)\b/i.test(doan.map((x) => x.chu).join(''))) return `${goBrCuoi(dan)}${goBrCuoi(dan) ? '<br>' : ''}${doan.map((x) => x.nhan + x.chu).join('<br>')}${ket.trim() ? `<br>${ket}` : ''}`;
  return `${goBrCuoi(dan)}<span class="lk-ds">${doan.map((x) => `<span class="lk-muc"><span class="lk-nhan">${x.nhan}</span> <span class="lk-chu">${goBr(x.chu)}</span></span>`).join('')}</span>${ket.replace(/^(?:\s|<br\s?\/?>)+/i, '')}`;
}
const goBrCuoi = (s: string) => { let x = s; for (let i = 0; i < 6; i++) { const y = x.replace(/(?:\s|&nbsp;)$/, '').replace(/<br\s?\/?>$/i, ''); if (y === x) break; x = y; } return x; };
export const soMucLietKe = (html: string, giuDong = false) => timDay(che(html, giuDong))?.muc.length ?? 0;

/** Phương án "i & ii are true, iii, iv & v are false": bọc từng vế để đủ chỗ thì nằm một dòng với khoảng cách rõ, chật thì xuống dòng đúng giữa hai vế. Chữ giữ nguyên. */
const HAI_VE = /((?:^|[\s,;])(?:are|is|be)?\s?(?:true|correct|right|false|incorrect|wrong|đúng|sai))(\s?[,;]|(?=\s(?:and|but|còn|và)\s))\s+(?=(?:(?:and|but|còn|và)\s)?\(?(?:viii|vii|iii|iv|ii|ix|vi|x|v|i|[1-9]|[a-e])\)?(?:[\s,&.]|\s?(?:và|and)\s)[^<]{0,40}(?:true|correct|right|false|incorrect|wrong|đúng|sai)(?![\p{L}]))/giu;
export function tachHaiVe(html: string): string {
  if (html.length > 400 || !/[,;]|\s(?:and|và)\s/.test(html)) return html;
  const cat = html.replace(HAI_VE, '$1$2\u0003'); if (!cat.includes('\u0003')) return html;
  const ve = cat.split('\u0003'); return ve.every(can) ? ve.map((x) => `<span class="lk-ve">${x}</span>`).join(' ') : html;
}

/** Hai bản đi cặp phải ra cùng số mục, lệch thì không tách bản nào (-1): người học dò từng mục giữa hai thứ tiếng. */
export function capSoMuc(en: string, vi: string | null): number | undefined { if (!vi) return undefined; const a = soMucLietKe(en); return a === soMucLietKe(vi) ? undefined : -1; }

/** Câu trả lời Markdown của CuongMini: dãy liệt kê dồn trong một đoạn thì mỗi mục một dòng. Không đụng khối mã, bảng, danh sách sẵn có. */
export function lietKeMarkdown(md: string): string {
  let trongMa = false;
  return md.split('\n').map((d) => {
    if (/^\s*(?:```|~~~)/.test(d)) { trongMa = !trongMa; return d; }
    if (trongMa || d.length < 24 || /^\s*(?:[-*+|>#]|\d+[.)]\s)/.test(d)) return d;
    const m = d.replace(/`[^`]*`|\$[^$]*\$|\*\*/g, (x) => (x === '**' ? '\u0001\u0001' : '\u0002'.repeat(x.length))); const r = timDay(m); if (!r) return d;
    const lui = (i: number) => (d.slice(0, i).endsWith('**') && (d.slice(0, i).split('**').length - 1) % 2 === 1 ? i - 2 : i); const cat = [...r.muc.map((x) => lui(x.i)), ...(r.het < d.length ? [r.het] : [])]; let ra = d.slice(0, cat[0]).trimEnd();
    cat.forEach((c, n) => { ra += `${ra ? '  \n' : ''}${d.slice(c, cat[n + 1] ?? d.length).trim()}`; }); return ra;
  }).join('\n');
}

/** Như trên cho chữ thuần hiện bằng white-space: pre-wrap (quiz trong bài học): chèn dấu xuống dòng, không thêm thẻ. */
export function lietKeChu(chu: string): string {
  if (!chu || chu.length < 24 || chu.length > 8000) return chu;
  const m = chu.replace(/```[\s\S]*?```|``[^\n]+?``|`[^`\n]+`/g, (x) => '\u0002'.repeat(x.length)); const r = timDay(m); if (!r) return chu;
  const cat = [...r.muc.map((x) => x.i), ...(r.het < chu.length && chu[r.het] !== '\n' ? [r.het] : [])]; let ra = chu.slice(0, cat[0]).trimEnd();
  cat.forEach((c, n) => { const d = chu.slice(c, cat[n + 1] ?? chu.length).trimStart(); ra += `${ra ? '\n' : ''}${n === cat.length - 1 ? d : d.trimEnd()}`; }); return ra;
}
