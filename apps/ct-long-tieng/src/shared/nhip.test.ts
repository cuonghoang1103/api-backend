import { describe, expect, it } from 'vitest';
import { NHIP_TAN_SO, nhipTrenTimeline, phatHienNhip } from './nhip';

/** Nhạc giả: click hi-hat mỗi beat, trống bass (60 Hz) mỗi phách mạnh, lệch pha `dau` giây. */
function nhacGia(bpm: number, giay: number, dau: number, phaManh = 0): Float32Array {
  const sr = NHIP_TAN_SO;
  const x = new Float32Array(Math.round(giay * sr));
  const P = 60 / bpm;
  let rng = 7;
  for (let i = 0, t = dau; t < giay - 0.2; i += 1, t += P) {
    const o = Math.round(t * sr);
    for (let k = 0; k < 0.03 * sr && o + k < x.length; k += 1) {
      rng = (rng * 1103515245 + 12345) & 0x7fffffff;
      x[o + k] += 0.3 * ((rng / 0x7fffffff) * 2 - 1) * Math.exp(-k / (0.005 * sr));
    }
    if (i % 4 === phaManh) for (let k = 0; k < 0.15 * sr && o + k < x.length; k += 1) x[o + k] += 0.9 * Math.sin((2 * Math.PI * 60 * k) / sr) * Math.exp(-k / (0.05 * sr));
  }
  return x;
}

describe('bắt nhịp thuần JS', () => {
  it('128 BPM: tempo, beat bám đúng click, phách mạnh đúng pha', () => {
    const r = phatHienNhip(nhacGia(128, 20, 0.25, 1));
    expect(Math.abs(r.bpm - 128)).toBeLessThan(2);
    const P = 60 / 128;
    const lech = r.beat.slice(2, -2).map((b) => { const k = Math.round((b - 0.25) / P); return Math.abs(b - (0.25 + k * P)); });
    expect(Math.max(...lech)).toBeLessThan(0.05);
    expect(r.beat.length).toBeGreaterThan(35);
    // Phách mạnh = click thứ 1, 5, 9… (pha 1)
    const k0 = Math.round((r.downbeat[1] - 0.25) / P);
    expect(k0 % 4).toBe(1);
  });
  it('BPM gợi ý từ kho được dùng thay ước lượng; 90 BPM vẫn bám', () => {
    const r = phatHienNhip(nhacGia(90, 16, 0.1), 90);
    expect(r.bpm).toBe(90);
    expect(r.beat.length).toBeGreaterThan(20);
  });
  it('tệp rất ngắn ⇒ rỗng, không lỗi', () => {
    expect(phatHienNhip(new Float32Array(100)).beat).toEqual([]);
  });
  it('beat lên timeline: dời, xén, lặp', () => {
    const b = [0.5, 1.5, 2.5];
    expect(nhipTrenTimeline(b, { batDau: 10, ketThuc: 12, a: 1, thoiLuongTep: 3, lapLai: false })).toEqual([10.5, 11.5]);
    expect(nhipTrenTimeline(b, { batDau: 0, ketThuc: 7, a: 0, thoiLuongTep: 3, lapLai: true })).toEqual([0.5, 1.5, 2.5, 3.5, 4.5, 5.5, 6.5]);
  });
});
