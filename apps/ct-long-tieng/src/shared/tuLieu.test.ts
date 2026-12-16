import { describe, expect, it } from 'vitest';
import { boCucDaiAnh, canProxy, lenhDaiAnh, lenhProxy, tinhSongAm } from './tuLieu';

describe('tư liệu xem trước', () => {
  it('proxy cho 4K hoặc codec nặng, không cho 1080p H.264', () => {
    expect(canProxy({ rong: 3840, cao: 2160, codec: 'h264', thoiLuong: 10 })).toBe(true);
    expect(canProxy({ rong: 1080, cao: 1920, codec: 'hevc', thoiLuong: 10 })).toBe(true);
    expect(canProxy({ rong: 1920, cao: 1080, codec: 'h264', thoiLuong: 10 })).toBe(false);
    expect(canProxy({ rong: null, cao: null, thoiLuong: null })).toBe(false);
  });
  it('lệnh proxy: cạnh ngắn 720 theo hướng, videotoolbox có hwaccel', () => {
    const a = lenhProxy('/v.mov', '/p.mp4', 'h264_videotoolbox', 3840, 2160);
    expect(a).toContain('scale=-2:720:flags=bicubic,format=yuv420p');
    expect(a.slice(a.indexOf('-hwaccel'), a.indexOf('-hwaccel') + 2)).toEqual(['-hwaccel', 'videotoolbox']);
    expect(lenhProxy('/v', '/p', 'libx264', 1080, 1920)).toContain('scale=720:-2:flags=bicubic,format=yuv420p');
  });
  it('MAU043 — nguồn ma trận 601 ⇒ proxy đổi sang 709 + thẻ 709 đủ ba; nguồn khác giữ nguyên lệnh cũ', () => {
    const a = lenhProxy('/v.mov', '/p.mp4', 'h264_videotoolbox', 640, 480, true);
    expect(a).toContain('scale=-2:720:flags=bicubic,zscale=matrixin=170m:matrix=709:range=limited,format=yuv420p');
    expect(a.join(' ')).toContain('-colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv');
    expect(a.indexOf('-colorspace')).toBeLessThan(a.indexOf('/p.mp4'));
    const b = lenhProxy('/v.mov', '/p.mp4', 'h264_videotoolbox', 3840, 2160);
    expect(b.join(' ')).not.toMatch(/zscale|-colorspace/);
  });
  it('LECHKHUNG — proxy giữ nguyên pts của nguồn (không ép lưới CFR từ 0) cho cả hai bộ mã hoá', () => {
    for (const ma of ['h264_videotoolbox', 'libx264'] as const) {
      const a = lenhProxy('/v.mov', '/p.mp4', ma, 3840, 2160);
      expect(a.slice(a.indexOf('-fps_mode'), a.indexOf('-fps_mode') + 2)).toEqual(['-fps_mode', 'passthrough']);
      expect(a.slice(a.indexOf('-enc_time_base:v'), a.indexOf('-enc_time_base:v') + 2)).toEqual(['-enc_time_base:v', '-1']); // '-1' = time base của nguồn, chạy cả ffmpeg-static 6.0 lẫn 8.x
      expect(a.indexOf('-fps_mode')).toBeLessThan(a.indexOf('/p.mp4'));
    }
  });
  it('sóng âm: đỉnh mỗi khoảng, im lặng = 0, đầy thang = 255', () => {
    const pcm = new Int16Array(480);
    pcm[10] = -32768;
    pcm[200] = 8192;
    expect(Array.from(tinhSongAm(pcm, 8000, 50))).toEqual([255, 128, 0]);
  });
  it('dải ảnh: tối đa 240 ô, mỗi ô ≥ 1 s, lưới 20 cột', () => {
    const b = boCucDaiAnh(1645, 1920, 1080);
    expect(b).toMatchObject({ soAnh: 240, cot: 20, hang: 12, caoO: 90, rongO: 160 });
    expect(boCucDaiAnh(9, 1080, 1920)).toMatchObject({ soAnh: 9, buoc: 1, cot: 9, hang: 1, rongO: 50 });
    expect(lenhDaiAnh('/v', '/a.jpg', b, true)).toContain('nokey');
    expect(lenhDaiAnh('/v', '/a.jpg', b, false)).not.toContain('nokey');
  });
});
