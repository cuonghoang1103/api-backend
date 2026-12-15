import { describe, expect, it } from 'vitest';
import { BAM, bamTheo, heSoMo, lechVong } from './bamAm';

describe('bám tiếng phụ khi xem trước', () => {
  it('lệch nhỏ ⇒ để yên; lệch vừa ⇒ chỉnh tốc độ đúng chiều, ≤ 8 %; lệch lớn ⇒ tua', () => {
    expect(bamTheo(0.02)).toEqual({ tua: false, toc: 1, dangChinh: false });
    const tre = bamTheo(-0.085); // đang chậm 85 ms (đo thật ở hiệu ứng + video phủ) ⇒ chạy nhanh lên
    expect(tre.tua).toBe(false);
    expect(tre.toc).toBeCloseTo(1.08, 5);
    const som = bamTheo(0.24); // nhạc chạy trước 240 ms sau chỗ nối ⇒ chậm lại
    expect(som.toc).toBeCloseTo(0.92, 5);
    expect(bamTheo(0.31).tua).toBe(true);
    expect(bamTheo(-2).tua).toBe(true);
    expect(bamTheo(Number.NaN).tua).toBe(true);
  });
  it('có vùng trễ: đang chỉnh thì chỉnh tới khi lệch < 10 ms; tốc độ nền khác 1 được nhân theo', () => {
    expect(bamTheo(0.02, 1, true).dangChinh).toBe(true);
    expect(bamTheo(0.02, 1, true).toc).toBeCloseTo(0.97, 5);
    expect(bamTheo(0.005, 1, true)).toEqual({ tua: false, toc: 1, dangChinh: false });
    expect(bamTheo(-0.05, 2).toc).toBeCloseTo(2 * 1.075, 5);
  });
  it('mô phỏng: trễ 85 ms khớp lại trong ~1,2 s, không lần nào phải tua', () => {
    let lech = -0.085;
    let chinh = false;
    let giay = 0;
    while (Math.abs(lech) > BAM.ketThuc && giay < 5) {
      const r = bamTheo(lech, 1, chinh);
      expect(r.tua).toBe(false);
      chinh = r.dangChinh;
      lech += (r.toc - 1) / 60; // một khung 60 Hz
      giay += 1 / 60;
    }
    expect(giay).toBeLessThan(1.6);
  });
  it('lệch khi tệp lặp tính theo vòng', () => {
    expect(lechVong(0.01, 9.99, 10)).toBeCloseTo(0.02, 6);
    expect(lechVong(9.99, 0.01, 10)).toBeCloseTo(-0.02, 6);
    expect(lechVong(3, 2.5)).toBeCloseTo(0.5, 6);
  });
  it('to/nhỏ dần khớp bản xuất', () => {
    expect(heSoMo(2, 2, 12, 2, 3)).toBe(0);
    expect(heSoMo(3, 2, 12, 2, 3)).toBeCloseTo(0.5, 6);
    expect(heSoMo(6, 2, 12, 2, 3)).toBe(1);
    expect(heSoMo(10.5, 2, 12, 2, 3)).toBeCloseTo(0.5, 6);
    expect(heSoMo(12, 2, 12, 2, 3)).toBe(0);
    expect(heSoMo(5, 2, 12, 0, 0)).toBe(1);
    expect(heSoMo(1, 2, 12, 0, 0)).toBe(0);
    expect(heSoMo(2.5, 2, 3, 5, 0)).toBeCloseTo(0.5, 6); // mờ vào dài hơn cả đoạn ⇒ theo độ dài đoạn
  });
  it('chế độ chặt (tiếng chính qua đồ thị "nghe như bản xuất"): lệch 25 ms đã chỉnh, khớp tới 5 ms; mặc định thì chưa đụng', () => {
    expect(bamTheo(0.025).dangChinh).toBe(false);
    const r = bamTheo(0.025, 1, false, true);
    expect(r.dangChinh).toBe(true);
    expect(r.toc).toBeLessThan(1);
    expect(bamTheo(0.008, 1, true, true).dangChinh).toBe(true);
    expect(bamTheo(0.004, 1, true, true).dangChinh).toBe(false);
    expect(bamTheo(0.015, 1, false, true).dangChinh).toBe(false);
  });
});
