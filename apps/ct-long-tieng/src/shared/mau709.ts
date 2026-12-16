/**
 * Hệ màu làm việc của bản xuất: BT.709, dải giới hạn (tv) — đúng cách Chromium giải mã video HD ở khung xem
 * (kể cả tệp không gắn thẻ màu) và cách trình phát/YouTube đọc tệp 1080p.
 * Nguồn mà khung xem đọc theo 601 (SD < 720 dòng thiếu thẻ, hoặc gắn đủ thẻ 601) đổi sang 709 NGAY đầu vào
 * (`maTranXem` + `locVaoNguon`, MAU043) — mọi khâu sau vẫn chỉ biết 709.
 *
 * Vì sao phải ghim (đo 15/12/2026, thẻ màu SMPTE + xám + da, ffmpeg-static 6.0): mỗi lần đồ thị lọc đổi YUV ⇄ RGB mà
 * không nói ma trận, swscale tự chọn — YUV→RGB theo thẻ của khung (709 nếu nguồn có thẻ, **601** nếu không), còn
 * RGB→YUV LUÔN 601 — và bản ra mất thẻ. `overlay=format=auto` (lớp phủ PNG, có ở MỌI bản xuất) kéo cả khung sang
 * rgba rồi về yuv420p như thế ⇒ bản xuất lệch ΔE00 trung bình 1,6, p95 5,4 (vạch màu 4,6) so với xem trước.
 *
 * HIỂN THỊ (điều phối chốt 15/12/2026): KHÔNG ép khung xem sang sRGB. Đích đúng = xem trước trông như chính bản xuất mở
 * lại trong app / QuickTime. macOS hiện video 709 "sáng lên" so với cùng giá trị RGB vẽ kiểu sRGB (xám 100 ⇒ ~112; thẻ 108
 * ô: ảnh màn hình vs giá trị giải mã ΔE00 2,4–2,9) — và bản xuất phát lại cũng sáng lên y hệt (đo: ΔE 0), nên ép sRGB
 * chỉ làm khung xem LỆCH khỏi cái người xem thấy ở trình phát. Đo "khớp bản xuất" bằng GIÁ TRỊ điểm ảnh (canvas
 * getImageData vs bản xuất giải mã 709 tv); ảnh chụp màn hình chỉ để tham khảo.
 * Ngoại lệ đã biết: lớp WebGL (màu toàn bài nướng — shared/nuongMau.ts, look K1, lớp màu J6) vẽ ra canvas ⇒ không được
 * nâng sáng như thẻ <video>: trên màn hình tối hơn bản xuất phát lại ~3–5/255 (ΔE00 1,8–2,5), giá trị điểm ảnh vẫn khớp.
 *
 * Thử cho canvas hiện "như video" (15/12/2026, app đóng gói, thẻ 108 ô, ΔE00 MÀN HÌNH so với thẻ <video> của nguồn):
 *   canvas WebGL srgb (đường đang dùng) 1,92 · drawingBufferColorSpace display-p3 2,04 · + unpackColorSpace display-p3 1,93 ·
 *   rec2100-hlg / rec2100-pq / srgb-linear: Chromium từ chối · VideoFrame(canvas) → MediaStreamTrackGenerator → <video> 1,90 ·
 *   VideoFrame từ RGBX gắn thẻ 709 1,92 · VideoFrame I420 709 tv (giống hệt khung giải mã) 1,90 ·
 *   canvas → VideoEncoder H.264 phần cứng → VideoDecoder phần cứng → generator → <video>: 0 theo ô, 0,28 từng điểm ảnh.
 * ⇒ macOS CHỈ nâng sáng khung do BỘ GIẢI MÃ PHẦN CỨNG sinh ra, không phải mọi thứ đi qua thẻ <video>.
 * Chọn KHÔNG dùng đường mã hoá→giải mã khi phát (điều phối, phương án B): chênh ~1,9 gần như không thấy, còn đường kia trễ
 * ~1 khung (trung vị 12,4 ms, p95 15,2 ms ở 1080p30), renderer +6 % CPU, và vệt nén làm người dùng đánh giá sai chi tiết /
 * độ nét đúng lúc đang chỉnh màu. Làm lại: VideoEncoder {codec 'avc1.640028', 1920×1080, bitrate 20e6, framerate 30,
 * hardwareAcceleration 'prefer-hardware', latencyMode 'realtime', avc.format 'annexb'}, khung khoá mỗi 60 khung;
 * VideoDecoder.configure({...metadata.decoderConfig, hardwareAcceleration 'prefer-hardware'}) ⇒ wr.write(khung) của
 * MediaStreamTrackGenerator({kind 'video'}) ⇒ video.srcObject; canvas để opacity 0 (vẫn đọc điểm ảnh được). Script thử ở
 * /tmp/mau/t3/thu3*.js (tạm, sẽ bị xoá). Biến thể chỉ áp lúc DỪNG (HEVC gần lossless, công tắc mặc định tắt) nằm trong
 * danh sách polish ưu tiên thấp.
 */

