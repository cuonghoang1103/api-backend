import { describe, expect, it } from 'vitest';
import { buocToc, daiDung, dungTai, nguonTai, tocTai } from './toc';

describe('tốc độ clip', () => {
  it('không đổi tốc độ ⇒ một đoạn, dài = khúc nguồn', () => {
    expect(buocToc({ a: 2, b: 6 })).toEqual([{ a: 2, b: 6, v: 1 }]);
    expect(daiDung({ a: 2, b: 6 })).toBe(4);
    expect(daiDung({ a: 2, b: 6, toc: 2 })).toBe(2);
    expect(nguonTai({ a: 2, b: 6, toc: 2 }, 1)).toBe(4);
  });
  it('đường cong: ánh xạ hai chiều khớp nhau, hero chậm ở giữa ⇒ dài hơn khúc nguồn', () => {
    const c = { a: 10, b: 14, duongCong: 'bullet' as const };
    expect(buocToc(c)).toHaveLength(12);
    expect(tocTai(c, 12)).toBeLessThan(0.4);
    expect(tocTai(c, 10.05)).toBeGreaterThan(1.2);
    expect(daiDung(c)).toBeGreaterThan(4);
    for (const s of [10, 10.7, 12, 13.99]) expect(nguonTai(c, dungTai(c, s))).toBeCloseTo(s, 6);
    expect(nguonTai(c, daiDung(c) + 1)).toBe(14);
  });
});
