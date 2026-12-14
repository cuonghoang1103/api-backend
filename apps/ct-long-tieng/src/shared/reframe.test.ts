import { describe, expect, it } from 'vitest';
import { bieuThucTheo, lamMuotTheo, rutGon, tamTai } from './reframe';

describe('reframe theo người', () => {
  it('lấp chỗ trống, làm mượt, nội suy', () => {
    const ds = [0, 0.5, 1, 1.5, 2].map((t, i) => ({ t, r: i === 2 ? null : ([i < 2 ? 0.1 : 0.7, 0.2, 0.2, 0.4] as [number, number, number, number]) }));
    const v = lamMuotTheo(ds);
    expect(v).toHaveLength(5);
    expect(v[0][1]).toBeGreaterThan(0.2); // kéo dần về phía bên phải (mượt hai chiều)
    expect(v[4][1]).toBeLessThan(0.8);
    for (let i = 1; i < v.length; i += 1) expect(v[i][1]).toBeGreaterThanOrEqual(v[i - 1][1]);
    expect(tamTai([[0, 0, 0], [2, 1, 0.5]], 1)).toEqual([0.5, 0.25]);
    expect(lamMuotTheo([{ t: 0, r: null }])).toEqual([]);
  });
  it('biểu thức ffmpeg đúng giá trị (đánh giá thử bằng JS)', () => {
    const e = bieuThucTheo([{ t: 1, v: 10 }, { t: 3, v: 30 }, { t: 4, v: 0 }]);
    const js = e.replace(/\\,/g, ',').replace(/if\(/g, 'iff(').replace(/lt\(t,([\d.]+)\)/g, '(t<$1)');
    // eslint-disable-next-line no-new-func
    const f = new Function('t', `const iff=(c,a,b)=>c?a:b; return ${js};`) as (t: number) => number;
    expect(f(0)).toBe(10);
    expect(f(2)).toBe(20);
    expect(f(3.5)).toBe(15);
    expect(f(9)).toBe(0);
    expect(rutGon([1, 2, 3, 4, 5, 6, 7], 3)).toEqual([1, 4, 7]);
  });
});
