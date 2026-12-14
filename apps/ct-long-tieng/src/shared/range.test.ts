import { describe, expect, it } from 'vitest';
import { phanTichRange } from './range';

describe('phanTichRange', () => {
  it('không có Range ⇒ null (trả cả tệp)', () => {
    expect(phanTichRange(null, 100)).toBeNull();
    expect(phanTichRange('', 100)).toBeNull();
    expect(phanTichRange('items=0-1', 100)).toBeNull();
  });
  it('bytes=0- (thẻ <video> hỏi đầu tiên) ⇒ cả tệp dạng 206', () => {
    expect(phanTichRange('bytes=0-', 1000)).toEqual({ dau: 0, cuoi: 999 });
  });
  it('khoảng giữa + cuối vượt kích thước bị kẹp', () => {
    expect(phanTichRange('bytes=100-199', 1000)).toEqual({ dau: 100, cuoi: 199 });
    expect(phanTichRange('bytes=900-5000', 1000)).toEqual({ dau: 900, cuoi: 999 });
  });
  it('hậu tố bytes=-N', () => {
    expect(phanTichRange('bytes=-200', 1000)).toEqual({ dau: 800, cuoi: 999 });
    expect(phanTichRange('bytes=-5000', 1000)).toEqual({ dau: 0, cuoi: 999 });
  });
  it('ngoài tệp ⇒ 416', () => {
    expect(phanTichRange('bytes=1000-', 1000)).toBe('khong-hop');
    expect(phanTichRange('bytes=50-10', 1000)).toBe('khong-hop');
    expect(phanTichRange('bytes=-0', 1000)).toBe('khong-hop');
  });
  it('nhiều khoảng ⇒ chỉ lấy khoảng đầu', () => {
    expect(phanTichRange('bytes=0-9, 20-29', 100)).toEqual({ dau: 0, cuoi: 9 });
  });
});
