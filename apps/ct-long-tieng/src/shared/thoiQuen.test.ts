import { describe, expect, it } from 'vitest';
import { chuoiNgay, MEO, meoHomNay } from './thoiQuen';

describe('thói quen', () => {
  it('chuỗi ngày: hôm nay chưa xuất vẫn giữ chuỗi tới hôm qua; đứt một ngày thì về 0', () => {
    const hn = new Date(2026, 11, 14, 20);
    expect(chuoiNgay(['2026-12-12', '2026-12-13', '2026-12-14'], hn)).toEqual({ chuoi: 3, homNayXong: true });
    expect(chuoiNgay(['2026-12-12', '2026-12-13'], hn)).toEqual({ chuoi: 2, homNayXong: false });
    expect(chuoiNgay(['2026-12-11'], hn)).toEqual({ chuoi: 0, homNayXong: false });
    expect(chuoiNgay(['2026-11-30', '2026-12-01'], new Date(2026, 11, 1))).toEqual({ chuoi: 2, homNayXong: true });
  });
  it('mẹo đổi theo ngày, cùng ngày cùng mẹo', () => {
    expect(meoHomNay(new Date(2026, 11, 14, 1))).toBe(meoHomNay(new Date(2026, 11, 14, 23)));
    expect(meoHomNay(new Date(2026, 11, 14))).not.toBe(meoHomNay(new Date(2026, 11, 15)));
    expect(MEO.every((m) => m.length > 10)).toBe(true);
  });
});
