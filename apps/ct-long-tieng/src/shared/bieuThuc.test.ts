import { describe, expect, it } from 'vitest';
import { chuanHoaBieuThuc, nhieuWiggle, phanTich, phuThuocThoiGian, tinhBieuThuc, type NguCanh } from './bieuThuc';
import { giaTriLop, khoangDong } from './hoatHinh';

const nc = (x: Partial<NguCanh> = {}): NguCanh => ({ time: 2, t: 1, value: 10, seed: 7, ...x });

describe('expressions-lite', () => {
  it('phép toán + thứ tự ưu tiên + hàm', () => {
    expect(tinhBieuThuc('1 + 2 * 3', nc())).toBe(7);
    expect(tinhBieuThuc('(1 + 2) * 3', nc())).toBe(9);
    expect(tinhBieuThuc('-2 ^ 2', nc())).toBe(-4);
    expect(tinhBieuThuc('2 ^ 3 ^ 2', nc())).toBe(512);
    expect(tinhBieuThuc('7 % 3 + 8 ÷ 2 × 1', nc())).toBe(5);
    expect(tinhBieuThuc('value * 2 + time - t', nc())).toBe(21);
    expect(tinhBieuThuc('sin(PI/2) + cos(0)', nc())).toBeCloseTo(2, 9);
    expect(tinhBieuThuc('clamp(value, 0, 5)', nc())).toBe(5);
    expect(tinhBieuThuc('clamp(-3, 5, 0)', nc())).toBe(0);
    expect(tinhBieuThuc('max(1, 4, 2) + min(3, -1)', nc())).toBe(3);
    expect(tinhBieuThuc('linear(time, 0, 4, 0, 100)', nc())).toBe(50);
    expect(tinhBieuThuc('ease(time, 0, 4, 0, 100)', nc())).toBe(50);
    expect(tinhBieuThuc('1/0', nc())).toBe(0);
  });
  it('lỗi cú pháp có thông báo; không chạy JS', () => {
    for (const s of ['1 +', 'foo', 'alert(1)', 'constructor', '1;2', 'x => 1', '"a"', 'lop("l1")', 'sin()', 'value.x', 'this.x', 'process.exit(1)', '[1]', 'a'.repeat(301)]) {
      expect(phanTich(s).loi, s).toBeTruthy();
    }
    expect(tinhBieuThuc('khong_co(1)', nc())).toBe(10); // hỏng ⇒ value
  });
  it('wiggle tất định: cùng seed cùng giây ⇒ cùng số; trong biên độ; đổi theo thời gian', () => {
    const a = tinhBieuThuc('wiggle(3, 0.05)', nc({ value: 0.5, time: 1.23 }));
    expect(tinhBieuThuc('wiggle(3, 0.05)', nc({ value: 0.5, time: 1.23 }))).toBe(a);
    expect(Math.abs(a - 0.5)).toBeLessThanOrEqual(0.05);
    const ds = Array.from({ length: 200 }, (_, i) => nhieuWiggle(i / 30, 2, 99));
    expect(Math.max(...ds.map(Math.abs))).toBeLessThanOrEqual(1);
    expect(new Set(ds.map((v) => v.toFixed(4))).size).toBeGreaterThan(150);
    // Liền mạch: hai khung liên tiếp không nhảy quá xa.
    for (let i = 1; i < ds.length; i += 1) expect(Math.abs(ds[i] - ds[i - 1])).toBeLessThan(0.25);
    expect(tinhBieuThuc('wiggle(3, 0.05)', nc({ value: 0.5, time: 1.23, seed: 8 }))).not.toBe(a);
  });
  it('loop lặp chuyển động khung hoá; lop("id").x đọc lớp khác', () => {
    expect(tinhBieuThuc('loop(2)', nc({ t: 5.5, khungHoa: (r) => r * 10 }))).toBeCloseTo(15, 9);
    expect(tinhBieuThuc('lop("l2").x + 0.1', nc({ lop: (id, ten) => (id === 'l2' && ten === 'x' ? 0.3 : -1) }))).toBeCloseTo(0.4, 9);
  });
  it('chuẩn hoá: bỏ thuộc tính lạ / biểu thức lỗi; phụ thuộc thời gian', () => {
    expect(chuanHoaBieuThuc({ x: 'wiggle(2,0.01)', y: '1 +', z: 'time', xoay: 5 })).toEqual({ x: 'wiggle(2,0.01)' });
    expect(chuanHoaBieuThuc({ y: '' })).toBeUndefined();
    expect(phuThuocThoiGian('value * 2')).toBe(false);
    expect(phuThuocThoiGian('sin(time)')).toBe(true);
    expect(phuThuocThoiGian('lop("a").x')).toBe(true);
  });
  it('áp vào lớp: giaTriLop + lop() đi qua lớp khác + chặn vòng; khoảng động suốt lớp', () => {
    const a = { id: 'a', x: 0.2, y: 0.5, xoay: 0, doMo: 1, batDau: 0, ketThuc: 4, bieuThuc: { x: 'lop("b").x + 0.1', xoay: 'time * 90' } };
    const b = { id: 'b', x: 0.5, y: 0.5, xoay: 0, doMo: 1, batDau: 0, ketThuc: 4, bieuThuc: { x: 'lop("a").x' } };
    const g = giaTriLop(a, 1, [a, b]);
    expect(g.xoay).toBe(90);
    expect(Number.isFinite(g.x)).toBe(true); // vòng a↔b không treo
    expect(khoangDong(a)).toEqual([[0, 4]]);
    expect(khoangDong({ ...a, bieuThuc: { x: 'value + 0.1' } })).toEqual([]);
  });
});
