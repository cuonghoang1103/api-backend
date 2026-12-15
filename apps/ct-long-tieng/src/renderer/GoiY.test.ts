import { describe, expect, it } from 'vitest';
import { tachPhimTat } from './GoiY';

describe('tachPhimTat — phím tắt trong bong bóng gợi ý', () => {
  it('tách một hoặc nhiều phím ở cuối', () => {
    expect(tachPhimTat('Hoàn tác (⌘Z)')).toEqual({ chu: 'Hoàn tác', phim: ['⌘Z'] });
    expect(tachPhimTat('Tách clip tại đầu phát (S hoặc ⌘B)')).toEqual({ chu: 'Tách clip tại đầu phát', phim: ['S', '⌘B'] });
    expect(tachPhimTat('Cài đặt (⌘,)')).toEqual({ chu: 'Cài đặt', phim: ['⌘,'] });
    expect(tachPhimTat('Làm lại (⇧⌘Z)').phim).toEqual(['⇧⌘Z']);
  });
  it('giữ nguyên khi ngoặc cuối là chữ', () => {
    const g = 'Hít vào đầu phát (giữ ⌥ khi kéo để tạm tắt)';
    expect(tachPhimTat(g)).toEqual({ chu: g, phim: [] });
    expect(tachPhimTat('Xem cả bản dựng')).toEqual({ chu: 'Xem cả bản dựng', phim: [] });
    expect(tachPhimTat('Khung 16:9 (YouTube)').phim).toEqual([]);
  });
});
