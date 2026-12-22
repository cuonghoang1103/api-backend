/**
 * _slides.mjs — slide của khoá "Networking for Developers" (31/10/2026). Khuôn chuẩn = khuôn PostgreSQL
 * (scripts/slides-src/_pg-chung.mjs qua _nfd-chung.mjs: slide TIẾNG ANH, dáng slide trường FU, logo CuongThai.com).
 * Deck từng bài `scripts/slides-src/nfd-NN-X.mjs` — NN = chương có đệm, X = SỐ HIỂN THỊ của bài (nfd-01-2 = bài 1.2) hoặc
 * chữ cho bài "Bắt đầu tại đây" (nfd-00-a, nfd-00-b) và lab chương (nfd-lab-1).
 *
 *   node scripts/_render-slides.mjs --deck scripts/slides-src/nfd-01-2.mjs --out <dir>
 *   node --env-file=.env scripts/upload-academy-slides.mjs --dir <dir> --prefix NFD/v1 --decks nfd-01-2
 *   ⇒ https://media.cuongthai.com/images/academy/NFD/v1/<deck>/<NNN>.webp
 *
 * ⚠️ Prefix mang phiên bản CÓ CHỦ ĐÍCH (Cloudflare giữ cả 404 lẫn bytes cũ 1 năm): dựng lại deck đã đẩy ⇒ đẩy sang NFD/v2
 * và ghi deck vào VER. KHÔNG GET ảnh qua media.cuongthai.com trước khi đẩy.
 *
 * Mỗi bài có tệp giảng `giang/<deck>.mjs`:  export default walk('nfd-01-2', 'English title', 'Tên tiếng Việt', [[n, 'Slide title', '<p>EN…</p>', '<p>VI…</p>'], …]);
 * rồi bài chèn `${G}` ở ĐẦU content. rows phải phủ đủ mọi slide của deck, đúng một lần mỗi số.
 */
export const CDN_ROOT = 'https://media.cuongthai.com/images/academy/NFD';
// v2 (01/11/2026): cả 10 deck dựng lại sau phép kiểm lấp đầy/tràn ngang (_kiem-lap-day-slide.mjs). Deck mới ⇒ ghi vào đây.
const VER = Object.fromEntries(['nfd-00-a', 'nfd-00-b', 'nfd-00-1', 'nfd-00-2', 'nfd-01-1', 'nfd-01-2', 'nfd-01-3', 'nfd-01-4', 'nfd-01-5', 'nfd-lab-1', 'nfd-04-4', 'nfd-07-3', 'nfd-07-5', 'nfd-09-1', 'nfd-10-3', 'nfd-11-2', 'nfd-11-4', 'nfd-12-1', 'nfd-12-2', 'nfd-13-1', 'nfd-13-3', 'nfd-13-4', 'nfd-lab-10', 'nfd-lab-4', 'nfd-lab-8', 'nfd-lab-9'].map((d) => [d, 'v2']));   // 23/12/2026: 14 bìa cuối bị biểu tượng che chữ ⇒ dựng lại trang 1
const pad = (n) => String(n).padStart(3, '0');
const attr = (s) => String(s).replace(/<[^>]+>/g, '').replace(/&(?!(?:[a-z][a-z0-9]*|#x?[0-9a-f]+);)/gi, '&amp;').replace(/"/g, '&quot;');
export const img = (deck, n) => `${CDN_ROOT}/${VER[deck] || 'v1'}/${deck}/${pad(n)}.webp`;
const code = (deck) => deck.toUpperCase().replace(/^NFD-0?(\d+)-([A-Z0-9]+)$/, 'NFD $1.$2').replace(/^NFD-LAB-(\d+)$/, 'NFD LAB $1');

export function slide(deck, n, title, en, vi, total) {
  if (!/^nfd-(\d\d-[a-z0-9]+|lab-\d+)$/.test(deck)) throw new Error(`deck lạ: ${deck}`);
  if (!Number.isInteger(n) || n < 1 || n > total) throw new Error(`${deck} có ${total} slide, nhận ${n}`);
  return `<div class="anh-slide"><img src="${img(deck, n)}" alt="${attr(`${code(deck)} slide ${n}: ${title}`)}" loading="lazy" width="1280" height="720" />` +
    `<p class="chu-thich">📑 <strong>${code(deck)}</strong> · slide ${n}/${total} — ${title}</p></div>\n` +
    `<div class="ml-en giang">${en}</div>\n<div class="ml-vi giang">${vi}</div>`;
}

export function walk(deck, tenEn, tenVi, rows) {
  const total = rows.length;
  const nums = rows.map((r) => r[0]);
  for (let i = 1; i <= total; i++) if (nums.filter((x) => x === i).length !== 1) throw new Error(`${deck}: slide ${i} phải có đúng một dòng giảng`);
  const head = `<div class="ml-en"><h2>📑 Slides — ${tenEn}</h2><p>The lesson in ${total} slides, each followed by what it means. The full written lesson — every command with its real output, the interactive lab, practice, key terms and summary — follows after the slides.</p></div>\n` +
    `<div class="ml-vi"><h2>📑 Học theo slide — ${tenVi}</h2><p>Cả bài trong ${total} slide, mỗi slide kèm lời giảng. Bài đọc chi tiết — mọi lệnh kèm output chạy thật, phòng lab trực quan, bài thực hành, thuật ngữ và tóm tắt — nằm ngay sau phần slide.</p></div>\n`;
  const tail = `\n<div class="ml-en"><h2>📖 Full written lesson</h2></div>\n<div class="ml-vi"><h2>📖 Bài đọc chi tiết</h2></div>\n`;
  return head + rows.map((r) => slide(deck, ...r, total)).join('\n') + tail;
}
