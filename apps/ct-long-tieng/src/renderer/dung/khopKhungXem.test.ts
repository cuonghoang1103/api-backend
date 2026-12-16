import { describe, expect, it } from 'vitest';
import type { Clip } from '../../shared/duAn';
import { giayDungTuMoc, giayPhatTuMoc } from './khopKhungXem';

describe('LECHKHUNG — giây <video> đã tua cho khung xem đổi ngược về đúng giây dựng', () => {
  it('đúng chỗ đã tua ⇒ giây dựng gốc (không trôi theo ~1,5 khung lệch); chỗ khác ⇒ null (đổi theo clip như cũ)', () => {
    const moc = { tn: 2.5865, T: 0.55 };
    expect(giayDungTuMoc(moc, 2.5865)).toBe(0.55);
    expect(giayDungTuMoc(moc, 2.5865 + 3e-6)).toBe(0.55); // trình duyệt làm tròn micro giây
    expect(giayDungTuMoc(moc, 2.62)).toBeNull();
    expect(giayDungTuMoc(null, 2.5865)).toBeNull();
  });
});

describe('KHUNG043 — bấm phát khi <video> đứng ở khung của clip KỀ (sát mép clip)', () => {
  const ch = [{ id: 'c1', nguon: '', a: 2, b: 3.01, amLuong: 1, tat: false }, { id: 'c2', nguon: '', a: 5, b: 6.01, amLuong: 1, tat: false }] as Clip[];
  it('giây nguồn ngoài khúc clip timeline ⇒ trả về giây nguồn của T trong clip timeline; trong khúc / không phải mốc ⇒ null', () => {
    // T = 1,005: timeline còn ở clip 1 (3,005 s nguồn) nhưng bản xuất đã hiện khung đầu clip 2 ⇒ <video> đứng ở 5,0167.
    expect(giayPhatTuMoc({ tn: 5.0167, T: 1.005 }, 5.0167, ch)).toBeCloseTo(3.005, 6);
    // T = 1,015: timeline đã sang clip 2 nhưng bản xuất còn ở khung cuối clip 1 (2,99 s nguồn).
    expect(giayPhatTuMoc({ tn: 2.9999, T: 1.015 }, 2.9999, ch)).toBeCloseTo(5.005, 6);
    expect(giayPhatTuMoc({ tn: 2.5165, T: 0.5 }, 2.5165, ch)).toBeNull(); // cùng khúc: lệch ~1 khung, phát tiếp tại chỗ
    expect(giayPhatTuMoc({ tn: 5.0167, T: 1.005 }, 4.2, ch)).toBeNull(); // <video> đã rời mốc
    expect(giayPhatTuMoc(null, 5.0167, ch)).toBeNull();
  });
});
