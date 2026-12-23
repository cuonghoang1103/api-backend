/**
 * _slides.mjs — phần "học theo slide" của khoá forward-deployed-engineer (23/12/2026). Slide có HAI bộ ảnh:
 *   images/academy/FDE/<ver>/<deck>/NNN.webp      tiếng Anh, hiện khi người học chọn EN
 *   images/academy/FDE/<ver>/<deck>-vi/NNN.webp   tiếng Việt, hiện khi chọn VI
 * Nguồn: scripts/slides-src/fde-*.mjs. Dựng lại deck đã đẩy ⇒ đẩy đường v2 và ghi vào VER (đừng ghi đè v1), rồi `npm run slide:ke-khai`.
 */
export const CDN_ROOT = 'https://media.cuongthai.com/images/academy/FDE';
/** { 'fde-00-8': 'v2' } áp cho cả hai thứ tiếng. */
const VER = { 'fde-00-8': 'v2', 'fde-00-9': 'v2' };
const pad = (n) => String(n).padStart(3, '0');
const attr = (s) => String(s).replace(/<[^>]+>/g, '').replace(/&(?!(?:[a-z][a-z0-9]*|#x?[0-9a-f]+);)/gi, '&amp;').replace(/"/g, '&quot;');
export const img = (deck, n, vi) => `${CDN_ROOT}/${VER[deck] || 'v1'}/${deck}${vi ? '-vi' : ''}/${pad(n)}.webp`;
const ma = (deck) => deck.toUpperCase().replace(/^FDE-0?(\d+)-(\w+)$/, 'FDE $1.$2');

const mot = (deck, vi, n, ten, giang, tong) => `<div class="anh-slide"><img src="${img(deck, n, vi)}" alt="${attr(`${ma(deck)} slide ${n}: ${ten}`)}" loading="lazy" width="1280" height="720" />`
  + `<p class="chu-thich">📑 <strong>${ma(deck)}</strong> · slide ${n}/${tong} — ${ten}</p></div>\n<div class="giang">${giang}</div>`;

/** rows: [[n, tiêu đề EN, tiêu đề VI, giảng EN, giảng VI]…] phủ đủ 1..tổng. Mỗi thứ tiếng một khối riêng vì ảnh khác nhau. */
export function walkFde(deck, tenEn, tenVi, rows) {
  if (!/^fde-\d\d-\w+$/.test(deck)) throw new Error(`deck lạ: ${deck}`);
  rows.forEach((r, i) => { if (r[0] !== i + 1 || r.length !== 5) throw new Error(`${deck}: dòng ${i + 1} sai`); });
  const khoi = (vi) => `<div class="ml-${vi ? 'vi' : 'en'}">\n<h2>📑 ${vi ? 'Học theo slide' : 'Slides'} — ${vi ? tenVi : tenEn}</h2>\n${rows.map(([n, a, b, en, v]) => mot(deck, vi, n, vi ? b : a, vi ? v : en, rows.length)).join('\n')}\n<h2>📖 ${vi ? 'Bài đọc chi tiết' : 'Full written lesson'}</h2>\n</div>\n`;
  return khoi(false) + khoi(true);
}
