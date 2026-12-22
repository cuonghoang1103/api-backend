/**
 * Tô màu lệnh, log, mã trong THÂN BÀI HỌC ở máy chủ (mục 4b, 22/12/2026) — `GET /courses/:id/lessons/:id?mau=1`.
 *
 * ⛔ Không bao giờ ghi kết quả vào CSDL: đây là lớp trình bày. Bất biến (test soi cả kho bài): gỡ các thẻ
 * `<span class="mau-…">`, lớp `mau-xong`/`vo-…` và dòng chú giải ra thì được đúng nội dung gốc từng ký tự.
 * Đụng vào ba chỗ: `<code>` trong câu, `<pre><code class="language-…">`, `<div class="out">` (phiên terminal). Chữ thường,
 * bảng, slide, sơ đồ mermaid, phòng lab, thẻ liên kết giữ nguyên.
 * Kết quả nhớ theo băm nội dung ⇒ bài không đổi thì chỉ tô một lần cho mọi người học.
 */
import { createHash } from 'node:crypto';
import { logger } from '../../../utils/logger.js';
import { LOP, loai, toMau, tuDau, type Manh, type Mau } from './toMauLenh.js';
import { dauNhac, toMauDong } from './toMauDong.js';
import { LA_SHELL, napNgon, tenShiki, toMauKhoi, toMauKhoiNgay } from './toMauKhoi.js';
import { choNgat, nhacVo, VO, type TenVo } from './voLenh.js';

