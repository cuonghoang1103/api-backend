import { describe, expect, it } from 'vitest';
import { apEm, khoangDong, mocTu, noiSuy, trangThaiHinh, trangThaiTu } from './hoatHinh';

const goc = { x: 0.5, y: 0.5, xoay: 0, doMo: 1, batDau: 10, ketThuc: 16 };

describe('chuyển động lớp', () => {
  it('đường cong nhịp đi đúng hai đầu', () => {
    for (const e of ['tuyen', 'vao', 'ra', 'vao-ra', 'nay'] as const) {
      expect(apEm(e, 0)).toBeCloseTo(0, 6);
      expect(apEm(e, 1)).toBeCloseTo(1, 6);
    }
    expect(apEm('vao', 0.5)).toBeLessThan(0.5);
    expect(apEm('ra', 0.5)).toBeGreaterThan(0.5);
    expect(Math.max(...[0.6, 0.7, 0.8, 0.9].map((u) => apEm('nay', u)))).toBeGreaterThan(1); // vượt rồi về
    expect(apEm('giu', 0.99)).toBe(0);
  });
  it('nội suy khung hoá; ngoài khoảng giữ khoá đầu/cuối', () => {
    const l = { ...goc, khoa: [{ t: 1, x: 0, y: 0, tiLe: 1, xoay: 0, doMo: 1, em: 'tuyen' as const }, { t: 3, x: 1, y: 0.5, tiLe: 3, xoay: 90, doMo: 0, em: 'tuyen' as const }] };
    expect(noiSuy(l, 0)).toMatchObject({ x: 0, tiLe: 1 });
    expect(noiSuy(l, 2)).toMatchObject({ x: 0.5, y: 0.25, tiLe: 2, xoay: 45, doMo: 0.5 });
    expect(noiSuy(l, 5)).toMatchObject({ x: 1, tiLe: 3 });
    expect(khoangDong(l)).toEqual([[11, 13]]);
  });
  it('vào / ra: trượt lên từ dưới, ra đi tiếp lên trên; mờ dần', () => {
    const l = { ...goc, hoatHinh: { vao: 'truot-len' as const, ra: 'truot-len' as const, daiVao: 1, daiRa: 1 } };
    const dau = trangThaiHinh(l, 10);
    expect(dau.dy).toBeGreaterThan(0.1);
    expect(dau.doMo).toBe(0);
    expect(trangThaiHinh(l, 13)).toMatchObject({ dy: 0, doMo: 1 });
    expect(trangThaiHinh(l, 15.99).dy).toBeLessThan(-0.1);
    expect(khoangDong(l)).toEqual([[10, 11], [15, 16]]);
  });
  it('chữ động: mốc từ rải theo độ dài từ, từ hiện nhoè rồi nét; karaoke tô dần', () => {
    const moc = mocTu({ kieu: 'tung-tu', tu: [], daiTu: 0.3, mauTu: [], nhoe: true }, 3, 10, ['a', 'dài-hơn', 'b']);
    expect(moc[0]).toBe(0);
    expect(moc[2] - moc[1]).toBeGreaterThan(moc[1] - moc[0]);
    const cd = { kieu: 'tung-tu' as const, tu: [], daiTu: 0.4, mauTu: [], nhoe: true };
    expect(trangThaiTu(cd, 1, null, 0.9).hien).toBe(0);
    expect(trangThaiTu(cd, 1, null, 1.1).nhoe).toBeGreaterThan(5);
    expect(trangThaiTu(cd, 1, null, 1.5)).toMatchObject({ hien: 1, nhoe: 0 });
    const k = { ...cd, kieu: 'karaoke' as const };
    expect(trangThaiTu(k, 1, 2, 1.5).daHat).toBeCloseTo(0.5, 5);
  });
});
