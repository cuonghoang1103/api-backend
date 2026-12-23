/**
 * slide-hai-tieng.mjs — phần "học theo slide" cho khoá có HAI bộ ảnh slide (EN và VI), dùng ở python/_slides.mjs (23/12/2026).
 *   export const { img, walk } = lamWalk({ goc: 'PY', tien: 'py', VER: { 'py-00-1': 'v2' } });
 *   images/academy/<goc>/<ver>/<deck>/NNN.webp (EN) · <deck>-vi/NNN.webp (VI)
 * Nguồn: scripts/slides-src/<tien>-NN-M.mjs, lời giảng sinh bằng scripts/giang-hai-tieng.mjs. Dựng lại deck đã đẩy ⇒ đường v2 + VER, đừng ghi đè v1.
 */
const pad = (n) => String(n).padStart(3, '0');
const attr = (s) => String(s).replace(/<[^>]+>/g, '').replace(/&(?!(?:[a-z][a-z0-9]*|#x?[0-9a-f]+);)/gi, '&amp;').replace(/"/g, '&quot;');
export function lamWalk({ goc, tien, VER = {} }) {
  const img = (deck, n, vi) => `https://media.cuongthai.com/images/academy/${goc}/${VER[deck] || 'v1'}/${deck}${vi ? '-vi' : ''}/${pad(n)}.webp`;
  const re = new RegExp(`^${tien}-0?(\\d+)-(\\w+)$`, 'i'), ma = (deck) => deck.replace(re, `${goc} $1.$2`);
  const mot = (deck, vi, n, ten, giang, tong) => `<div class="anh-slide"><img src="${img(deck, n, vi)}" alt="${attr(`${ma(deck)} slide ${n}: ${ten}`)}" loading="lazy" width="1280" height="720" />`
    + `<p class="chu-thich">📑 <strong>${ma(deck)}</strong> · slide ${n}/${tong} — ${ten}</p></div>\n<div class="giang">${giang}</div>`;
  /** rows: [[n, tiêu đề EN, tiêu đề VI, giảng EN, giảng VI]…] phủ đủ 1..tổng. Mỗi thứ tiếng một khối riêng vì ảnh khác nhau. */
  const walk = (deck, tenEn, tenVi, rows) => {
    if (!re.test(deck)) throw new Error(`deck lạ: ${deck}`);
    rows.forEach((r, i) => { if (r[0] !== i + 1 || r.length !== 5) throw new Error(`${deck}: dòng ${i + 1} sai`); });
    const khoi = (vi) => `<div class="ml-${vi ? 'vi' : 'en'}">\n<h2>📑 ${vi ? 'Học theo slide' : 'Slides'} — ${vi ? tenVi : tenEn}</h2>\n${rows.map(([n, a, b, en, v]) => mot(deck, vi, n, vi ? b : a, vi ? v : en, rows.length)).join('\n')}\n<h2>📖 ${vi ? 'Bài đọc chi tiết' : 'Full written lesson'}</h2>\n</div>\n`;
    return khoi(false) + khoi(true);
  };
  return { img, walk };
}
