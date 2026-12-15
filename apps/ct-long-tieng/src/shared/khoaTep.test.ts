import { describe, expect, it } from 'vitest';
import { chuoiKhoaTep } from './khoaTep';

describe('khoá bộ đệm theo tệp', () => {
  it('tệp khác chép vào đúng đường dẫn, cùng cỡ + mtime ⇒ khoá khác (khác inode)', () => {
    const a = chuoiKhoaTep('/x/video.mp4', { size: 100, mtimeMs: 5, ino: 11 });
    const b = chuoiKhoaTep('/x/video.mp4', { size: 100, mtimeMs: 5, ino: 12 });
    expect(a).not.toBe(b);
  });
  it('cùng tệp (cùng inode, cỡ, mtime) ⇒ cùng khoá; đổi nội dung (mtime / cỡ) ⇒ khoá khác', () => {
    const a = chuoiKhoaTep('/x/video.mp4', { size: 100, mtimeMs: 5, ino: 11 });
    expect(chuoiKhoaTep('/x/video.mp4', { size: 100, mtimeMs: 5, ino: 11 })).toBe(a);
    expect(chuoiKhoaTep('/x/video.mp4', { size: 101, mtimeMs: 5, ino: 11 })).not.toBe(a);
    expect(chuoiKhoaTep('/x/video.mp4', { size: 100, mtimeMs: 6, ino: 11 })).not.toBe(a);
  });
  it('inode bigint cũng nhận', () => {
    expect(chuoiKhoaTep('/a', { size: 1, mtimeMs: 1, ino: 7n })).toBe(chuoiKhoaTep('/a', { size: 1, mtimeMs: 1, ino: 7 }));
  });
});
