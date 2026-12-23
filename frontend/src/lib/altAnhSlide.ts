/**
 * alt của ảnh slide theo ngôn ngữ đang đọc. Ảnh slide chỉ có MỘT thẻ <img> cho cả hai thứ tiếng (alt tiếng Việt), chú thích thì có
 * hai bản ml-en / ml-vi (content/courses/_chung/chu-thich-slide.mjs): hai span trong một dòng, hoặc hai khối div với slide Academy.
 * Người đọc chọn EN ⇒ lấy câu tiếng Anh của chính chú thích đó làm alt, để trình đọc màn hình và nút "Hỏi slide này" (docSlide đọc
 * alt) cùng nói tiếng Anh. Chạy SAU sanitizeHtml hoặc trên chuỗi gốc đều được; bài không có cặp chú thích thì trả về y nguyên.
 */
const CAP = /<div class="anh-slide"><img\b[^>]*>\s*(?:<p class="chu-thich"><span class="ml-en">((?:(?!<\/span>)[^])*)<\/span><span class="ml-vi">|<div class="ml-vi"><p class="chu-thich">(?:(?!<\/p>)[^])*<\/p><\/div><div class="ml-en"><p class="chu-thich">((?:(?!<\/p>)[^])*)<\/p>)/g;

export function altAnhSlide(html: string, locale: string): string {
  if (locale !== 'en' || !/class="chu-thich"><span class="ml-en">|<div class="ml-en"><p class="chu-thich">/.test(html)) return html;
  return html.replace(CAP, (khoi, span?: string, div?: string) => {
    const chu = span ?? div ?? '';
    const i = chu.indexOf(' — ');
    if (i < 0) return khoi;
    const ten = chu.slice(i + 3).replace(/<[^>]+>/g, '').replace(/"/g, '&quot;');
    return khoi.replace(/(\balt="[^":]*: )[^"]*"/, (_, dau: string) => `${dau}${ten}"`);
  });
}
