/**
 * Tô màu lệnh, log, mã trong THÂN BÀI HỌC ở máy chủ (mục 4b, 22/12/2026) — `GET /courses/:id/lessons/:id?mau=1`.
 *
 * ⛔ Không bao giờ ghi kết quả vào CSDL: đây là lớp trình bày. Bất biến (test soi cả kho bài): gỡ các thẻ
 * `<span class="mau-…">`, lớp `mau-xong`/`mau-log` và dòng chú giải ra thì được đúng nội dung gốc từng ký tự.
 * Đụng vào ba chỗ: `<code>` trong câu, `<pre><code class="language-…">`, `<div class="out">` (phiên terminal). Chữ thường,
 * bảng, slide, sơ đồ mermaid, phòng lab, thẻ liên kết giữ nguyên.
 * Mọi bước đi qua bài đều TUYẾN TÍNH theo độ dài: HTML hỏng (nghìn thẻ `<code>` không đóng) không được giữ luồng chính của
 * máy chủ. Bài hoặc khối quá cỡ (`TRAN_BAI`, `TRAN_THE`, `TRAN_KHOI`) thì để nguyên không tô.
 * Kết quả nhớ theo băm nội dung ⇒ bài không đổi thì chỉ tô một lần cho mọi người học.
 */
import { createHash } from 'node:crypto';
import { logger } from '../../../utils/logger.js';
import { byteChuoi, taoLruByte } from '../../../utils/lruByte.js';
import { LOP, loai, toMau, tuDau, type Manh, type Mau } from './toMauLenh.js';
import { dauNhac, toMauDong } from './toMauDong.js';
import { LA_SHELL, tenShiki, toMauKhoi } from './toMauKhoi.js';

/** Đổi luật tô thì tăng số này (khoá của bộ đệm). */
export const PHIEN_BAN_TO_MAU = 1;