/** Thẻ BT.709 dải giới hạn gắn lên khung — swscale 6.0 đổi YUV⇄RGB theo thẻ của khung cho CẢ hai chiều. */
export const THE709 = 'setparams=colorspace=bt709:color_primaries=bt709:color_trc=bt709:range=tv';

/**
 * CÁCH DUY NHẤT trong app để đổi YUV ⇄ RGB (bản xuất, màu toàn bài, look, chuyển cảnh GL, khung màu thật): gắn thẻ 709 tv
 * rồi `format=f`. Đích RGB hay YUV đều được; đầu vào cùng miền thì chỉ là gắn thẻ.
 *
 * Đo 15/12/2026 (ffmpeg-static 6.0, thẻ màu, ΔE00 so với gốc; 15 s 1080p, LUT 33³, máy tải ~14):
 * - setparams (cách này): giá trị RGB 0,15 (rgba) / 0,11 (gbrp); RGB→YUV khớp `out_color_matrix=bt709` từng điểm.
 *   LUT trên rgba 2,15 s (không ghim: 2,36 s).
 * - `scale=in_color_matrix…:flags=accurate_rnd+full_chroma_int`: 0,11 nhưng LUT 3,37 s (+57 %); cờ `accurate_rnd` một
 *   mình còn TỆ hơn trên rgba (0,46, lệch −1/255).
 * - rgb24 đi thẳng lệch −1,2/255 (0,46) ⇒ đi qua rgba (0,15) rồi gói lại — không tốn gì đáng kể (chỉ dùng cho khung lẻ).
 * - lut3d / bộ lọc RGB chạy trên rgba nhanh hơn gbrp phẳng ~1,6× ⇒ chỉ dùng gbrp khi khâu sau bắt buộc (blend).
 */
export function doiMau(f: string): string {
  return f === 'rgb24' ? `${THE709},format=rgba,format=rgb24` : `${THE709},format=${f}`;
}
/** Sang RGB (đọc rõ ở chỗ gọi): rgba cho bộ lọc màu, gbrp khi cần `blend`, rgb24 cho khung lẻ. */
export const sangRgb = (f: string): string => doiMau(f);
/** Về YUV (mặc định yuv420p; yuva420p cho lớp có alpha). */
export const sangYuv = (f = 'yuv420p'): string => doiMau(f);

/** Nguồn HDR: HLG (iPhone, Pocket 3 chế độ HLG) hay PQ (HDR10 / Dolby Vision 8.1). */
export type KieuHdr = 'hlg' | 'pq';

/**
 * HDR (BT.2020) ⇒ SDR BT.709 tv, đặt ngay sau đầu vào của clip — mọi khâu sau (màu, look, chữ) đều là SDR 709 như clip
 * thường. Trắng tham chiếu 203 nit (BT.2408, quy ước Apple) = trắng SDR; phần sáng hơn bị cắt.
 * Đo 15/12/2026 (thẻ màu đổi sang HLG/2020 10-bit rồi xuất lại): không đổi gì (cũ: bản xuất mang số HLG/2020 mà gắn
 * thẻ 709) ΔE00 6,7 so với thẻ SDR, 7,7 so với xem trước (Chromium tự đổi HLG ⇒ SDR); qua hàm này 0,18 / 1,98.
 * `tonemap=hable` tối hơn hẳn (ΔE 11–13); ra hàm truyền sRGB thay 709 lệch 1,7 / 3,5.
 */
export function tuHdr(k: KieuHdr): string {
  const tin = k === 'hlg' ? 'arib-std-b67' : 'smpte2084';
  return `zscale=transferin=${tin}:primariesin=2020:matrixin=2020_ncl:rangein=limited`
    + ':transfer=709:primaries=709:matrix=709:range=limited:npl=203,format=yuv420p';
}

/** Đọc kiểu HDR từ dòng luồng video ffmpeg in ra, vd `yuv420p10le(tv, bt2020nc/bt2020/arib-std-b67)`. */
export function hdrTuLog(stderr: string): KieuHdr | null {
  const dong = /Stream #\d+:\d+[^\n]*Video:[^\n]*/.exec(stderr)?.[0] ?? '';
  if (/arib-std-b67/.test(dong)) return 'hlg';
  if (/smpte2084/.test(dong)) return 'pq';
  return null;
}

