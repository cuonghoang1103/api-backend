/**
 * Chú thích ảnh slide cho slide()/gallery()/walk() của các khoá: chuỗi (một thứ tiếng) hoặc cặp ['EN', 'VI'].
 *  - Chuỗi: HTML y như trước giờ, từng byte.
 *  - Cặp: một thẻ ảnh DUY NHẤT, chú thích có bản ml-en và bản ml-vi để nút ngôn ngữ ẩn hiện. alt của ảnh mang bản tiếng Việt;
 *    trang học đổi sang bản tiếng Anh khi người đọc chọn EN (frontend/src/lib/altAnhSlide.ts đọc chính hai bản này).
 */
const kiem = (caption, noi) => {
  const doi = Array.isArray(caption);
  if (doi && !(caption.length === 2 && caption.every((c) => typeof c === 'string' && c))) throw new Error(`${noi}: cặp chú thích phải là ['EN', 'VI']`);
  return doi;
};
/** Chữ cho alt: cặp thì lấy bản tiếng Việt. */
export const altCuaChuThich = (caption, noi = 'slide') => (kiem(caption, noi) ? caption[1] : caption);
/**
 * Dòng chú thích dưới ảnh. dau = phần đứng trước chú thích ("📑 DK-00 · slide 3 — ").
 * Phần đầu có <strong>mã bộ</strong> (slide của các môn Academy) thì mỗi thứ tiếng là một khối div trọn vẹn: gia sư (doanSlide, boNgonNguKhac)
 * và danh sách slide (docSlide) đọc đúng mẫu "<p class="chu-thich">…<strong>…</strong>… — tên</p>", kể cả app bản cũ. Bản tiếng Việt đứng trước.
 */
export function dongChuThich(dau, caption, noi = 'slide') {
  if (!kiem(caption, noi)) return `<p class="chu-thich">${dau}${caption}</p>`;
  const [en, vi] = caption;
  if (dau.includes('<strong>')) return `<div class="ml-vi"><p class="chu-thich">${dau}${vi}</p></div><div class="ml-en"><p class="chu-thich">${dau}${en}</p></div>`;
  return `<p class="chu-thich"><span class="ml-en">${dau}${en}</span><span class="ml-vi">${dau}${vi}</span></p>`;
}
/** Ảnh + chú thích của các khoá tự soạn (docker, linux-bash, …). */
export function anhSlide({ src, deck, n, caption, attr }) {
  const D = deck.toUpperCase(); const noi = `${deck} slide ${n}`;
  return `<div class="anh-slide"><img src="${src}" alt="${attr(`${D} slide ${n}: ${altCuaChuThich(caption, noi)}`)}" loading="lazy" width="1280" height="720" />` +
    `${dongChuThich(`📑 ${D} · slide ${n} — `, caption, noi)}</div>`;
}