const TEN_KY_TU: Record<string, string> = {
  lt: '<', gt: '>', amp: '&', quot: '"', apos: "'", nbsp: ' ', hellip: '…', rarr: '→', larr: '←', mdash: '—', ndash: '–', times: '×', middot: '·', ge: '≥', le: '≤',
};
const THE_TRONG = /<\/?(?:span|strong|b|em|i|u|s|a|br|sup|sub|small|mark|code|div|p|del|ins|kbd)(?:\s[^<>]*)?\/?>/iy;
const THUC_THE = /&(?:#(\d+)|#x([\da-f]+)|([a-z]+\d*));/iy;

interface BocTach { chu: string; goc: string[]; the: { o: number; t: string }[] }

/** Tách ruột HTML thành chữ đã giải mã (kèm chữ nguồn của từng ký tự) và các thẻ nằm giữa. */
function bocTach(ruot: string): BocTach {
  let chu = '';
  const goc: string[] = [];
  const the: BocTach['the'] = [];
  for (let i = 0; i < ruot.length;) {
    const c = ruot[i]!;
    if (c === '<') {
      THE_TRONG.lastIndex = i;
      const m = THE_TRONG.exec(ruot);
      if (m) { the.push({ o: goc.length, t: m[0] }); i += m[0].length; continue; }
    } else if (c === '&') {
      THUC_THE.lastIndex = i;
      const m = THUC_THE.exec(ruot);
      if (m) {
        const ma = m[1] ? Number(m[1]) : m[2] ? parseInt(m[2], 16) : 0;
        const k = ma ? (ma < 0x10000 ? String.fromCharCode(ma) : '\uFFFD') : TEN_KY_TU[m[3]!] ?? '\uFFFD';
        chu += k; goc.push(m[0]); i += m[0].length; continue;
      }
    }
    chu += c; goc.push(c); i += 1;
  }
  return { chu, goc, the };
}

/** Ghép màu vào ruột HTML gốc; thẻ có sẵn giữ nguyên chỗ (đóng lớp màu trước thẻ, mở lại sau). */
function ghep(b: BocTach, manh: Manh[]): string | null {
  let ra = '';
  let k = 0;
  let nt = 0;
  for (const { v, t } of manh) {
    const het = k + t.length;
    const mo = v ? `<span class="${LOP[v]}">` : '';
    let dangMo = false;
    while (k < het) {
      while (nt < b.the.length && b.the[nt]!.o === k) { if (dangMo) { ra += '</span>'; dangMo = false; } ra += b.the[nt]!.t; nt += 1; }
      if (mo && !dangMo) { ra += mo; dangMo = true; }
      ra += b.goc[k]!;
      k += 1;
    }
    if (dangMo) ra += '</span>';
  }
  if (k !== b.goc.length) return null;
  while (nt < b.the.length) { ra += b.the[nt]!.t; nt += 1; }
  return ra;
}

const khop = (ds: Manh[], chu: string) => ds.reduce((a, x) => a + x.t.length, 0) === chu.length;

// ─── Dòng chú giải dưới mẫu log ───────────────────────────────────────────
type Ngon = 'vi' | 'en' | null;
const CHU_GIAI: [Exclude<Mau, ''>, string, string][] = [
  ['xa', 'hỏng, bị từ chối', 'failed, refused'],
  ['ok', 'được', 'worked'],
  ['ai', 'người, tiến trình', 'who, which process'],
  ['tu', 'địa chỉ, đường dẫn, dịch vụ', 'address, path, service'],
  ['ca', 'cách làm, tên trường', 'method, field name'],
  ['gv', 'giá trị', 'value'],
  ['le', 'chương trình ghi dòng này', 'program that wrote the line'],
  ['nh', 'giờ, cổng', 'time, port'],
];
function chuGiai(mau: ReadonlySet<Mau>, ngon: Ngon): string {
  const viet = (en: boolean) => CHU_GIAI.filter(([v]) => mau.has(v)).map(([v, vi, e]) => `<span class="${LOP[v]}">${en ? e : vi}</span>`).join(' ');
  const ruot = ngon ? viet(ngon === 'en') : `<span class="ml-vi">${viet(false)}</span><span class="ml-en">${viet(true)}</span>`;
  return `<p class="mau-chu-giai">${ruot}</p>`;
}

// ─── Đi qua cả bài ────────────────────────────────────────────────────────
const CAN_XEM = /<(\/?)(pre|code|div|a|section|span|p|li|h[1-6]|article)\b([^<>]*)>/gi;

/** Tệp nội dung lớn nhất trong kho 1,6 triệu byte mà gồm nhiều bài (23/12/2026), nên bài thật không bao giờ chạm trần này. */
const TRAN_BAI = 2_000_000;
const TRAN_THE = 60_000;
const TRAN_KHOI = 60_000; // cùng trần với khối Shiki

/** Vị trí thẻ đóng khớp với từng thẻ mở `<pre>`, `<code>`, `<div>` (đếm lồng nhau theo từng tên). Thẻ không đóng thì không có mặt. */
function capThe(html: string): Map<number, { ruotHet: number; het: number }> | null {
  const ra = new Map<number, { ruotHet: number; het: number }>();
  const mo: Record<string, number[]> = { pre: [], code: [], div: [] };
  let n = 0;
  for (const m of html.matchAll(/<(\/?)(pre|code|div)\b[^<>]*>/gi)) {
    if (++n > TRAN_THE) return null;
    const ds = mo[m[2]!.toLowerCase()]!;
    if (!m[1]) { ds.push(m.index); continue; }
    const dau = ds.pop();
    if (dau !== undefined) ra.set(dau, { ruotHet: m.index, het: m.index + m[0].length });
  }
  return ra;
}
/** Ruột của từng khối mở bằng `mo` (tới thẻ đóng `dong` gần nhất). Hết thẻ đóng thì dừng hẳn, không dò lại từ mỗi thẻ mở. */
function* ruotCua(html: string, mo: RegExp, dong: string): Generator<{ lop: string; ruot: string }> {
  const re = new RegExp(mo.source, 'g');
  for (let m = re.exec(html); m; m = re.exec(html)) {
    const tu = m.index + m[0].length; const den = html.indexOf(dong, tu);
    if (den < 0) return;
    yield { lop: m[1]!, ruot: html.slice(tu, den) };
    re.lastIndex = den + dong.length;
  }
}
const themLop = (the: string, lop: string) =>
  /\sclass\s*=\s*"/i.test(the) ? the.replace(/(\sclass\s*=\s*")([^"]*)"/i, (_m, a: string, b: string) => `${a}${b ? `${b} ` : ''}${lop}"`) : the.replace(/^<(\w+)/, `<$1 class="${lop}"`);

/** Lệnh mà chính bài này chạy (đầu dòng `$ …`, đầu dòng khối shell) — để biết `find`, `sort`, `node` trong câu là lệnh. */
function lenhCuaBai(html: string): Set<string> {
  const ra = new Set<string>();
  const tim = (chu: string, moiDong: boolean) => {
    for (const d of chu.split('\n')) {
      const n = dauNhac(d);
      if (!n && !moiDong) continue;
      const w = tuDau(d.slice(n?.length ?? 0));
      if (w && /^[a-z]/.test(w)) ra.add(w);
    }
  };
  for (const { ruot } of ruotCua(html, /<div class="(out[^"<>]*)"[^<>]*>/, '</div>')) if (ruot.length <= TRAN_KHOI && ruot.includes('$ ')) tim(bocTach(ruot).chu, false);
  for (const { lop, ruot } of ruotCua(html, /<code class="([^"<>]*language-[^"<>]*)"[^<>]*>/, '</code>')) if (ruot.length <= TRAN_KHOI && LA_SHELL.has(/.*language-(\w+)/.exec(lop)?.[1] ?? '')) tim(bocTach(ruot).chu, true);
  return ra;
}

const nhuong = () => new Promise<void>((r) => { setImmediate(r); });

/** Tô cả thân bài. Hỏng ở đâu thì chỗ đó giữ nguyên bản gốc — không bao giờ ném lỗi ra ngoài. */
export async function toMauHtml(html: string): Promise<string> {
  if (!html || html.length > TRAN_BAI || !/<(?:code|pre)\b|class="out/.test(html)) return html;
  const cap = capThe(html);
  if (!cap) return html;
  const biet = lenhCuaBai(html);
  const ra: string[] = [];
  let cuoi = 0;
  let luc = performance.now();
  // `ngon` của mỗi mục đã gồm phần thừa hưởng từ mục ngoài; `dangMo` đếm theo tên để thẻ đóng lạc loài không phải dò cả chồng.
  const chong: { ten: string; ngon: Ngon }[] = [];
  const dangMo = new Map<string, number>();
  let trongLienKet = 0;
  let mucLucGiai: Set<Mau> | null = null; // màu đã giải nghĩa trong mục hiện tại (từ tiêu đề gần nhất)
  CAN_XEM.lastIndex = 0;
  const re = new RegExp(CAN_XEM.source, 'gi');
  let soThe = 0;
  for (let m = re.exec(html); m; m = re.exec(html)) {
    if (++soThe > TRAN_THE) break; // phần còn lại của bài giữ nguyên
    if (performance.now() - luc > 12) { await nhuong(); luc = performance.now(); } // không giữ luồng chính quá lâu
    const dong = !!m[1];
    const ten = m[2]!.toLowerCase();
    const tt = m[3]!;
    if (/^h[1-6]$/.test(ten) && !dong) { mucLucGiai = null; continue; }
    if (ten === 'a') { trongLienKet = Math.max(0, trongLienKet + (dong ? -1 : 1)); continue; }
    const lop = /\bclass\s*=\s*"([^"]*)"/i.exec(tt)?.[1] ?? '';
    const laOut = ten === 'div' && !dong && /(?:^|\s)out(?:\s|$)/.test(lop);
    if (!laOut && ten !== 'pre' && ten !== 'code') {
      if (dong) {
        for (let xong = !dangMo.get(ten); !xong;) { const x = chong.pop()!; dangMo.set(x.ten, dangMo.get(x.ten)! - 1); xong = x.ten === ten; }
      } else if (!tt.trimEnd().endsWith('/')) {
        chong.push({ ten, ngon: /(?:^|\s)ml-vi(?:\s|$)/.test(lop) ? 'vi' : /(?:^|\s)ml-en(?:\s|$)/.test(lop) ? 'en' : chong[chong.length - 1]?.ngon ?? null });
        dangMo.set(ten, (dangMo.get(ten) ?? 0) + 1);
      }
      continue;
    }
    if (dong) continue;
    const moHet = m.index + m[0].length;
    const d = cap.get(m.index);
    if (!d) continue;
    re.lastIndex = d.het;
    if (trongLienKet) continue;
    const ngon = chong[chong.length - 1]?.ngon ?? null;

    if (ten === 'code') {
      if (d.ruotHet - moHet > TRAN_KHOI) continue;
      const b = bocTach(html.slice(moHet, d.ruotHet));
      if (!b.chu.trim() || b.chu.length > 2000) continue;
      const ds = toMau(b.chu, loai(b.chu, biet), biet);
      if (!ds.some((x) => x.v) || !khop(ds, b.chu)) continue;
      const moi = ghep(b, ds);
      if (moi) { ra.push(html.slice(cuoi, moHet), moi); cuoi = d.ruotHet; }
      continue;
    }

    // Khối: <pre>…</pre> hoặc <div class="out">…</div>
    let ruotTu = moHet;
    let ruotHet = d.ruotHet;
    let theMo = m[0];
    let ngonNgu = '';
    let moCode = '';
    if (ten === 'pre') {
      const c = /^(\s*)(<code\b[^<>]*>)([\s\S]*)<\/code>(\s*)$/i.exec(html.slice(moHet, d.ruotHet));
      ngonNgu = (/language-(?:language-)?([\w+#-]+)/.exec(`${tt} ${c?.[2] ?? ''}`)?.[1] ?? '').toLowerCase();
      if (ngonNgu === 'mermaid' || /\bmermaid\b/.test(lop)) continue;
      if (c) { moCode = c[2]!; ruotTu = moHet + c[1]!.length + c[2]!.length; ruotHet = d.ruotHet - c[4]!.length - '</code>'.length; }
    }
    // Khối quá cỡ vẫn mang lớp `mau-xong` như khối tô hỏng, chỉ là chữ không màu. Nhân 4: chừa chỗ cho thẻ và thực thể nằm lẫn.
    const b = ruotHet - ruotTu > TRAN_KHOI * 4 ? null : bocTach(html.slice(ruotTu, ruotHet));
    let ds: Manh[] | null = null;
    let soLog = 0;
    if (b && b.chu.length <= TRAN_KHOI) {
      const phienShell = b.chu.split('\n').some((x) => dauNhac(x));
      if (ten === 'pre' && tenShiki(ngonNgu) && !(LA_SHELL.has(ngonNgu) && phienShell)) {
        ds = await toMauKhoi(b.chu, ngonNgu, biet).catch((e: Error) => { logger.warn('[toMau] khối tô hỏng', { ngonNgu, loi: e.message }); return null; });
      } else {
        const kq = toMauDong(b.chu, biet);
        ds = kq.manh;
        soLog = kq.soLog;
      }
    }
    const moi = b && ds && khop(ds, b.chu) ? ghep(b, ds) : null;
    ra.push(html.slice(cuoi, m.index));
    if (ten === 'pre') theMo = themLop(theMo, 'mau-xong');
    else theMo = themLop(theMo, 'mau-xong');
    ra.push(theMo, html.slice(moHet, ruotTu), moi ?? html.slice(ruotTu, ruotHet), html.slice(ruotHet, d.het));
    void moCode;
    cuoi = d.het;
    if (soLog && ds) {
      const co = new Set<Mau>(ds.map((x) => x.v).filter(Boolean));
      const giai: Set<Mau> = mucLucGiai ?? new Set<Mau>();
      if (co.size > 1 && [...co].some((v) => !giai.has(v))) {
        ra.push(chuGiai(co, ngon));
        mucLucGiai = new Set<Mau>([...giai, ...co]);
      }
    }
  }
  ra.push(html.slice(cuoi));
  return ra.join('');
}

// ─── Bộ đệm theo băm nội dung ─────────────────────────────────────────────
const dem = taoLruByte<string>({ tranByte: 32 * 1024 * 1024, coCua: byteChuoi });

export async function toMauBai(html: string | null | undefined): Promise<string | null | undefined> {
  if (!html) return html;
  return dem.layHoacTao(`${PHIEN_BAN_TO_MAU}:${createHash('sha1').update(html).digest('base64')}`, () =>
    toMauHtml(html).catch((e: Error) => { logger.warn('[toMau] không tô được bài, trả bản gốc', { loi: e.message }); return html; }));
}
