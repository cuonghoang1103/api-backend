/**
 * Mô tả bài học theo ngôn ngữ đang chọn (22/12/2026). Phần lớn mô tả trong kho chỉ có tiếng Việt, không ở dạng `EN|||VI`
 * như tiêu đề ⇒ ở chế độ tiếng Anh thà không in còn hơn chen một đoạn tiếng Việt giữa trang (thân bài có bản EN riêng).
 */
// Chỉ các chữ RIÊNG của tiếng Việt: é, à, ï… còn gặp trong từ mượn của tiếng Anh.
const CHU_VIET = /[ăđơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i;

export function moTaTheoNgonNgu(s: string | null | undefined, lang: 'en' | 'vi'): string {
  if (!s) return '';
  const i = s.indexOf('|||');
  if (i === -1) return lang === 'en' && CHU_VIET.test(s.normalize('NFC')) ? '' : s;
  const en = s.slice(0, i).trim();
  const vi = s.slice(i + 3).trim();
  return lang === 'vi' ? vi || en : en;
}
