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
    const { ler } = vungAm(rmsKhung(tao([[5, 'noi'], [4, 'im'], [6, 'nhac'], [5, 'noi']]), SR));
    expect(ler).toHaveLength(20);
    expect(Math.min(...ler.slice(0, 4))).toBeGreaterThan(0.3);
    expect(ler[6]).toBe(-1);
    expect(Math.max(...ler.slice(10, 14))).toBeLessThan(0.1);
  });
  it('im ngắn (< 1,5 s, ngắt hơi) không cắt vùng; toàn im ⇒ không vùng nào; to đều cả tệp ⇒ một vùng nhạc', () => {
    expect(vungAm(rmsKhung(tao([[3, 'noi'], [1, 'im'], [3, 'noi']]), SR)).vung).toHaveLength(1);
    expect(vungAm(rmsKhung(tao([[6, 'im']]), SR)).vung).toEqual([]);
    expect(vungAm(rmsKhung(tao([[6, 'nhac']]), SR)).vung).toEqual([{ a: 0, b: 6, loai: 'nhac' }]);
    expect(vungAm([]).vung).toEqual([]);
  });
});

/** LER từng ô 1 s của lời nói thật (đo: 0,15–0,5) suốt 45 s. */
const LER_NOI = Array.from({ length: 45 }, (_, i) => [0.3, 0.42, 0.21, 0.36][i % 4]);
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
    expect(r.bo).toHaveLength(1);
  });
  it('mẫu chữ KHÔNG tự quyết: câu khớp mẫu nằm trên lời nói rõ, Whisper chắc ⇒ GIỮ (người thật vẫn nói vậy)', () => {
    for (const t of ['Thank you for watching, and see you next time.', 'Thanks for watching!', 'Nếu thích, hãy like, subscribe', 'Cảm ơn các bạn đã theo dõi', 'Nhớ đăng ký kênh để ủng hộ kênh của mình nhé.']) {
      expect(locCauBia([d(1, 4, t)], VUNG, LER_NOI).giu, t).toHaveLength(1);
    }
  });
  it('"Thank you for watching…" thật trên vùng có giọng ⇒ giữ; cùng câu đó trên đoạn im ⇒ bỏ', () => {
    const cau = 'Thank you for watching, and see you next time.';
    expect(locCauBia([d(1, 4, cau)], VUNG, LER_NOI).giu).toHaveLength(1);
    expect(locCauBia([d(13, 17, cau)], VUNG, LER_NOI).bo[0].lyDo).toBe('im');
  });
  it('mẫu chữ + một tín hiệu yếu (tiếng đều như nhạc, vùng nhạc, Whisper không chắc) ⇒ bỏ — kể cả khi Whisper rất chắc chữ', () => {
    // Đo thật: "Hãy subscribe cho kênh Ghiền Mì Gõ…" trên nhạc có trống (VAD gọi là "noi") với logprob −0,11, p 0,95.
    const ghien = 'Hãy subscribe cho kênh Ghiền Mì Gõ Để không bỏ lỡ những video hấp dẫn';
    expect(locCauBia([d(0, 3.2, ghien, { avg_logprob: -0.11, words: [{ a: 0, b: 1, w: 'Hãy', p: 0.95 }] })], [{ a: 0, b: 4, loai: 'noi' }], [0.12, 0, 0.12, 0.03]).bo[0].lyDo).toBe('mau-bia');
    expect(locCauBia([d(22, 25, 'Cảm ơn các bạn đã theo dõi')], VUNG).bo[0].lyDo).toBe('mau-bia');
    expect(locCauBia([d(1, 1.6, 'Thank you.', { avg_logprob: -0.7 })], VUNG).bo).toHaveLength(1);
    expect(locCauBia([d(11.5, 13.5, 'Hmm', { avg_logprob: -0.9 })], VUNG).bo).toHaveLength(1);
    // Lượt 2: cùng câu mẫu, một bản trên tiếng gần-lời (LER 0,22, Whisper chắc) nhưng bản sao khác trong tệp đã rơi vào chỗ im ⇒ bỏ cả hai.
    const haiBan = locCauBia(
      [d(1, 3, ghien), d(55.16, 58.92, ghien, { avg_logprob: -0.14, words: [{ a: 55.2, b: 55.6, w: 'Hãy', p: 0.97 }] })],
      [{ a: 55.26, b: 59.37, loai: 'noi' }],
      [...Array(55).fill(-1), -1, 0.33, 0.12, 0.21],
    );
    expect(haiBan.giu).toHaveLength(0);
    expect(haiBan.bo.map((x) => x.lyDo)).toEqual(['im', 'mau-bia']);
    // Câu thật "Thank you for watching" nói MỘT lần trên tiếng có lời vẫn giữ dù một câu bịa KHÁC trong tệp bị bỏ.
    const thank = 'Thank you for watching, and see you next time.';
    expect(locCauBia([d(1, 3, ghien), d(20, 23, thank, { avg_logprob: -0.2 })], [{ a: 19.5, b: 24, loai: 'noi' }], [...Array(19).fill(-1), 0.3, 0.42, 0.21, 0.36, 0.3]).giu.map((x) => x.text)).toEqual([thank]);
    // Ồn phố (selfie đo thật: LER 0,09–0,18) — không phải nhạc, VAD gọi là "noi", Whisper chắc ⇒ mẫu + tiếng gần đều ⇒ bỏ.
    expect(locCauBia([d(0, 4.38, ghien, { avg_logprob: -0.1, words: [{ a: 0, b: 1, w: 'Hãy', p: 0.96 }] })], [{ a: 0, b: 5.46, loai: 'noi' }], [0.09, 0.18, 0.18, 0.09, 0.15]).bo[0].lyDo).toBe('mau-bia');
    // Cùng câu Ghiền Mì Gõ nhưng âm thanh là lời nói ngắt quãng rõ ⇒ không có bằng chứng ⇒ giữ (không đoán theo chữ).
    expect(locCauBia([d(0, 3.2, ghien)], [{ a: 0, b: 4, loai: 'noi' }], [0.3, 0.35, 0.4, 0.3]).giu).toHaveLength(1);
  });
  it('tiếng đều (LER rất thấp) mà Whisper không chắc ⇒ bỏ dù không khớp mẫu; Whisper rất chắc ⇒ giữ', () => {
    expect(locCauBia([d(1, 4, 'trời hôm nay đẹp quá', { avg_logprob: -0.4 })], VUNG, [0, 0.02, 0.03, 0.05, 0]).bo[0].lyDo).toBe('nhac');
    expect(locCauBia([d(1, 4, 'trời hôm nay đẹp quá', { avg_logprob: -0.1, words: [{ a: 1, b: 2, w: 'trời', p: 0.95 }] })], VUNG, [0, 0.02, 0.03, 0.05, 0]).giu).toHaveLength(1);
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
