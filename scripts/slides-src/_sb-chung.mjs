/**
 * _sb-chung.mjs — khuôn slide khoá /courses/spring-boot (deck sb-NN-M, 29/11/2026) = khuôn chuẩn PostgreSQL (`_pg-chung.mjs`).
 * KHÔNG sửa `_pg-chung.mjs` / `_render-slides.mjs` (dùng chung) — tệp này chỉ đặt mặc định môn + THÊM vài thành phần hình.
 * Dây chuyền soạn: Gemini (Antigravity) viết deck theo BRIEF ở scratchpad `agy-slide-sb/`, Claude soát; khoá khác dùng
 * cùng bộ thành phần qua `taoKhuon()` (vd `_nst-chung.mjs` cho NestJS).
 *
 *   import { lamDeck, java, yml, term, runJava, tbl, bang, two, cot, box, steps, cards, icards, hub, layers, flow, kw, vsd, c } from './_sb-chung.mjs';
 *   export const deck = { key: 'sb-03-1', code: 'SB 3.1', title: '…', sub: '…' };
 *   export const slides = lamDeck({ chuong: 'Chapter 3 — Spring core', bai: '3.1' }, [ { cover: true, t: '…', sub: '…' }, … ]);
 *
 * Vùng thân (.nd) ≈ 1112 × 520 px. Chữ thân 24px; mã 17px (sm 15px) ≤ 14 dòng. Ít ý ⇒ { to: true } / { giua: true }.
 * Render: node scripts/_render-slides.mjs --deck scripts/slides-src/sb-NN-M.mjs --out <dir>
 * Kiểm:   node scripts/_kiem-lap-day-slide.mjs --deck scripts/slides-src/sb-NN-M.mjs   (tràn ngang/dọc, trống < 70 %, chân slide)
 */
import fs from 'node:fs';
import { lamDeck as ld, sql, psql, esc } from './_pg-chung.mjs';
export * from './_pg-chung.mjs';

/** Bộ thành phần chung cho một khoá: mặc định dải chân/bìa + tên terminal. */
export function taoKhuon({ khoa, duong, bieuTuong, khau = 'from zero to production', termTitle = 'terminal' }) {
  return {
    lamDeck: (meta, items) => ld({ khoa, duong, bieuTuong, khau, ...meta }, items),
    term: (text, o = {}) => psql(text, { ...o, title: o.title ?? termTitle }),
  };
}

const K = taoKhuon({ khoa: 'Spring Boot', duong: 'courses/spring-boot', bieuTuong: '🍃', termTitle: 'terminal · Java 21 · Spring Boot 4' });
export const lamDeck = K.lamDeck;
/** Terminal (dòng `$ ` xanh, ERROR đỏ, WARN vàng). */
export const term = K.term;
export const java = (src, o = {}) => sql(src, { lang: 'java', ...o });
export const yml = (src, o = {}) => sql(src, { lang: 'yaml', ...o });
export const xml = (src, o = {}) => sql(src, { lang: 'xml', ...o });
export const json = (src, o = {}) => sql(src, { lang: 'json', ...o });
export const js = (src, o = {}) => sql(src, { lang: 'javascript', ...o });
export const ts = (src, o = {}) => sql(src, { lang: 'typescript', ...o });
/** Mã + output thật ngay dưới. */
export const runJava = (src, out, o = {}) => `${java(src, { sm: o.sm ?? true, hl: o.hl })}${term(out, { sm: o.sm ?? true, hl: o.hlOut, title: o.title })}`;

/** Bảng chữ to (cột "tiêu chí" đầu tô màu khi crit=true). */
export const bang = (cols, rows, { hl = [], co = 21, cap = '', crit = false } = {}) =>
  `<div>${cap ? `<div class="tcap" style="font-size:19px">${cap}</div>` : ''}<table class="t" style="font-size:${co}px"><tr>${cols.map((x) => `<th>${x}</th>`).join('')}</tr>` +
  rows.map((r, i) => `<tr>${r.map((v, j) => `<td style="${hl.includes(i) ? 'background:#fff3c4;font-weight:700;' : ''}${crit && j === 0 ? 'background:#eef4fa;color:#245077;font-weight:700;' : ''}">${v}</td>`).join('')}</tr>`).join('') + `</table></div>`;

/** Một cột dọc để đặt trong two(): two(cot(a, b), c). */
export const cot = (...x) => `<div style="display:flex;flex-direction:column;gap:12px;min-width:0">${x.join('')}</div>`;

/**
 * Thẻ CÓ ICON. items: [[icon, 'Title', 'text'], …]; icon = SVG nội tuyến (nét mảnh, 1 màu nhấn) hoặc emoji.
 * Dùng iconSvg(path) để bọc nhanh một <path d>/nhóm hình 24×24.
 */
