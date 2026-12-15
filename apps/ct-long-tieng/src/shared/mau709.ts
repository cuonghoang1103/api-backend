/**
 * Hệ màu làm việc của bản xuất: BT.709, dải giới hạn (tv) — đúng cách Chromium giải mã video HD ở khung xem
 * (kể cả tệp không gắn thẻ màu) và cách trình phát/YouTube đọc tệp 1080p.
 *
 * Vì sao phải ghim (đo 15/12/2026, thẻ màu SMPTE + xám + da, ffmpeg-static 6.0): mỗi lần đồ thị lọc đổi YUV ⇄ RGB mà
 * không nói ma trận, swscale tự chọn — YUV→RGB theo thẻ của khung (709 nếu nguồn có thẻ, **601** nếu không), còn
 * RGB→YUV LUÔN 601 — và bản ra mất thẻ. `overlay=format=auto` (lớp phủ PNG, có ở MỌI bản xuất) kéo cả khung sang
 * rgba rồi về yuv420p như thế ⇒ bản xuất lệch ΔE00 trung bình 1,6, p95 5,4 (vạch màu 4,6) so với xem trước.
 */

/**
 * YUV (709, tv) ⇒ RGB: đặt NGAY TRƯỚC khâu cần RGB, vd `${RGB709},format=gbrp`. Đầu vào đã là RGB thì vô hại.
 * `accurate_rnd+full_chroma_int`: thiếu thì đường rgb24/rgba của swscale 6.0 lệch −1/255 mọi kênh (đo: ΔE00 0,46 ⇒ 0,11).
 */
export const RGB709 = 'scale=in_color_matrix=bt709:in_range=tv:flags=accurate_rnd+full_chroma_int';
/** RGB ⇒ YUV (709, tv): đặt trước `format=yuv420p` sau khâu RGB. Đầu vào đã là YUV tv thì vô hại. */
export const YUV709 = 'scale=out_color_matrix=bt709:out_range=tv';
/** Sang RGB định dạng `f` (gbrp, rgba, rgb24…) theo BT.709. */
export const sangRgb = (f: string): string => `${RGB709},format=${f}`;
/** Về YUV định dạng `f` (mặc định yuv420p) theo BT.709 dải giới hạn. */
export const sangYuv = (f = 'yuv420p'): string => `${YUV709},format=${f}`;

/** Thẻ màu ghi vào tệp ra (VUI H.264/HEVC + hộp colr) — không có thì trình phát đoán, mỗi nơi một kiểu. */
export const THE_MAU_709: readonly string[] = ['-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv'];

/** Miền làm việc của các bộ lọc màu ffmpeg dùng trong app (6.0): 'rgb' = chỉ nhận RGB, 'yuv' = chỉ nhận YUV. */
const MIEN: Record<string, 'rgb' | 'yuv'> = {
  lut3d: 'rgb', colortemperature: 'rgb', colorbalance: 'rgb', curves: 'rgb', huesaturation: 'rgb', lutrgb: 'rgb', colorchannelmixer: 'rgb', rgbashift: 'rgb',
  eq: 'yuv',
};

/**
 * Nối một chuỗi bộ lọc (đầu vào YUV 709 tv, đầu ra YUV 709 tv) và CHÈN đổi miền tường minh chỗ bộ lọc cần RGB / YUV,
 * thay cho bộ chuyển tự động (ma trận 601). Bộ lọc nhận cả hai (vignette, noise, bilateral…) giữ miền đang có.
 */
export function noiLocMau(boLoc: string[]): string {
  const ra: string[] = [];
  let mien: 'rgb' | 'yuv' = 'yuv';
  for (const b of boLoc) {
    const can = MIEN[b.split('=')[0]];
    if (can === 'rgb' && mien === 'yuv') { ra.push(sangRgb('gbrp')); mien = 'rgb'; }
    else if (can === 'yuv' && mien === 'rgb') { ra.push(sangYuv()); mien = 'yuv'; }
    ra.push(b);
  }
  if (mien === 'rgb') ra.push(sangYuv());
  return ra.join(',');
}
