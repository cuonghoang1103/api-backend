import { describe, expect, it } from 'vitest';
import type { Clip } from '../../shared/duAn';
import { cachDenClip, giayDungTuMoc, giayPhatTuMoc } from './khopKhungXem';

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

describe('KETDAU2112 — tới clip: so với tệp <video> đang mở, không với chuoi[iClipRef] (tách → hoàn tác làm chỉ báo kẹt)', () => {
  it('cùng tệp đang mở ⇒ tua tại chỗ (không đặt viTriCho) dù chỉ số clip cũ không còn trong chuỗi mới', () => {
    const chuoiMoi = [{ id: 'c1', nguon: '', a: 0, b: 16, amLuong: 1, tat: false }] as Clip[];
    const iCu = 1; // trước hoàn tác: đứng ở clip 2 của chuỗi đã tách
    // Cách cũ: chuoi[iCu] = undefined ⇒ "khác tệp" ⇒ viTriCho treo vì src không đổi.
    expect(chuoiMoi[iCu]).toBeUndefined();
    expect(cachDenClip('ctlt-media://demo.mp4', 'ctlt-media://demo.mp4')).toBe('tua-tai-cho');
  });
  it('khác tệp / chưa có tệp ⇒ chờ <video> nạp (src sẽ đổi ⇒ có loadedmetadata xoá mốc chờ)', () => {
    expect(cachDenClip('ctlt-media://a.mp4', 'ctlt-media://b.mp4')).toBe('cho-nap');
    expect(cachDenClip(null, 'ctlt-media://b.mp4')).toBe('cho-nap');
    expect(cachDenClip('', null)).toBe('cho-nap');
  });
});