export const iconSvg = (inner, mau = '#336791', s = 44) =>
  `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="${mau}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;
export const icards = (items, cot = 3, { fs = 19 } = {}) =>
  `<div style="display:grid;grid-template-columns:repeat(${cot},1fr);gap:14px">${items.map(([ic, h, p]) =>
    `<div class="card" style="display:flex;gap:12px;align-items:flex-start"><div style="flex:0 0 auto;font-size:38px;line-height:1">${ic}</div>` +
    `<div><div class="h">${h}</div><p style="font-size:${fs}px">${p}</p></div></div>`).join('')}</div>`;

/**
 * Sơ đồ TRUNG TÂM – NHÁNH (kiểu slide trường "Why NoSQL?"). center: 'Spring Boot' (hoặc ['Spring', 'Boot'] hai dòng);
 * nhanh: [{ t: 'Auto-config', s: 'beans wired for you', mau?: '#2f7d4f' }, …] (3–8 nhánh, xếp trên elip).
 */
export function hub(center, nhanh, { w = 1110, h = 470, bw = 270, bh = 78, fs = 20 } = {}) {
  const cx = w / 2, cy = h / 2, rx = (w - bw) / 2 - 6, ry = (h - bh) / 2 - 6, n = nhanh.length;
  const lines = Array.isArray(center) ? center : [center];
  let s = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="Arial">`;
  const pos = nhanh.map((_, i) => { const a = -Math.PI / 2 + (2 * Math.PI * i) / n; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
  pos.forEach(([x, y], i) => { s += `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="${nhanh[i].mau || '#336791'}" stroke-width="2.5" stroke-dasharray="6 5" opacity=".7"/>`; });
  s += `<circle cx="${cx}" cy="${cy}" r="92" fill="#fff7ef" stroke="#e08a1e" stroke-width="4"/>`;
  lines.forEach((l, i) => { s += `<text x="${cx}" y="${cy + 9 + (i - (lines.length - 1) / 2) * 30}" text-anchor="middle" font-size="26" font-weight="800" fill="#b85a2b">${l}</text>`; });
  nhanh.forEach((it, i) => {
    const [x, y] = pos[i], m = it.mau || '#336791';
    s += `<rect x="${x - bw / 2}" y="${y - bh / 2}" width="${bw}" height="${bh}" rx="12" fill="#fff" stroke="${m}" stroke-width="2.5"/>`;
    s += `<rect x="${x - bw / 2}" y="${y - bh / 2}" width="${bw}" height="${bh}" rx="12" fill="${m}" opacity=".08"/>`;
    s += `<text x="${x}" y="${y + (it.s ? -5 : 7)}" text-anchor="middle" font-size="${fs}" font-weight="800" fill="${m}">${it.t}</text>`;
    if (it.s) s += `<text x="${x}" y="${y + 22}" text-anchor="middle" font-size="${fs - 4}" fill="#555">${it.s}</text>`;
  });
  return s + '</svg>';
}

/**
 * Sơ đồ TẦNG (kiến trúc xếp chồng, trên xuống). items: [{ t: 'Controller', s: 'HTTP in / JSON out', mau?: '#336791', ben?: 'note bên phải' }]
 * Mũi tên giữa các tầng; nhãn mũi tên tuỳ chọn qua opts.mui = ['calls', 'calls', …].
 */
export function layers(items, { w = 1110, bh = 70, gap = 30, fs = 22, mui = [] } = {}) {
  const n = items.length, h = n * bh + (n - 1) * gap + 4, lw = 620;
  let s = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="Arial">` +
    `<defs><marker id="sbL" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>`;
  items.forEach((it, i) => {
    const y = 2 + i * (bh + gap), m = it.mau || '#336791';
    s += `<rect x="2" y="${y}" width="${lw}" height="${bh}" rx="10" fill="${m}" fill-opacity=".1" stroke="${m}" stroke-width="2.5"/>`;
    s += `<text x="24" y="${y + bh / 2 + 8}" font-size="${fs}" font-weight="800" fill="${m}">${it.t}</text>`;
    if (it.s) s += `<text x="${lw - 18}" y="${y + bh / 2 + 7}" text-anchor="end" font-size="${fs - 4}" fill="#555">${it.s}</text>`;
    if (it.ben) s += `<text x="${lw + 30}" y="${y + bh / 2 + 7}" font-size="${fs - 3}" fill="#404040">${it.ben}</text>`;
    if (i < n - 1) {
      s += `<line x1="${lw / 2}" y1="${y + bh + 2}" x2="${lw / 2}" y2="${y + bh + gap - 3}" stroke="#b85a2b" stroke-width="3" marker-end="url(#sbL)"/>`;
      if (mui[i]) s += `<text x="${lw / 2 + 14}" y="${y + bh + gap / 2 + 6}" font-size="16" fill="#b85a2b" font-weight="700">${esc(mui[i])}</text>`;
    }
  });
  return s + '</svg>';
}

const ANH_AI = new URL('./_ai-anh/', import.meta.url).pathname;
/**
 * Ảnh minh hoạ AI (Gemini image-generator vẽ, KHÔNG chữ trong ảnh) — chỉ khi sơ đồ SVG không đủ diễn tả.
 * ten = '<deck>-<tên>' ⇒ scripts/slides-src/_ai-anh/<ten>.webp (dây chuyền đổi PNG của Gemini sang WebP). Nhúng base64 nên render không cần mạng.
 * opts: { w: bề rộng px (mặc định 520), h: chiều cao tối đa px, cap: chú thích nhỏ dưới ảnh }
 */
export function anhAi(ten, { w = 520, h = 440, cap = '' } = {}) {
  const p = `${ANH_AI}${ten}.webp`;
  if (!fs.existsSync(p)) throw new Error(`thiếu ảnh AI ${p}`);
  const src = `data:image/webp;base64,${fs.readFileSync(p).toString('base64')}`;
  return `<div style="display:flex;flex-direction:column;align-items:center;gap:4px"><img src="${src}" style="width:${w}px;max-height:${h}px;object-fit:contain;border-radius:12px">` +
    `${cap ? `<div class="cap">${esc(cap)}</div>` : ''}</div>`;
}
