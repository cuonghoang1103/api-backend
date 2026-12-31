/**
 * _slides.mjs — nhúng ảnh slide của khoá Vận hành hệ thống lớn vào bài học (01/01/2027), cùng cách với content/courses/ai-agents/_slides.mjs.
 * Slide TIẾNG ANH khuôn cam (scripts/slides-src/_aic-cam, sơ đồ kiến trúc ở kien-truc.mjs); deck = đúng deck của video bài giảng.
 *   node scripts/_render-slides.mjs --deck scripts/slides-src/vhl-NN-M.mjs --out <dir>
 *   node --env-file=.env scripts/upload-academy-slides.mjs --dir <dir> --prefix VHL/v1 --decks vhl-NN-M
 * Dựng lại một deck đã đẩy thì đẩy sang VHL/v2 và ghi vào VER, đừng ghi đè v1 (Cloudflare giữ bytes cũ).
 * Bài nào có slide: liệt kê ở giang/index.mjs (sinh bằng công cụ, chỉ thêm SAU KHI ảnh đã lên R2); ../van-hanh-he-thong-lon.mjs đặt khối này ngay đầu bài.
 * Tên deck theo slug bài: vhl-1-2-chon-sli thành vhl-01-2.
 */
export const CDN_ROOT = 'https://media.cuongthai.com/images/academy/VHL';

/** Deck nào đã phải dựng lại thì ghi phiên bản ở đây, vd { 'vhl-01-1': 'v2' }. */
const VER = {};

const pad = (n) => String(n).padStart(3, '0');
const attr = (s) => String(s).replace(/<[^>]+>/g, '').replace(/&(?!(?:[a-z][a-z0-9]*|#x?[0-9a-f]+);)/gi, '&amp;').replace(/"/g, '&quot;');
export const img = (deck, n) => `${CDN_ROOT}/${VER[deck] || 'v1'}/${deck}/${pad(n)}.webp`;
const code = (deck) => deck.toUpperCase().replace(/^VHL-0?(\d+)-(\d+)$/, 'VHL $1.$2');

/** Một slide + giảng EN/VI ngay dưới. */
export function slide(deck, n, title, en, vi, total) {
  if (!/^vhl-\d\d-\d+$/.test(deck)) throw new Error(`deck lạ: ${deck}`);
  if (!Number.isInteger(n) || n < 1 || n > total) throw new Error(`${deck} có ${total} slide, nhận ${n}`);
  return `<div class="anh-slide"><img src="${img(deck, n)}" alt="${attr(`${code(deck)} slide ${n}: ${title}`)}" loading="lazy" width="1280" height="720" />` +
    `<p class="chu-thich">📑 <strong>${code(deck)}</strong> · slide ${n}/${total} — ${title}</p></div>\n` +
    `<div class="ml-en giang">${en}</div>\n<div class="ml-vi giang">${vi}</div>`;
}

/** Cả phần "học theo slide" của một bài. rows phải phủ ĐỦ 1..total, đúng thứ tự, mỗi số một lần. */
export function walkVhl(deck, tenEn, tenVi, rows) {
  const total = rows.length;
  const nums = rows.map((r) => r[0]);
  for (let i = 1; i <= total; i++) if (nums.filter((x) => x === i).length !== 1) throw new Error(`${deck}: slide ${i} phải có đúng một dòng giảng`);
  const head = `<div class="ml-en"><h2>📑 Slides — ${tenEn}</h2><p>Every slide of this lesson, each followed by what it means in plain words. The slides are the deck of the video lesson, with commands and output from the lesson itself. The full written lesson follows after the slides.</p></div>\n` +
    `<div class="ml-vi"><h2>📑 Học theo slide — ${tenVi}</h2><p>Toàn bộ slide của bài, mỗi slide kèm lời giảng dễ hiểu bằng tiếng Việt (slide viết tiếng Anh để bạn quen thuật ngữ đi làm). Đây là bộ slide của video bài giảng, lệnh và kết quả lấy từ chính bài học. Bài đọc chi tiết nằm ngay sau phần slide.</p></div>\n`;
  const tail = `\n<div class="ml-en"><h2>📖 Full written lesson</h2></div>\n<div class="ml-vi"><h2>📖 Bài đọc chi tiết</h2></div>\n`;
  return head + rows.map((r) => slide(deck, ...r, total)).join('\n') + tail;
}

