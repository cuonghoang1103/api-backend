/**
 * alt của ảnh slide theo ngôn ngữ đang đọc. Ảnh trong bài "Slide chương" chỉ có MỘT thẻ <img> cho cả hai thứ tiếng (alt tiếng Việt),
 * chú thích thì có hai span ml-en / ml-vi (content/courses/_chung/chu-thich-slide.mjs). Người đọc chọn EN ⇒ lấy câu tiếng Anh của
 * chính chú thích đó làm alt, để trình đọc màn hình và nút "Hỏi slide này" (docSlide đọc alt) cùng nói tiếng Anh.
 * Chạy SAU sanitizeHtml hoặc trên chuỗi gốc đều được; bài không có cặp chú thích thì trả về y nguyên.
 */
const ANH = /(<div class="anh-slide"><img\b[^>]*?\balt="[^":]*: )([^"]*)("[^>]*>\s*<p class="chu-thich"><span class="ml-en">)((?:(?!<\/span>)[^])*)/g;

export function altAnhSlide(html: string, locale: string): string {
  if (locale !== 'en' || !html.includes('<p class="chu-thich"><span class="ml-en">')) return html;
  return html.replace(ANH, (nguyen, dau: string, _cu: string, giua: string, chu: string) => {
    const i = chu.indexOf(' — ');
    if (i < 0) return nguyen;
    return dau + chu.slice(i + 3).replace(/<[^>]+>/g, '').replace(/"/g, '&quot;') + giua + chu;
  });
}
