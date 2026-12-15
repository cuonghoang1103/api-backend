import { describe, expect, it } from 'vitest';
import { clipTimestamps, locCauBia, rmsKhung, vungAm, type DoanWhisper, type VungAm } from './locLoiBia';

const SR = 16000;
/** Tiếng thử: mỗi đoạn [giây, kiểu] — 'noi' = tiếng ngắt quãng ~4 nhịp/giây (giống âm tiết), 'nhac' = sóng đều, 'im' = ồn rất nhỏ. */
function tao(ds: Array<[number, 'noi' | 'nhac' | 'im']>): Float32Array {
  const tong = ds.reduce((s, [d]) => s + d, 0);
  const a = new Float32Array(Math.round(tong * SR));
  let i = 0;
  let hat = 1;
  for (const [d, k] of ds) {
    for (let j = 0; j < Math.round(d * SR); j += 1, i += 1) {
      const t = i / SR;
      hat = (hat * 16807) % 2147483647;
      const on = (hat / 2147483647 - 0.5) * 0.002;
      if (k === 'im') a[i] = on;
      else if (k === 'nhac') a[i] = 0.3 * Math.sin(2 * Math.PI * 220 * t) + on;
      else a[i] = (Math.sin(2 * Math.PI * 4 * t) > 0 ? 0.4 : 0.01) * Math.sin(2 * Math.PI * 180 * t) + on;
    }
  }
  return a;
}

describe('VAD năng lượng — vùng có tiếng', () => {
  it('lời nói / im / nhạc / lời nói ⇒ hai vùng nói + một vùng nhạc, chỗ im bị bỏ', () => {
    const { vung } = vungAm(rmsKhung(tao([[5, 'noi'], [4, 'im'], [6, 'nhac'], [5, 'noi']]), SR));
    expect(vung.map((v) => v.loai)).toEqual(['noi', 'nhac', 'noi']);
    expect(vung[0].a).toBe(0);
    expect(vung[0].b).toBeGreaterThan(4.9);
    expect(vung[0].b).toBeLessThan(5.6);
    expect(vung[1].a).toBeGreaterThan(8.5);
    expect(vung[1].a).toBeLessThan(9.2);
    expect(vung[2].b).toBeCloseTo(20, 0);
    expect(clipTimestamps(vung).split(',')).toHaveLength(6);
  });
  it('im ngắn (< 1,5 s, ngắt hơi) không cắt vùng; toàn im ⇒ không vùng nào; to đều cả tệp ⇒ một vùng nhạc', () => {
    expect(vungAm(rmsKhung(tao([[3, 'noi'], [1, 'im'], [3, 'noi']]), SR)).vung).toHaveLength(1);
    expect(vungAm(rmsKhung(tao([[6, 'im']]), SR)).vung).toEqual([]);
    expect(vungAm(rmsKhung(tao([[6, 'nhac']]), SR)).vung).toEqual([{ a: 0, b: 6, loai: 'nhac' }]);
    expect(vungAm([]).vung).toEqual([]);
  });
});

const d = (start: number, end: number, text: string, x: Partial<DoanWhisper> = {}): DoanWhisper => ({ start, end, text, avg_logprob: -0.15, no_speech_prob: 0, compression_ratio: 1.1, ...x });