/** Ma trận YUV ⇒ RGB mà KHUNG XEM (Chromium) dùng cho một nguồn SDR. */
export type MaTranNguon = '601' | '709';

/**
 * Thẻ màu của luồng video đọc từ dòng ffmpeg in ra: `yuv420p(tv, bt709, …)` (cả 3 thẻ cùng giá trị),
 * `yuv420p(tv, smpte170m/bt709/iec61966-2-1, …)` (ma trận/primaries/trc), `yuv420p(tv, progressive)` (không thẻ).
 * `du` = cả ma trận, primaries lẫn hàm truyền đều được ghi (không cái nào "unknown").
 */
export function theMauTuLog(stderr: string): { maTran: string | null; du: boolean } {
  const dong = /Stream #\d+:\d+[^\n]*Video:[^\n]*/.exec(stderr)?.[0] ?? '';
  const ngoac = /,\s*[a-z0-9_]+\(([^)]*)\)/i.exec(dong.slice(dong.indexOf('Video:')))?.[1] ?? ''; // ngoặc ngay sau tên pix_fmt
  const ten = ngoac.split(',').map((x) => x.trim()).find((x) => /^[a-z0-9-]+(?:\/[a-z0-9-]+\/[a-z0-9.-]+)?$/i.test(x) && !/^(tv|pc|progressive|top|bottom|left|topleft|center|unknown)$/.test(x) && !/first$/.test(x));
  if (!ten) return { maTran: null, du: false };
  const p = ten.split('/');
  if (p.length === 1) return { maTran: p[0], du: true };
  return { maTran: p[0] === 'unknown' ? null : p[0], du: !p.includes('unknown') };
}

/**
 * Chromium giải mã khung xem theo ma trận nào (đo 16/12/2026 trong app, <video> → canvas srgb, ΔE2000 = 0 với giải mã
 * ffmpeg theo ma trận đó, H.264 lẫn HEVC): ĐỦ 3 thẻ (ma trận + primaries + hàm truyền) ⇒ theo thẻ ma trận; THIẾU bất kỳ
 * thẻ nào (kể cả có thẻ ma trận mà primaries "unknown") ⇒ đoán theo CHIỀU CAO hiện: < 720 ⇒ 601, ≥ 720 ⇒ 709 (640×718 ⇒ 601,
 * 640×720 ⇒ 709, 576×1024 dọc ⇒ 709, 1280×576 ⇒ 601). VideoToolbox / QuickTime đoán cùng kiểu SD ⇒ 601.
 * Đây là GIẢ ĐỊNH DUY NHẤT của app cho nguồn thiếu thẻ — xem trước, khung mẫu, proxy, bản xuất đều đi theo nó.
 */
export function maTranXem(the: { maTran: string | null; du: boolean }, cao: number | null): MaTranNguon {
  if (the.du && the.maTran) return the.maTran === 'smpte170m' || the.maTran === 'bt470bg' ? '601' : '709';
  return (cao ?? 1080) < 720 ? '601' : '709';
}

/** YUV 601 tv ⇒ YUV 709 tv (chỉ đổi ma trận, giữ primaries / hàm truyền như Chromium) — ΔE2000 0,02–0,04 so với giải mã 601. */
export const TU_601 = 'zscale=matrixin=170m:matrix=709:range=limited,format=yuv420p';

/**
 * Bộ lọc đặt NGAY SAU đầu vào của một nguồn để mọi khâu sau làm việc trên YUV 709 tv: HDR ⇒ `tuHdr`, ma trận 601 ⇒ `TU_601`,
 * còn lại '' (đã là 709). Một chỗ cho bản xuất, khung màu thật, khung nháp, tệp J7, proxy, siêu nét.
 */
export function locVaoNguon(n: { hdr?: KieuHdr | null; maTran?: MaTranNguon | null }): string {
  if (n.hdr) return tuHdr(n.hdr);
  return n.maTran === '601' ? TU_601 : '';
}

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
    if (can === 'rgb' && mien === 'yuv') { ra.push(sangRgb('rgba')); mien = 'rgb'; }
    else if (can === 'yuv' && mien === 'rgb') { ra.push(sangYuv()); mien = 'yuv'; }
    ra.push(b);
  }
  if (mien === 'rgb') ra.push(sangYuv());
  return ra.join(',');
}
