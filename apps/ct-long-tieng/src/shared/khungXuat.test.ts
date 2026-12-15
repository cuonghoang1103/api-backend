import { describe, expect, it } from 'vitest';
import { cuaSoKhungXuat, khungXuatTai } from './khungXuat';

/** Khung cuối cùng nằm trong cửa sổ đọc [ss, ss + dai) — cái khung màu thật nhận được. */
const khungDoc = (pts: number[], w: { ss: number; dai: number }) => {
  const ds = pts.filter((p) => p >= w.ss - 1e-9 && p < w.ss + w.dai - 1e-9);
  return ds.length ? ds[ds.length - 1] : null;
};
/** Cách cũ: `-ss tn` = khung đầu tiên có pts ≥ tn. */
const khungSsCu = (pts: number[], tn: number) => pts.find((p) => p >= tn - 1e-9) ?? null;

// iPhone VFR (đo từ selfie.mov): khung 0 ở 0, rồi 0,011667 + (k−1)/30.
const iphone = [0, ...Array.from({ length: 200 }, (_, k) => 0.011667 + k / 30)];
const cfr = (fps: number, lech = 0) => Array.from({ length: Math.round(7 * fps) }, (_, k) => lech + k / fps);

describe('MAU — khung màu thật lấy đúng khung bản xuất (fps=30 làm tròn gần nhất)', () => {
  it('iPhone VFR: mốc lưới và giữa hai mốc đều ra khung của bản xuất; cách -ss cũ lệch +1 khung giữa hai mốc', () => {
    expect(khungXuatTai(iphone, 0, 1.5)).toBeCloseTo(1.511667, 5); // ô 45 = khung nguồn 46
    let lechCu = 0;
    for (let tn = 0.5; tn < 5; tn += 0.007) {
      const xuat = khungXuatTai(iphone, 0, tn);
      expect(khungDoc(iphone, cuaSoKhungXuat(0, tn))).toBeCloseTo(xuat!, 6);
      if (Math.abs((khungSsCu(iphone, tn) ?? -1) - xuat!) > 1e-6) lechCu += 1;
    }
    expect(lechCu).toBeGreaterThan(100); // cách cũ lệch ở phần lớn các mốc giữa lưới
  });

  it('nguồn 60 / 25 / 30 fps lệch lưới, clip bắt đầu giữa tệp (a = 3,02): khung đọc = khung bản xuất', () => {
    for (const pts of [cfr(60), cfr(25), cfr(30, 0.021), cfr(29.97)]) {
      for (const a of [0, 3.02]) {
        for (let tn = a; tn < a + 3; tn += 0.0123) {
          expect(khungDoc(pts, cuaSoKhungXuat(a, tn))).toBe(khungXuatTai(pts, a, tn));
        }
      }
    }
  });

  it('cửa sổ không đọc lùi quá đầu clip (bản xuất bỏ khung trước a)', () => {
    const w = cuaSoKhungXuat(3, 3);
    expect(w.ss).toBe(3);
    expect(w.dai).toBeCloseTo(0.5 / 30, 9);
  });
});
