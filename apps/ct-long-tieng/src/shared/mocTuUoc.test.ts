import { describe, expect, it } from 'vitest';
import { soAmTiet, uocMocTuTuCau } from './mocTuUoc';
import { docSrt } from './srt';
import { banLoi, khoangCat, timCum, type TuLoi } from './suaTheoLoi';

/** 6 câu đầu của "Docker in 100 Seconds.vi.srt" — phụ đề DỊCH theo câu của mục lồng tiếng (không có .tu.json). */
const SRT_DOCKER = `1
00:00:00,000 --> 00:00:05,060
Docker, công cụ đóng gói phần mềm thành container chạy ổn định ở mọi môi trường.

2
00:00:05,453 --> 00:00:07,706
Container là gì, vì sao cần?

3
00:00:08,005 --> 00:00:11,356
Giả sử bạn viết app COBOL chạy trên bản Linux lạ.

4
00:00:11,754 --> 00:00:15,192
Muốn chia sẻ với bạn, nhưng anh ấy có hệ thống hoàn toàn khác.

5
00:00:15,489 --> 00:00:19,339
Vấn đề: làm sao tái tạo môi trường phần mềm cần trên mọi máy?

6
00:00:19,719 --> 00:00:26,346
Một cách đóng gói app là máy ảo, phần cứng được mô phỏng, rồi cài OS và dependencies cần thiết.
`;

describe('soAmTiet', () => {
  it('tiếng Việt: một chữ = một âm tiết (kể cả nguyên âm ghép)', () => {
    for (const w of ['nguyên', 'trường.', 'hiệu', 'đóng', 'gì,', 'ta']) expect(soAmTiet(w)).toBe(1);
  });
  it('tiếng Anh: theo cụm nguyên âm; viết tắt in hoa đọc từng chữ; số theo chữ số; dấu câu trơn = 0', () => {
    expect(soAmTiet('container')).toBe(3);
    expect(soAmTiet('Docker,')).toBe(2);
    expect(soAmTiet('dependencies')).toBeGreaterThanOrEqual(4);
    expect(soAmTiet('OS')).toBe(2);
    expect(soAmTiet('API')).toBe(3);
    expect(soAmTiet('100')).toBe(3);
    expect(soAmTiet('—')).toBe(0);
  });
});

describe('uocMocTuTuCau (LOI043: mục chỉ có .srt theo câu)', () => {
  const cau = docSrt(SRT_DOCKER);
  const tu = uocMocTuTuCau(cau);

  it('mọi chữ của phụ đề đều có mốc, nằm trong đúng câu, tăng dần, chữ cuối khớp mép cuối câu', () => {
    const soChu = cau.reduce((s, c) => s + c.chu.split(/\s+/).filter(Boolean).length, 0);
    expect(tu.length).toBe(soChu);
    for (let i = 1; i < tu.length; i += 1) expect(tu[i].a).toBeGreaterThanOrEqual(tu[i - 1].b - 1e-9);
    for (const c of cau) {
      const trong = tu.filter((x) => x.a >= c.batDau - 1e-6 && x.b <= c.ketThuc + 1e-6);
      expect(trong.length).toBe(c.chu.split(/\s+/).filter(Boolean).length);
      expect(trong[0].a).toBeCloseTo(c.batDau, 3);
      expect(trong[trong.length - 1].b).toBeCloseTo(c.ketThuc, 3);
    }
  });

  it('chia theo âm tiết + nghỉ sau dấu phẩy: "container" (3 âm tiết) dài hơn "công" (1); có quãng nghỉ sau "Docker,"', () => {
    const c1 = tu.filter((x) => x.b <= 5.06 + 1e-6);
    const dai = (w: string) => { const x = c1.find((y) => y.w.trim() === w)!; return x.b - x.a; };
    expect(dai('container')).toBeCloseTo(dai('công') * 3, 2);
    expect(c1[1].a - c1[0].b).toBeGreaterThan(0.05);
  });

  it('dạng như Whisper (dấu cách đầu) ⇒ bảng lời không đánh dấu dính, tìm cụm được', () => {
    const b = banLoi([{ id: 'c1', nguon: '', a: 0, b: 30, amLuong: 1, tat: false }] as never, () => tu);
    expect(b.tu.length).toBe(tu.length);
    expect(b.tu.some((x) => x.dinh)).toBe(false);
    expect(timCum(b.tu, 'máy ảo').length).toBe(1);
  });

  it('câu rỗng / độ dài ≤ 0 bị bỏ; chữ chỉ có dấu câu dính vào chữ trước', () => {
    expect(uocMocTuTuCau([{ batDau: 3, ketThuc: 3, chu: 'a b' }, { batDau: 4, ketThuc: 5, chu: '  ' }])).toEqual([]);
    const r = uocMocTuTuCau([{ batDau: 0, ketThuc: 2, chu: 'xin chào — bạn' }]);
    expect(r.map((x) => x.w)).toEqual([' xin', ' chào —', ' bạn']);
  });
});

describe('khoangCat với mốc ƯỚC LƯỢNG (lechMoc)', () => {
  // Ba từ ước lượng liền nhau [0,1) [1,2) [2,3); lặng THẬT ở 0,56–0,68 s và 2,40–2,52 s (mốc ước lượng lệch ~0,4 s).
  const tu: TuLoi[] = [0, 1, 2].map((i) => ({ i, a: i, b: i + 1, w: ` t${i}`, nguon: '', na: i, nb: i + 1 }));
  const nang = (T: number) => ((T >= 0.56 && T <= 0.68) || (T >= 2.4 && T <= 2.52) ? 2 : 200);
  it('mặc định (±0,25 s như Whisper) không với tới lặng thật; lechMoc 0,5 ⇒ mép cắt rơi vào lặng thật', () => {
    const md = khoangCat(tu, 1, 1, 4, { nang })!;
    expect(md[0]).toBeGreaterThanOrEqual(0.75 - 1e-6);
    const u = khoangCat(tu, 1, 1, 4, { nang, lechMoc: 0.5 })!;
    expect(u[0]).toBeGreaterThanOrEqual(0.56 - 1e-6);
    expect(u[0]).toBeLessThanOrEqual(0.7);
    expect(u[1]).toBeGreaterThanOrEqual(2.4 - 1e-6);
    expect(u[1]).toBeLessThanOrEqual(2.54);
  });
});
