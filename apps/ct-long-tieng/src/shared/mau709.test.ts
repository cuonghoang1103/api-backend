/**
 * MAU043 — giả định màu cho nguồn thiếu thẻ. Mỗi dòng `Video:` dưới đây là dòng thật ffmpeg-static 6.0 in ra cho tệp đã đo
 * trong app (16/12/2026: <video> ⇒ canvas srgb ⇒ getImageData, so ΔE2000 với giải mã ffmpeg 601 / 709): cột cuối là ma trận
 * Chromium thật sự dùng (ΔE 0 với nó, ~3,4 với cái kia).
 */
import { describe, expect, it } from 'vitest';
import { locVaoNguon, maTranXem, theMauTuLog, TU_601, tuHdr } from './mau709';

const dong = (v: string) => `  Stream #0:0[0x1](und): Video: ${v}`;

describe('theMauTuLog + maTranXem — khớp cách Chromium giải mã khung xem', () => {
  const CA: Array<[string, number, '601' | '709']> = [
    // không thẻ: đoán theo chiều cao (< 720 ⇒ 601)
    ['h264 (High) (avc1 / 0x31637661), yuv420p(tv, progressive), 640x480 [SAR 1:1 DAR 4:3], 9 kb/s', 480, '601'],
    ['h264 (High) (avc1 / 0x31637661), yuv420p(progressive), 1920x1080 [SAR 1:1 DAR 16:9], 16011 kb/s', 1080, '709'],
    ['h264 (High) (avc1 / 0x31637661), yuv420p(tv, progressive), 640x718', 718, '601'],
    ['h264 (High) (avc1 / 0x31637661), yuv420p(tv, progressive), 640x720', 720, '709'],
    ['h264 (High) (avc1 / 0x31637661), yuv420p(tv, progressive), 576x1024', 1024, '709'],
    ['h264 (High) (avc1 / 0x31637661), yuv420p(tv, progressive), 1280x576', 576, '601'],
    ['hevc (Main) (hvc1 / 0x31637668), yuv420p(tv, progressive), 3840x2160 [SAR 1:1 DAR 16:9], 4192 kb/s', 2160, '709'],
    // có thẻ ma trận nhưng thiếu primaries / hàm truyền ⇒ Chromium BỎ thẻ, vẫn đoán theo chiều cao
    ['h264 (High) (avc1 / 0x31637661), yuv420p(tv, smpte170m/unknown/unknown, progressive), 1280x720', 720, '709'],
    ['h264 (High) (avc1 / 0x31637661), yuv420p(tv, smpte170m/bt709/unknown, progressive), 1280x720', 720, '709'],
    ['h264 (High) (avc1 / 0x31637661), yuv420p(tv, bt709/unknown/unknown, progressive), 640x480', 480, '601'],
    // đủ ba thẻ ⇒ theo thẻ ma trận
    ['h264 (High) (avc1 / 0x31637661), yuv420p(tv, smpte170m/bt709/iec61966-2-1, progressive), 1280x720, 2680 kb/s', 720, '601'],
    ['h264 (High) (avc1 / 0x31637661), yuv420p(tv, smpte170m, progressive), 1280x720', 720, '601'],
    ['h264 (High) (avc1 / 0x31637661), yuv420p(tv, bt470bg/bt470bg/smpte170m, progressive), 640x480', 480, '601'],
    ['h264 (High) (avc1 / 0x31637661), yuv420p(tv, bt709, progressive), 640x480 [SAR 1:1 DAR 4:3]', 480, '709'],
    ['hevc (Main) (hvc1 / 0x31637668), yuvj420p(pc, bt709), 1050x1080, 11431 kb/s', 1080, '709'],
  ];
  it.each(CA)('%s ⇒ %s dòng ⇒ %s', (v, cao, mong) => {
    expect(maTranXem(theMauTuLog(dong(v)), cao)).toBe(mong);
  });
  it('đọc đúng thẻ, không lẫn ngoặc "(High)" / "(avc1 …)"', () => {
    expect(theMauTuLog(dong('h264 (High) (avc1 / 0x31637661), yuv420p(tv, progressive), 640x480'))).toEqual({ maTran: null, du: false });
    expect(theMauTuLog(dong('h264 (High) (avc1 / 0x31637661), yuv420p(tv, smpte170m/unknown/unknown, progressive), 1280x720'))).toEqual({ maTran: 'smpte170m', du: false });
    expect(theMauTuLog(dong('hevc (Main 10), yuv420p10le(tv, bt2020nc/bt2020/arib-std-b67), 3840x2160'))).toEqual({ maTran: 'bt2020nc', du: true });
    expect(theMauTuLog('rác')).toEqual({ maTran: null, du: false });
  });
});

describe('locVaoNguon — một bộ lọc đầu vào cho mọi đường', () => {
  it('HDR ⇒ tuHdr (thắng ma trận); 601 ⇒ đổi ma trận sang 709 tv; 709 / thiếu ⇒ không lọc', () => {
    expect(locVaoNguon({ hdr: 'hlg', maTran: '601' })).toBe(tuHdr('hlg'));
    expect(locVaoNguon({ maTran: '601' })).toBe(TU_601);
    expect(TU_601).toBe('zscale=matrixin=170m:matrix=709:range=limited,format=yuv420p');
    expect(locVaoNguon({ maTran: '709' })).toBe('');
    expect(locVaoNguon({})).toBe('');
  });
});
