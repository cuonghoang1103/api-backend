import { describe, expect, it } from 'vitest';
import { doVien, gonVong } from './doVien';

const luoi = (dong: string[]) => ({ dac: Uint8Array.from(dong.join('').split('').map((c) => (c === '#' ? 1 : 0))), M: dong[0].length, N: dong.length });
const dienTich = (v: Array<[number, number]>) => v.reduce((s, [x0, y0], i) => { const [x1, y1] = v[(i + 1) % v.length]; return s + (x0 * y1 - x1 * y0) / 2; }, 0);

describe('dò viền ảnh (logo 3D từ PNG)', () => {
  it('hình vuông đặc ⇒ một vòng, diện tích đúng', () => {
    const { dac, M, N } = luoi(['....', '.##.', '.##.', '....']);
    const v = doVien(dac, M, N);
    expect(v).toHaveLength(1);
    expect(Math.abs(dienTich(v[0]))).toBe(4);
  });
  it('hình có lỗ ⇒ vòng ngoài và vòng lỗ ngược chiều nhau', () => {
    const { dac, M, N } = luoi(['#####', '#...#', '#...#', '#####']);
    const v = doVien(dac, M, N);
    expect(v).toHaveLength(2);
    const s = v.map(dienTich).sort((a, b) => a - b);
    expect(s[0] * s[1]).toBeLessThan(0);
    expect(Math.abs(s[0]) + Math.abs(s[1])).toBe(20 + 6);
  });
  it('hai mảnh rời ⇒ hai vòng; mọi cạnh được dùng đúng một lần', () => {
    const { dac, M, N } = luoi(['#..#', '#..#']);
    expect(doVien(dac, M, N).map((v) => Math.abs(dienTich(v)))).toEqual([2, 2]);
  });
  it('gọn vòng: cạnh thẳng nhiều điểm còn lại các góc', () => {
    const v: Array<[number, number]> = [];
    for (let x = 0; x < 20; x += 1) v.push([x, 0]);
    for (let y = 0; y < 20; y += 1) v.push([20, y]);
    for (let x = 20; x > 0; x -= 1) v.push([x, 20]);
    for (let y = 20; y > 0; y -= 1) v.push([0, y]);
    const g = gonVong(v, 0.5);
    expect(g.length).toBeLessThanOrEqual(5);
    expect(Math.abs(dienTich(g))).toBe(400);
  });
});
