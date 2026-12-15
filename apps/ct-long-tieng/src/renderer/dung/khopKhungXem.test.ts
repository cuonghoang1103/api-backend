import { describe, expect, it } from 'vitest';
import { giayDungTuMoc } from './khopKhungXem';

describe('LECHKHUNG — giây <video> đã tua cho khung xem đổi ngược về đúng giây dựng', () => {
  it('đúng chỗ đã tua ⇒ giây dựng gốc (không trôi theo ~1,5 khung lệch); chỗ khác ⇒ null (đổi theo clip như cũ)', () => {
    const moc = { tn: 2.5865, T: 0.55 };
    expect(giayDungTuMoc(moc, 2.5865)).toBe(0.55);
    expect(giayDungTuMoc(moc, 2.5865 + 3e-6)).toBe(0.55); // trình duyệt làm tròn micro giây
    expect(giayDungTuMoc(moc, 2.62)).toBeNull();
    expect(giayDungTuMoc(null, 2.5865)).toBeNull();
  });
});
