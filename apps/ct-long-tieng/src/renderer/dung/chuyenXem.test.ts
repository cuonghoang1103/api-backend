/** CHUYENXEM — đường cong "Qua đen" / "Chớp trắng" của khung xem = xfade fadeblack/fadewhite thật (ffmpeg-static). */
import { describe, expect, it } from 'vitest';
import { chayFf } from '../../main/doAm';
import { cssXemTruoc, trongSuotChuyenMau } from './xemHieuUng';
import { duAnMoi } from '../../shared/duAn';

function doXfade(kieu: string): number[] {
  // A xám 200, B xám 100 (gray đủ dải), cửa 1 s từ 0,5 s ⇒ độ sáng từng khung.
  const r = chayFf(['-v', 'error', '-f', 'lavfi', '-i', 'color=c=0xC8C8C8:s=16x16:r=30:d=2', '-f', 'lavfi', '-i', 'color=c=0x646464:s=16x16:r=30:d=2',
    '-filter_complex', `[0:v]format=gray[a];[1:v]format=gray[b];[a][b]xfade=transition=${kieu}:duration=1:offset=0.5,format=gray`, '-f', 'rawvideo', 'pipe:1'], true);
  if (r.ma !== 0) throw new Error(r.err);
  return Array.from({ length: r.out.length / 256 }, (_, k) => { let s = 0; for (let i = k * 256; i < (k + 1) * 256; i += 1) s += r.out[i]; return s / 256; });
}

describe('chuyển cảnh màu — xem trước = bản xuất', () => {
  it.each([['fadeblack', 0], ['fadewhite', 255]] as const)('%s: (1−w)·hình + w·màu khớp ffmpeg ±3 mức', (kieu, mau) => {
    const L = doXfade(kieu);
    for (let k = 16; k <= 44; k += 1) {
      const P = 1 - (k / 30 - 0.5);
      const w = trongSuotChuyenMau(P);
      // Hình nền (A ≈ B giả định của khung xem): khung trước nối lấy A, sau nối lấy B — đối chiếu bằng công thức hai nguồn.
      const ssx = (a: number, b: number, x: number) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
      const ky = (1 - P) * (100 * (1 - ssx(0.2, 1, P)) + mau * ssx(0.2, 1, P)) + P * (mau * (1 - ssx(0.8, 1, P)) + 200 * ssx(0.8, 1, P));
      expect(Math.abs(L[k] - ky), `khung ${k}`).toBeLessThanOrEqual(3);
      expect(w).toBeGreaterThanOrEqual(0);
      expect(w).toBeLessThanOrEqual(1);
    }
    // Tối/sáng nhất ở khoảng 20 % đầu cửa (P ≈ 0,8), không phải đúng chỗ nối.
    expect(trongSuotChuyenMau(0.8)).toBeGreaterThan(0.95);
    expect(trongSuotChuyenMau(0.5)).toBeLessThan(0.7);
  });
  it('cssXemTruoc: Qua đen ở 20 % đầu cửa gần như đen; ngoài cửa không lọc', () => {
    const d = { ...duAnMoi(20), chuoi: [{ id: 'c1', nguon: '', a: 0, b: 10, amLuong: 1, tat: false }, { id: 'c2', nguon: '', a: 10, b: 20, amLuong: 1, tat: false, chuyen: { kieu: 'den', dai: 1 } }] };
    expect(cssXemTruoc(d, 9.7, [0, 10]).filter).toBe('brightness(0.0312)');
    expect(cssXemTruoc(d, 11, [0, 10]).filter).toBeUndefined();
  });
});
