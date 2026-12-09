/**
 * _slides.mjs — nhúng ảnh slide của khoá "Jenkins & GitLab CI" vào bài học (09/12/2026). Theo mẫu content/courses/postgresql/_slides.mjs.
 *
 * Slide tự soạn (TIẾNG ANH, dáng slide trường FU, logo CuongThai.com), nguồn scripts/slides-src/jgc-NN-M.mjs (khuôn _jgc-chung.mjs),
 * dựng bằng scripts/_render-slides.mjs ⇒ /Users/admin/Documents/video-bai-giang/jgc-slides/<deck>/NNN.webp, rồi đẩy lên R2 bằng
 *   node --env-file=.env scripts/upload-academy-slides.mjs --dir <dir> --prefix JGC/v1 --decks jgc-NN-M,…
 * ⇒ images/academy/JGC/v1/<deck>/<NNN>.webp
 *
 * ⚠️ Prefix mang số phiên bản CÓ CHỦ ĐÍCH: Cloudflare giữ bytes CŨ cho key bị ghi đè (cache immutable 1 năm).
 * Dựng lại một deck đã đẩy ⇒ đẩy sang prefix mới (JGC/v2) và ghi deck đó vào VER — đừng ghi đè v1.
 *
 * Phần GIẢNG EN/VI từng slide CHƯA soạn (soạn sau cùng video) ⇒ bài chỉ nhận khối ảnh (`slidesBai`). Tiêu đề từng slide KHÔNG gõ
 * tay: `slides-tieu-de.mjs` do `node scripts/gan-slide-courses.mjs --khoa jenkins-gitlab-ci [--chen]` sinh từ deck nguồn (kèm kiểm số
 * slide = số ảnh render, deck ↔ bài). Bài trong sNN-*.mjs có `${SL('jgc-NN-M')}` ở ĐẦU content (CHỈ THÊM, không xoá chữ cũ).
 */
import TIEU_DE from './slides-tieu-de.mjs';

export const CDN_ROOT = 'https://media.cuongthai.com/images/academy/JGC';

/** Deck nào đã phải dựng lại thì ghi phiên bản ở đây, vd { 'jgc-05-1': 'v2' }. */
const VER = {};

const RE_DECK = /^jgc-(\d\d)-(\d+)$/;
const pad = (n) => String(n).padStart(3, '0');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const attr = (s) => esc(s).replace(/"/g, '&quot;');
export const img = (deck, n) => `${CDN_ROOT}/${VER[deck] || 'v1'}/${deck}/${pad(n)}.webp`;
/** jgc-02-3 ⇒ "JGC 2.3"; jgc-00-8/-9 ⇒ "JGC 0.S1"/"JGC 0.S2" (bài "Start here"). */
const code = (deck) => {
  const [, c, b] = deck.match(RE_DECK);
  return +c === 0 && (+b === 8 || +b === 9) ? `JGC 0.S${+b - 7}` : `JGC ${+c}.${+b}`;
};

/**
 * Khối "Học theo slide" chỉ ảnh: mọi slide của deck theo thứ tự, mỗi ảnh một chú thích, cuối khối dòng chuyển sang bài đọc.
 * titles = tiêu đề slide 1..N (N = số slide của deck = số ảnh đã đẩy).
 */
export function slidesBai(deck, enTitle, viTitle, titles) {
  if (!RE_DECK.test(deck)) throw new Error(`deck lạ: ${deck}`);
  if (!Array.isArray(titles) || !titles.length || titles.some((t) => !t)) throw new Error(`${deck}: thiếu tiêu đề slide`);
  const N = titles.length, k = code(deck);
  const anh = titles.map((t, i) => `<div class="anh-slide"><img src="${img(deck, i + 1)}" alt="${attr(`${k} slide ${i + 1}/${N}: ${t}`)}" loading="lazy" width="1280" height="720" />` +
    `<p class="chu-thich">📑 <strong>${k}</strong> · slide ${i + 1}/${N} — ${esc(t)}</p></div>`).join('\n');
  return `<details class="hoc-slide" open><summary>📑 <span class="ml-en">Learn with slides · ${N} slides — ${esc(enTitle)}</span>` +
    `<span class="ml-vi">Học theo slide · ${N} slide — ${esc(viTitle)}</span></summary>\n${anh}\n` +
    `<p class="chu-thich">⬇️ <span class="ml-en">Full written lesson below</span><span class="ml-vi">Bài đọc chi tiết bên dưới</span></p></details>\n`;
}

/** Dùng trong bài: `${SL('jgc-02-3')}` — tiêu đề bài + tiêu đề slide lấy từ slides-tieu-de.mjs (sinh tự động). */
export function SL(deck) {
  const t = TIEU_DE[deck];
  if (!t) throw new Error(`${deck}: chưa có trong slides-tieu-de.mjs — chạy scripts/gan-slide-courses.mjs --khoa jenkins-gitlab-ci`);
  return slidesBai(deck, t.en, t.vi, t.titles);
}
