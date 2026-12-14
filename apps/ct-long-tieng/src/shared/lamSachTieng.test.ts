import { describe, expect, it } from 'vitest';
import { chiaCauPhuDe, docKhoangLang, laTuDem, timTuDem } from './lamSachTieng';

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

describe('timTuDem', () => {
  it('nhận từ đệm Việt/Anh, không nhận từ thường', () => {
    for (const w of [' Ờ,', 'à...', 'ừm', 'Um', 'uh', 'hmm', ' ờm,', ' ở,']) expect(laTuDem(w)).toBe(true);
    for (const w of ['anh', ' ở', 'ạ', 'ừ thì', 'em']) expect(laTuDem(w)).toBe(false);
  });
  it('cắt từ đệm + khoảng hở CÓ tiếng (Whisper bỏ qua ậm ừ), bỏ khoảng hở im', () => {
    const tu = [
      { a: 0, b: 0.4, w: 'Xin' }, { a: 0.4, b: 0.8, w: 'chào' },
      { a: 0.9, b: 1.3, w: 'ờ,' },
      { a: 1.35, b: 1.7, w: 'hôm' }, // hở 1.7 → 2.6 có tiếng (không im) ⇒ ngập
      { a: 2.6, b: 3, w: 'nay' }, // hở 3 → 4 nhưng im cả ⇒ không cắt (để cắt khoảng lặng lo)
      { a: 4, b: 4.4, w: 'học' },
    ];
    expect(timTuDem(tu, [{ a: 3, b: 4 }])).toEqual([
      { a: 0.9, b: 1.3, ly: 'tu' },
      { a: 1.85, b: 2.5, ly: 'ngap' },
    ]);
  });
  it('từ đệm sát khoảng hở ⇒ gộp một đoạn', () => {
    const tu = [{ a: 0, b: 0.5, w: 'một' }, { a: 0.5, b: 0.9, w: 'ừm' }, { a: 1.5, b: 2, w: 'hai' }];
    expect(timTuDem(tu, [])).toEqual([{ a: 0.5, b: 1.4, ly: 'tu' }]);
  });
  it('khoảng hở chỉ có đuôi từ / hơi thở (nhỏ hơn mức nói) ⇒ KHÔNG cắt', () => {
    // Đo thật 15/12: "Docker," Whisper ghi tới 0,3 nhưng tiếng thật kéo tới 0,5; 0,5–0,8 chỉ còn −43 dB.
    const tu = [{ a: 0, b: 0.3, w: 'Docker,' }, { a: 0.82, b: 1, w: 'công' }];
    expect(timTuDem(tu, [{ a: 0.3, b: 0.4 }, { a: 0.5, b: 0.8 }])).toEqual([]);
  });
});
