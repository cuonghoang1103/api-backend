/**
 * Chú thích ảnh slide cho slide()/gallery() của các khoá: chuỗi (một thứ tiếng) hoặc cặp ['EN', 'VI'].
 *  - Chuỗi: HTML y như trước giờ, từng byte.
 *  - Cặp: một thẻ ảnh DUY NHẤT, chú thích có hai span ml-en / ml-vi để nút ngôn ngữ ẩn hiện. alt của ảnh mang bản tiếng Việt;
 *    trang học đổi sang bản tiếng Anh khi người đọc chọn EN (frontend/src/lib/altAnhSlide.ts đọc chính hai span này).
 */
export function anhSlide({ src, deck, n, caption, attr }) {
  const D = deck.toUpperCase(); const doi = Array.isArray(caption);
  if (doi && !(caption.length === 2 && caption.every((c) => typeof c === 'string' && c))) throw new Error(`${deck} slide ${n}: cặp chú thích phải là ['EN', 'VI']`);
  const dong = (c) => `📑 ${D} · slide ${n} — ${c}`;
  return `<div class="anh-slide"><img src="${src}" alt="${attr(`${D} slide ${n}: ${doi ? caption[1] : caption}`)}" loading="lazy" width="1280" height="720" />` +
    `<p class="chu-thich">${doi ? `<span class="ml-en">${dong(caption[0])}</span><span class="ml-vi">${dong(caption[1])}</span>` : dong(caption)}</p></div>`;
}
