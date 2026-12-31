/**
 * _slides.mjs — nhúng ảnh slide của khoá "Git & GitHub" vào bài học.
 *
 * Slide do khoá tự soạn, dựng bằng
 *   node scripts/_render-slides.mjs --deck scripts/slides-src/git-NN.mjs --out <dir>
 * rồi đẩy lên R2 bằng
 *   node --env-file=.env scripts/upload-academy-slides.mjs --dir <dir> --prefix GIT/v1 --decks git-NN
 * ⇒ images/academy/GIT/v1/<deck>/<NNN>.webp
 *
 * ⚠️ Prefix mang số phiên bản CÓ CHỦ ĐÍCH: Cloudflare vẫn phục vụ bytes CŨ cho
 * một key bị ghi đè (cache immutable 1 năm). Dựng lại một deck đã đẩy ⇒ đẩy
 * sang prefix mới (GIT/v2) và ghi deck đó vào VER bên dưới — đừng ghi đè v1.
 *
 * Việc "slide số n có thật không" được kiểm ở bước ghép bằng
 * `node scripts/git-ghep-chuong.mjs <file chương> --render <dir> [--cdn]`.
 */
import { anhSlide } from '../_chung/chu-thich-slide.mjs';
export const CDN_ROOT = 'https://media.cuongthai.com/images/academy/GIT';

/** Deck nào đã phải dựng lại thì ghi phiên bản ở đây, vd { 'git-05': 'v2' }. */
// v2 (23/09/2026): mindmap không nhận màu 'git' ⇒ mất đường nối một nhánh ở slide 2
// v2 git-00 (23/09/2026 tối): thêm slide 18–31 cho hai bài "Bắt đầu tại đây"
// v2 git-17 (31/12/2026): tên và tài khoản trong ví dụ đổi thành hư cấu
const VER = { 'git-17': 'v2', 'git-00': 'v2', 'git-01': 'v2', 'git-03': 'v2', 'git-04': 'v2' };

const pad = (n) => String(n).padStart(3, '0');
const attr = (s) => String(s).replace(/<[^>]+>/g, '').replace(/&(?!(?:[a-z][a-z0-9]*|#x?[0-9a-f]+);)/gi, '&amp;').replace(/"/g, '&quot;');

export const img = (deck, n) => `${CDN_ROOT}/${VER[deck] || 'v1'}/${deck}/${pad(n)}.webp`;

/**
 * slide(deck, n, caption) — một ảnh slide + một dòng chú thích.
 * Đặt ngay cạnh đoạn đang giảng về nó (cả khối .ml-en lẫn .ml-vi).
 */
export function slide(deck, n, caption) {
  if (!/^git-\d\d$/.test(deck)) throw new Error(`deck lạ: ${deck}`);
  if (!Number.isInteger(n) || n < 1 || n > 60) throw new Error(`${deck}: số slide không hợp lệ ${n}`);
  return anhSlide({ src: img(deck, n), deck, n, caption, attr });
}

/** Cả bộ: rows = [[n, caption], …]; caption là chuỗi, hoặc cặp ['EN', 'VI'] khi gallery đứng ngoài hai khối ml-en/ml-vi. */
export const gallery = (deck, rows) => rows.map(([n, c]) => slide(deck, n, c)).join('\n');
