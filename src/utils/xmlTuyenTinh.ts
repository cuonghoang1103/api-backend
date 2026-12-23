/**
 * Đọc XML trong tệp Office (Excel, Word, PowerPoint) theo từng khối, thời gian tỷ lệ thuận với độ dài. Kiểu cũ `/<row\\b[^>]*>([\\s\\S]*?)<\\/row>/g`
 * quét lại từ mỗi thẻ mở, nên một tệp vài KB giải nén ra toàn thẻ mở là máy chủ đứng hàng chục giây (REGEXTREO2312).
 */
export interface KhoiXml { ten: string; thuoc: string; trong: string | null; dau: number; cuoi: number }

/**
 * Các khối `<ten …>…</ten>`, `<ten …/>` theo thứ tự, không lồng. `ten` gồm cả tiền tố (`a:t`); `tienTo: true` ⇒ nhận mọi tiền tố.
 * `trong` = null với thẻ tự đóng. Thẻ mở không có thẻ đóng thì bỏ qua.
 */
export function* khoiXml(xml: string, ten: string | readonly string[], tienTo = false): Generator<KhoiXml> {
  const { mo, dong } = boDo(typeof ten === 'string' ? ten : ten.join('|'), tienTo);
  const het = new Set<string>(); let vt = 0; // vị trí giữ ở đây chứ không ở regex, vì regex dùng chung giữa các lượt gọi
  for (;;) {
    mo.lastIndex = vt; const m = mo.exec(xml);
    if (!m) return;
    vt = mo.lastIndex; const t = m[1]; const thuoc = m[2];
    if (thuoc.endsWith('/')) { yield { ten: t, thuoc: thuoc.slice(0, -1), trong: null, dau: m.index, cuoi: vt }; continue; }
    if (het.has(t)) continue;
    const r = dong.get(t)!; r.lastIndex = vt; const d = r.exec(xml);
    if (!d) { het.add(t); continue; }
    const cuoi = r.lastIndex; const trong = xml.slice(vt, d.index); vt = cuoi;
    yield { ten: t, thuoc, trong, dau: m.index, cuoi };
  }
}

/** Regex của một bộ tên thẻ, dựng một lần: hàm trên được gọi cho từng ô của bảng tính. */
const KHO = new Map<string, { mo: RegExp; dong: Map<string, RegExp> }>();
function boDo(ten: string, tienTo: boolean) {
  const k = `${tienTo ? '*' : ''}${ten}`; let b = KHO.get(k);
  if (!b) {
    const tt = tienTo ? '(?:\\w{1,40}:)?' : '';
    b = { mo: new RegExp(`<${tt}(${ten})(?=[\\s/>])([^<>]*)>`, 'g'), dong: new Map(ten.split('|').map((t) => [t, new RegExp(`</${tt}${t}\\s{0,20}>`, 'g')])) };
    KHO.set(k, b);
  }
  return b;
}

/** Phần trong của khối `<ten …>` đầu tiên có thẻ đóng. */
export function trongThe(xml: string, ten: string): string | undefined {
  for (const k of khoiXml(xml, ten)) if (k.trong != null) return k.trong;
  return undefined;
}

/** Giá trị một thuộc tính trong phần `thuoc` của thẻ. */
export function thuocTinh(thuoc: string, ten: string): string | undefined {
  for (let i = thuoc.indexOf(`${ten}="`); i >= 0; i = thuoc.indexOf(`${ten}="`, i + 1)) {
    if (i && !/\s/.test(thuoc[i - 1])) continue; // đuôi của một tên dài hơn ("Id" trong "r:Id")
    const a = i + ten.length + 2; const b = thuoc.indexOf('"', a);
    return b < 0 ? undefined : thuoc.slice(a, b);
  }
  return undefined;
}
