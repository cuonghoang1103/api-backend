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

export interface KhoiThe { ten: string; thuoc: string; trong: string; dau: number; cuoi: number }
/** Lần lượt các khối `<ten …>trong</ten>` (không lồng), như `/<(ten)\b[^>]*>([\s\S]*?)<\/\1>/gi`. Khối không có thẻ đóng thì bỏ qua. */
export function* khoiThe(html: string, ten: readonly string[]): Generator<KhoiThe> {
  const mo = new RegExp(`<(${ten.join('|')})(?![\\w-])([^<>]*)>`, 'gi');
  const hetDong = new Set<string>(); // thẻ không còn thẻ đóng nào phía sau: khỏi tìm lại
  let m: RegExpExecArray | null;
  while ((m = mo.exec(html))) {
    const t = m[1].toLowerCase();
    if (hetDong.has(t)) continue;
    const dong = new RegExp(`</${t}\\s{0,20}>`, 'gi'); dong.lastIndex = mo.lastIndex;
    const d = dong.exec(html);
    if (!d) { hetDong.add(t); continue; }
    yield { ten: t, thuoc: m[2], trong: html.slice(mo.lastIndex, d.index), dau: m.index, cuoi: dong.lastIndex };
    mo.lastIndex = dong.lastIndex;
  }
}

/** Bỏ cả khối `<ten …>…</ten>` (script, style…). Khối không có thẻ đóng thì để nguyên. */
export function boKhoiThe(html: string, ten: readonly string[], thay = ''): string {
  let ra = ''; let tu = 0;
  for (const k of khoiThe(html, ten)) { ra += html.slice(tu, k.dau) + thay; tu = k.cuoi; }
  return ra + html.slice(tu);
}

/** Mã tham chiếu người dùng gõ (`UC-3`, `SH-12`, số): cắt khoảng trắng hai đầu; dài quá mọi mã thật thì coi như rỗng. */
export const maNgan = (v: unknown, tran = 80): string => { const s = String(v ?? '').trim(); return s.length > tran ? '' : s; };
/** `/(\d+)\s*$/` trên phần đuôi: số ở cuối một mã tham chiếu. */
export const soCuoi = (v: unknown): RegExpExecArray | null => /(\d+)\s*$/.exec(String(v ?? '').slice(-60));

/** Dòng tiêu đề Markdown `# …`: chữ của tiêu đề, đã bỏ khoảng trắng và dấu `#` ở cuối. `dong` là MỘT dòng, đã bỏ khoảng trắng hai đầu. */
export function chuTieuDe(dong: string, cap = 6): string | null {
  const m = /^#{1,6}(?=\s)/.exec(dong);
  if (!m || m[0].length > cap) return null;
  const t = dong.slice(m[0].length).trim();
  return t ? boCuoi(t, '#').trimEnd() || '#' : null;
}

/** Tách theo dấu ngăn, bỏ khoảng trắng quanh dấu — thay cho phép tách bằng regex có khoảng trắng tuỳ ý hai bên. Khoảng trắng ở hai đầu cả chuỗi giữ nguyên. */
export function tachGon(s: string, ngan: RegExp | string): string[] {
  const p = s.split(ngan);
  return p.map((x, i) => { const y = i ? x.trimStart() : x; return i < p.length - 1 ? y.trimEnd() : y; });
}
