/**
 * _slides.mjs — nhúng ảnh slide của khoá "MongoDB" vào bài học (29/11/2026; khuôn y hệt postgresql/_slides.mjs).
 *
 * Slide tự soạn (TIẾNG ANH, dáng slide trường FU, logo CuongThai.com) — nguồn scripts/slides-src/mgo-NN-M.mjs (khuôn _mgo-chung.mjs;
 * Gemini soạn qua dây chuyền scratchpad agy-slide-mgo, Claude soát), dựng bằng
 *   node scripts/_render-slides.mjs --deck scripts/slides-src/mgo-NN-M.mjs --out <dir>
 * rồi đẩy lên R2 bằng
 *   node --env-file=.env scripts/upload-academy-slides.mjs --dir <dir> --prefix MGO/v1 --decks mgo-NN-M
 * ⇒ images/academy/MGO/v1/<deck>/<NNN>.webp
 *
 * ⚠️ Prefix mang số phiên bản CÓ CHỦ ĐÍCH: Cloudflare giữ bytes CŨ cho key bị ghi đè (cache immutable 1 năm).
 * Dựng lại một deck đã đẩy ⇒ đẩy sang prefix mới (MGO/v2) và ghi deck đó vào VER — đừng ghi đè v1.
 *
 * Mỗi bài có tệp giảng riêng `giang/mgo-NN-M.mjs`:
 *   import { walkMgo } from '../_slides.mjs';
 *   export default walkMgo('mgo-03-1', 'Documents and collections', 'Document và collection', [[n, 'Slide title', '<p>EN…</p>', '<p>VI…</p>'], …]);
 * rồi bài trong sNN-*.mjs chèn `${G031}` ở ĐẦU content (CHỈ THÊM, không xoá chữ cũ).
 */
export const CDN_ROOT = 'https://media.cuongthai.com/images/academy/MGO';

/** Deck nào đã phải dựng lại thì ghi phiên bản ở đây, vd { 'mgo-05-1': 'v2' }. */
const VER = {};

const pad = (n) => String(n).padStart(3, '0');
const attr = (s) => String(s).replace(/<[^>]+>/g, '').replace(/&(?!(?:[a-z][a-z0-9]*|#x?[0-9a-f]+);)/gi, '&amp;').replace(/"/g, '&quot;');
export const img = (deck, n) => `${CDN_ROOT}/${VER[deck] || 'v1'}/${deck}/${pad(n)}.webp`;
const code = (deck) => deck.replace(/^mgo-0?(\d+)-(\d+)$/, 'MongoDB $1.$2');

/** Một slide + giảng EN/VI ngay dưới. `total` = số slide của deck (walkMgo tự truyền). */
export function slide(deck, n, title, en, vi, total) {
  if (!/^mgo-\d\d-\d+$/.test(deck)) throw new Error(`deck lạ: ${deck}`);
  if (!Number.isInteger(n) || n < 1 || n > total) throw new Error(`${deck} có ${total} slide, nhận ${n}`);
  return `<div class="anh-slide"><img src="${img(deck, n)}" alt="${attr(`${code(deck)} slide ${n}: ${title}`)}" loading="lazy" width="1280" height="720" />` +
    `<p class="chu-thich">📑 <strong>${code(deck)}</strong> · slide ${n}/${total} — ${title}</p></div>\n` +
    `<div class="ml-en giang">${en}</div>\n<div class="ml-vi giang">${vi}</div>`;
}

/**
 * Cả phần "học theo slide" của một bài: tiêu đề + mọi slide + dòng chuyển sang bài đọc chi tiết.
 * rows = [[n, title, en, vi], …] — phải phủ ĐỦ mọi slide của deck, đúng thứ tự (số slide = rows.length).
 */
export function walkMgo(deck, tenEn, tenVi, rows) {
  const total = rows.length;
  const nums = rows.map((r) => r[0]);
  for (let i = 1; i <= total; i++) if (nums.filter((x) => x === i).length !== 1) throw new Error(`${deck}: slide ${i} phải có đúng một dòng giảng`);
  const head = `<div class="ml-en"><h2>📑 Slides — ${tenEn}</h2><p>Every slide of this lesson, each followed by what it means and how to remember it. The full written lesson, with every program and its real output, follows after the slides.</p></div>\n` +
    `<div class="ml-vi"><h2>📑 Học theo slide — ${tenVi}</h2><p>Toàn bộ slide của bài, mỗi slide kèm giải thích ý nghĩa và cách nhớ. Bài đọc chi tiết (mọi chương trình kèm output thật) nằm ngay sau phần slide.</p></div>\n`;
  const tail = `\n<div class="ml-en"><h2>📖 Full written lesson</h2></div>\n<div class="ml-vi"><h2>📖 Bài đọc chi tiết</h2></div>\n`;
  return head + rows.map((r) => slide(deck, ...r, total)).join('\n') + tail;
}