describe('Lọc câu Whisper bịa', () => {
  const VUNG: VungAm[] = [{ a: 0, b: 12.3, loai: 'noi' }, { a: 19.7, b: 33.8, loai: 'nhac' }, { a: 33.8, b: 44.3, loai: 'noi' }];
  it('đo thật trên clip thử (lời nói + im + nhạc + lời nói): giữ lời thật, bỏ mẫu bịa kinh điển', () => {
    const r = locCauBia([
      d(0, 2.08, ' chạy hệ điều hành riêng'),
      d(9.68, 11.96, ' phần cứng, Container chỉ ảo hóa'),
      d(32.84, 33.38, ' Hãy subscribe cho kênh Ghiền Mì Gõ Để không bỏ lỡ những video hấp dẫn', { avg_logprob: -0.07 }),
      d(33.84, 39, ' Docker, công cụ đóng gói phần mềm thành container chạy ổn định ở mọi môi trường.'),
    ], VUNG);
    expect(r.giu.map((x) => x.start)).toEqual([0, 9.68, 33.84]);
    expect(r.bo).toMatchObject([{ lyDo: 'mau-bia' }]);
  });
  it('các mẫu cứng (Việt / Anh / Trung) luôn bỏ, kể cả khi Whisper rất chắc', () => {
    for (const t of ['Hãy subscribe cho kênh La La School Để không bỏ lỡ những video hấp dẫn', 'Các bạn hãy đăng ký kênh để ủng hộ kênh của mình nhé.', 'Thanks for watching!', 'Subtitles by the Amara.org community', '请不吝点赞 订阅 转发']) {
      expect(locCauBia([d(1, 4, t)], VUNG).bo[0]?.lyDo).toBe('mau-bia');
    }
  });
  it('mẫu MỀM: lời kêu gọi thật của người làm YouTube (rõ, trong vùng nói, Whisper chắc) được GIỮ; ở chỗ nhạc / không chắc thì bỏ', () => {
    expect(locCauBia([d(1, 3.5, 'Nếu thích, hãy like, subscribe')], VUNG).giu).toHaveLength(1);
    expect(locCauBia([d(5, 6.5, 'Cảm ơn các bạn đã theo dõi')], VUNG).giu).toHaveLength(1);
    expect(locCauBia([d(22, 25, 'Cảm ơn các bạn đã theo dõi')], VUNG).bo[0].lyDo).toBe('mau-mem');
    expect(locCauBia([d(1, 1.6, 'Thank you.', { avg_logprob: -0.7 })], VUNG).bo[0].lyDo).toBe('mau-mem');
    expect(locCauBia([d(11.5, 13.5, 'Hmm', { avg_logprob: -0.9 })], VUNG).bo[0].lyDo).toBe('mau-mem');
  });
  it('câu rơi trọn vào chỗ im ⇒ bỏ; nói nhanh không tưởng ⇒ bỏ; trong nhạc mà không chắc ⇒ bỏ; nhạc mà rất chắc (lời hát rõ) ⇒ giữ', () => {
    expect(locCauBia([d(13, 18, 'một câu nào đó')], VUNG).bo[0].lyDo).toBe('im');
    expect(locCauBia([d(1, 1.5, 'Cảm ơn các bạn đã theo dõi và hẹn gặp lại lần sau')], VUNG).bo[0].lyDo).toBe('nhanh-qua');
    expect(locCauBia([d(22, 26, 'trời hôm nay đẹp quá', { avg_logprob: -0.6 })], VUNG).bo[0].lyDo).toBe('nhac');
    expect(locCauBia([d(22, 26, 'trời hôm nay đẹp quá', { avg_logprob: -0.1, words: [{ a: 22, b: 23, w: 'trời', p: 0.95 }] })], VUNG).giu).toHaveLength(1);
  });
  it('không lời (no_speech cao + logprob thấp), lặp nén cao, câu lặp liền nhau ⇒ bỏ; không có vùng ⇒ bỏ qua luật dựa trên vùng', () => {
    expect(locCauBia([d(1, 4, 'abc def', { no_speech_prob: 0.8, avg_logprob: -0.9 })], VUNG).bo[0].lyDo).toBe('khong-loi');
    expect(locCauBia([d(1, 4, 'a a a a a a', { compression_ratio: 3 })], VUNG).bo[0].lyDo).toBe('lap');
    expect(locCauBia([d(1, 3, 'Container là gì'), d(3.2, 5, 'Container là gì?')], VUNG).bo[0].lyDo).toBe('lap');
    expect(locCauBia([d(13, 18, 'một câu nào đó')]).giu).toHaveLength(1);
  });
});

describe('Lọc câu bịa — chữ vô nghĩa khi Whisper đoán mò (đo thật: nhạc + ngôn ngữ tự dò)', () => {
  it('logprob rất âm / xác suất từ rất thấp ⇒ bỏ; câu thật Whisper chắc ⇒ giữ', () => {
    const w = (p: number) => [{ a: 1, b: 2, w: 'x', p }];
    expect(locCauBia([d(1, 4, 'Ten adventures contest ransomademkal sans', { avg_logprob: -8.1, words: w(0.00002) })]).bo[0].lyDo).toBe('tin-thap');
    expect(locCauBia([d(1, 2, 'I see you soon.', { avg_logprob: -0.89, words: w(0.305) })]).bo[0].lyDo).toBe('tin-thap');
    expect(locCauBia([d(1, 2, 'Yeah.', { avg_logprob: -0.77, words: w(0.046) })]).bo[0].lyDo).toBe('tin-thap');
    expect(locCauBia([d(1, 2, 'you', { avg_logprob: -0.92, words: w(0.33) })]).bo).toHaveLength(1);
    expect(locCauBia([d(1, 3, 'nên thường cồng kênh và chậm.', { avg_logprob: -0.14, words: w(0.84) })]).giu).toHaveLength(1);
  });
});
