import { describe, expect, it } from 'vitest';
import { chiaCauPhuDe, docKhoangLang } from './lamSachTieng';

describe('docKhoangLang', () => {
  it('ghép start/end, khoảng mở ở cuối đóng bằng thời lượng', () => {
    const s = '[silencedetect @ 0x1] silence_start: 0\n[silencedetect @ 0x1] silence_end: 1.2 | silence_duration: 1.2\n'
      + 'silence_start: 5.5\nsilence_end: 7.25 | silence_duration: 1.75\nsilence_start: 9.1\n';
    expect(docKhoangLang(s, 10)).toEqual([{ a: 0, b: 1.2 }, { a: 5.5, b: 7.25 }, { a: 9.1, b: 10 }]);
    expect(docKhoangLang('rác', 10)).toEqual([]);
  });
});

describe('chiaCauPhuDe', () => {
  it('bỏ câu rỗng / lặp, chia câu dài sau dấu phẩy, thời gian theo số ký tự', () => {
    const dai = 'Hôm nay mình sẽ hướng dẫn các bạn cài Docker trên máy Mac, sau đó chạy thử một container đơn giản nhất có thể';
    const r = chiaCauPhuDe([
      { start: 0, end: 2, text: ' Xin chào ' },
      { start: 2, end: 3, text: 'Xin chào' },
      { start: 3, end: 3.5, text: '   ' },
      { start: 4, end: 10, text: dai },
    ], 70);
    expect(r[0]).toEqual({ batDau: 0, ketThuc: 2, chu: 'Xin chào' });
    expect(r).toHaveLength(3);
    expect(r[1].chu).toBe('Hôm nay mình sẽ hướng dẫn các bạn cài Docker trên máy Mac,');
    expect(r[2].chu.startsWith('sau đó')).toBe(true);
    expect(r[1].ketThuc).toBeCloseTo(r[2].batDau, 3);
    expect(r[2].ketThuc).toBe(10);
  });
});
