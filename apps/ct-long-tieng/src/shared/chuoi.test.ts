import { describe, expect, it } from 'vitest';
import { batDauClip, cauTheoChuoi, datClip, tachChuoiTai, tongDaiChuoi, viTriTrongChuoi } from './chuoi';
import { duAnMoi } from './duAn';
import type { Clip } from './duAn';

const c = (id: string, nguon: string, a: number, b: number): Clip => ({ id, nguon, a, b, amLuong: 1, tat: false });
const ch = [c('c1', '', 10, 20), c('c2', 'B', 0, 5), c('c3', '', 30, 40)];

describe('thời gian dựng của chuỗi clip', () => {
  it('độ dài, điểm bắt đầu, T ⇒ (clip, giây nguồn)', () => {
    expect(tongDaiChuoi(ch)).toBe(25);
    expect(batDauClip(ch)).toEqual([0, 10, 15]);
    expect(viTriTrongChuoi(ch, 0)).toEqual({ i: 0, tn: 10 });
    expect(viTriTrongChuoi(ch, 12)).toEqual({ i: 1, tn: 2 });
    expect(viTriTrongChuoi(ch, 10)).toEqual({ i: 1, tn: 0 });
    expect(viTriTrongChuoi(ch, 99)).toEqual({ i: 2, tn: 40 });
    expect(viTriTrongChuoi([], 3)).toBeNull();
  });
  it('phụ đề theo từng nguồn ⇒ theo thời gian dựng; xén câu, gộp câu bị chia đôi', () => {
    const cau = cauTheoChuoi([...ch, c('c4', '', 40, 45)], (n) => (n === '' ? [
      { batDau: 8, ketThuc: 12, chu: 'A' }, { batDau: 25, ketThuc: 26, chu: 'bỏ' }, { batDau: 38, ketThuc: 42, chu: 'C' },
    ] : [{ batDau: 1, ketThuc: 2, chu: 'B' }]));
    expect(cau).toEqual([
      { batDau: 0, ketThuc: 2, chu: 'A' }, { batDau: 11, ketThuc: 12, chu: 'B' }, { batDau: 23, ketThuc: 27, chu: 'C' },
    ]);
  });
  it('chèn giữa một clip: mã clip mới không trùng nửa vừa tách', () => {
    const d0 = { ...duAnMoi(10) };
    const { duAn, id } = datClip(d0, { nguon: 'khac', a: 0, b: 2, amLuong: 1, tat: false }, 4, 'chen');
    const ids = duAn.chuoi.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(duAn.chuoi[1].id).toBe(id);
    const g = datClip(duAn, { nguon: 'khac', a: 0, b: 1, amLuong: 1, tat: false }, 1, 'ghiDe').duAn.chuoi.map((c) => c.id);
    expect(new Set(g).size).toBe(g.length);
  });

  it('tách / xoá khúc clip có đường cong tốc độ giữ nguyên tổng độ dài dựng', () => {
    const c = { id: 'c1', nguon: '', a: 0, b: 10, amLuong: 1, tat: false, duongCong: 'bullet' as const, chuyen: { kieu: 'zoom', dai: 0.5 } };
    const truoc = tongDaiChuoi([c]);
    const r = tachChuoiTai([c], truoc * 0.4);
    expect(r.tach).toBe(true);
    expect(tongDaiChuoi(r.chuoi)).toBeCloseTo(truoc, 9);
    expect(r.chuoi[0].chuyen).toBeDefined();
    expect(r.chuoi[1].chuyen).toBeUndefined();
    // J7: hai nửa GIỮ đường cong (cửa sổ của đường mẹ), không còn bị là phẳng thành tốc độ trung bình.
    expect(r.chuoi.every((x) => x.duongCong === 'bullet' && x.cuaSo)).toBe(true);
    expect(r.chuoi[0].cuaSo![1]).toBeCloseTo(r.chuoi[1].cuaSo![0], 9);
  });
});