/** Đổi luật tô thì tăng số này (khoá của bộ đệm). */
export const PHIEN_BAN_TO_MAU = 2;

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
function ghep(b: BocTach, manh: Manh[], khoi: readonly { tu: number; den: number }[] = [], ngat: readonly number[] = []): string | null {
  // Khung của một lệnh chỉ bọc được khi trong khoảng đó không có thẻ nào của bài (thẻ vắt chéo thì hỏng cây HTML).
  const moO = new Set<number>(); const dongO = new Set<number>();
  for (const x of khoi) if (!b.the.some((t) => t.o >= x.tu && t.o <= x.den)) { moO.add(x.tu); dongO.add(x.den); }
  const ngatO = new Set(ngat);
  let ra = '';
  let k = 0;
  let nt = 0;
  for (const { v, t, nhac } of manh) {
    const het = k + t.length;
    const mo = v ? `<span class="${LOP[v]}${nhac ? ' mau-nhac' : ''}">` : '';
    let dangMo = false;
    while (k < het) {
      while (nt < b.the.length && b.the[nt]!.o === k) { if (dangMo) { ra += '</span>'; dangMo = false; } ra += b.the[nt]!.t; nt += 1; }
      if (dongO.has(k) || moO.has(k) || ngatO.has(k)) {
        if (dangMo) { ra += '</span>'; dangMo = false; }
        if (dongO.has(k)) ra += '</span>';
        if (moO.has(k)) ra += '<span class="mau-dl">';
        if (ngatO.has(k)) ra += '<span class="mau-xuong"></span>';
      }
      if (mo && !dangMo) { ra += mo; dangMo = true; }
      ra += b.goc[k]!;
      k += 1;
    }
    if (dangMo) ra += '</span>';
  }
  if (dongO.has(k)) ra += '</span>';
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

/** Vị trí ngay sau thẻ đóng khớp với thẻ mở đang ở `tu` (đếm lồng nhau), -1 nếu không đóng. */
function timDong(html: string, ten: string, tu: number): { ruotHet: number; het: number } | null {
  const re = new RegExp(`<(/?)${ten}\\b[^<>]*>`, 'gi');
  re.lastIndex = tu;
  let sau = 1;
  for (let m = re.exec(html); m; m = re.exec(html)) {
    sau += m[1] ? -1 : 1;
    if (!sau) return { ruotHet: m.index, het: m.index + m[0].length };
  }
  return null;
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
  for (const m of html.matchAll(/<div class="out[^"]*"[^>]*>([\s\S]*?)<\/div>/g)) if (m[1]!.includes('$ ')) tim(bocTach(m[1]!).chu, false);
  for (const m of html.matchAll(/<code class="[^"]*language-(\w+)[^"]*"[^>]*>([\s\S]*?)<\/code>/g)) if (LA_SHELL.has(m[1]!)) tim(bocTach(m[2]!).chu, true);
  return ra;
}

/** Dòng có chữ đầu tiên của khối đã mang dấu nhắc ⇒ phiên gõ lệnh; dấu nhắc nằm giữa một tệp mã thì chỉ là chuỗi. */
const laPhien = (chu: string) => { const d = chu.split('\n').find((x) => x.trim() && !/^\s*(?:#|\/\/|--)/.test(x)); return !!d && !!nhacVo(d); };

const nhuong = () => new Promise<void>((r) => { setImmediate(r); });

/** Tô cả thân bài. Hỏng ở đâu thì chỗ đó giữ nguyên bản gốc — không bao giờ ném lỗi ra ngoài. */
export async function toMauHtml(html: string): Promise<string> {
  if (!html || !/<(?:code|pre)\b|class="out/.test(html)) return html;
  const biet = lenhCuaBai(html);
  const ra: string[] = [];
  let cuoi = 0;
  let luc = performance.now();
  const chong: { ten: string; ngon: Ngon }[] = [];
  let trongLienKet = 0;
  let mucLucGiai: Set<Mau> | null = null; // màu đã giải nghĩa trong mục hiện tại (từ tiêu đề gần nhất)
  CAN_XEM.lastIndex = 0;
  const re = new RegExp(CAN_XEM.source, 'gi');
  for (let m = re.exec(html); m; m = re.exec(html)) {
    const dong = !!m[1];
    const ten = m[2]!.toLowerCase();
    const tt = m[3]!;
    if (/^h[1-6]$/.test(ten) && !dong) { mucLucGiai = null; continue; }
    if (ten === 'a') { trongLienKet = Math.max(0, trongLienKet + (dong ? -1 : 1)); continue; }
    const lop = /\bclass\s*=\s*"([^"]*)"/i.exec(tt)?.[1] ?? '';
    const laOut = ten === 'div' && !dong && /(?:^|\s)out(?:\s|$)/.test(lop);
    if (!laOut && ten !== 'pre' && ten !== 'code') {
      if (dong) { for (let k = chong.length - 1; k >= 0; k -= 1) if (chong[k]!.ten === ten) { chong.length = k; break; } }
      else if (!/\/\s*$/.test(tt)) chong.push({ ten, ngon: /(?:^|\s)ml-vi(?:\s|$)/.test(lop) ? 'vi' : /(?:^|\s)ml-en(?:\s|$)/.test(lop) ? 'en' : null });
      continue;
    }
    if (dong) continue;
    const moHet = m.index + m[0].length;
    const d = timDong(html, ten, moHet);
    if (!d) continue;
    re.lastIndex = d.het;
    if (trongLienKet) continue;
    const ngon = [...chong].reverse().find((x) => x.ngon)?.ngon ?? null;

    if (ten === 'code') {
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
    if (performance.now() - luc > 12) { await nhuong(); luc = performance.now(); } // không giữ luồng chính quá lâu
    const b = bocTach(html.slice(ruotTu, ruotHet));
    let ds: Manh[] | null = null;
    let soLog = 0;
    // Khối mã có dấu nhắc của một vỏ lệnh (mongosh, psql…) là phiên gõ lệnh chứ không phải một tệp mã.
    const vo = new Set<TenVo>();
    for (const x of b.chu.split('\n')) { const n = nhacVo(x); if (n) vo.add(n.vo); }
    let khoi: { tu: number; den: number }[] = [];
    let ngat: number[] = [];
    let voDau: TenVo | null = null;
    if (ten === 'pre' && tenShiki(ngonNgu) && !(vo.size && (LA_SHELL.has(ngonNgu) || laPhien(b.chu)))) {
      ds = await toMauKhoi(b.chu, ngonNgu, biet).catch((e: Error) => { logger.warn('[toMau] khối tô hỏng', { ngonNgu, loi: e.message }); return null; });
      if (LA_SHELL.has(ngonNgu)) { let o = 0; for (const x of b.chu.split('\n')) { ngat.push(...choNgat(x).map((y) => o + y)); o += x.length + 1; } }
    } else {
      await napNgon([...vo].map((x) => VO[x].ma ?? '').filter(Boolean));
      const kq = toMauDong(b.chu, biet, (c, ma) => toMauKhoiNgay(c, ma, biet));
      ({ khoi, ngat, vo: voDau } = kq);
      ds = kq.manh;
      soLog = kq.soLog;
    }
    const moi = ds && khop(ds, b.chu) ? ghep(b, ds, khoi, ngat) : null;
    ra.push(html.slice(cuoi, m.index));
    theMo = themLop(theMo, `mau-xong${voDau ? ` vo-${voDau}` : ''}`);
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
const TRAN_DEM = 48 * 1024 * 1024; // ký tự; bài dài nhất tô xong khoảng 0,5 MB
const dem = new Map<string, string>();
const dangTo = new Map<string, Promise<string>>();
let coDem = 0;

export async function toMauBai(html: string | null | undefined): Promise<string | null | undefined> {
  if (!html) return html;
  const khoa = `${PHIEN_BAN_TO_MAU}:${createHash('sha1').update(html).digest('base64')}`;
  const cu = dem.get(khoa);
  if (cu !== undefined) { dem.delete(khoa); dem.set(khoa, cu); return cu; }
  const dang = dangTo.get(khoa);
  if (dang) return dang;
  const viec = toMauHtml(html)
    .catch((e: Error) => { logger.warn('[toMau] không tô được bài, trả bản gốc', { loi: e.message }); return html; })
    .then((moi) => {
      dem.set(khoa, moi);
      coDem += moi.length;
      for (const [k, v] of dem) { if (coDem <= TRAN_DEM) break; dem.delete(k); coDem -= v.length; }
      return moi;
    })
    .finally(() => dangTo.delete(khoa));
  dangTo.set(khoa, viec);
  return viec;
}
