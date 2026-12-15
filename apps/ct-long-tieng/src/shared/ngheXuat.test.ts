import { describe, expect, it } from 'vitest';
import { baoTheoMau, buChuanHoa, buocBao, buTuDongMayNen, dB, doToTichHop, DUCK, giamNhac, khoaTron, khuOn, lufsCua, SoDoTo, tuDb } from './ngheXuat';

describe('nghe như bản xuất — lùi nhạc (sidechaincompress 0.02 / 8:1)', () => {
  it('dưới ngưỡng thì nhạc giữ nguyên', () => {
    expect(giamNhac(-60)).toBe(0);
    expect(giamNhac(-Infinity)).toBe(0);
    expect(giamNhac(DUCK.nguongDb - DUCK.goiDb / 2)).toBe(0);
  });
  it('lời ở mức thường (−20 dBFS) ⇒ nhạc lùi hơn 6 dB, đúng công thức (mức − ngưỡng)·(1 − 1/8)', () => {
    const g = giamNhac(-20);
    expect(g).toBeLessThan(-6);
    expect(g).toBeCloseTo(-(-20 - DUCK.nguongDb) * (1 - 1 / 8), 6);
  });
  it('đường cong liền ở hai mép gối và không bao giờ tăng nhạc', () => {
    const a = DUCK.nguongDb - DUCK.goiDb / 2;
    const b = DUCK.nguongDb + DUCK.goiDb / 2;
    expect(giamNhac(a + 1e-6)).toBeCloseTo(0, 4);
    expect(giamNhac(b - 1e-6)).toBeCloseTo(giamNhac(b + 1e-6), 4);
    let truoc = 0;
    for (let m = -60; m <= 0; m += 0.5) { const g = giamNhac(m); expect(g).toBeLessThanOrEqual(truoc + 1e-9); truoc = g; }
  });
  it('bao bám nhanh khi lời cất lên (≈ 5 ms), nhả chậm khi lời dứt (≈ 100 ms)', () => {
    let e = 0;
    for (let i = 0; i < 2; i += 1) e = buocBao(e, 0.01, 0.01);
    expect(e).toBeGreaterThan(0.0098);
    for (let i = 0; i < 10; i += 1) e = buocBao(e, 0, 0.01);
    // sau 100 ms còn ~1/e ⇒ nhạc chưa bật lại giữa hai tiếng
    expect(e).toBeGreaterThan(0.003);
    expect(e).toBeLessThan(0.0045);
  });
});

describe('nghe như bản xuất — bao từng mẫu (như ffmpeg)', () => {
  it('sóng sin: bao nằm giữa trung bình bình phương và đỉnh bình phương (thiên về đỉnh) ⇒ nhạc lùi sâu hơn dò theo khối', () => {
    const sr = 48000;
    const a = new Float32Array(sr / 2);
    for (let i = 0; i < a.length; i += 1) a[i] = 0.1 * Math.sin((2 * Math.PI * 200 * i) / sr);
    const e = baoTheoMau(0, a, 0, sr);
    expect(e).toBeGreaterThan(0.005 * 1.3); // trung bình bình phương = 0,005
    expect(e).toBeLessThan(0.01);           // đỉnh bình phương = 0,01
    expect(giamNhac(10 * Math.log10(e))).toBeLessThan(giamNhac(10 * Math.log10(0.005)));
  });
  it('chỉ xử lý phần mẫu mới (tu) và nhả về 0 khi lặng', () => {
    const a = new Float32Array(480).fill(0.2);
    expect(baoTheoMau(0, a, 480)).toBe(0);
    const e = baoTheoMau(0, a, 0);
    expect(e).toBeGreaterThan(0.03);
    const lang = new Float32Array(48000);
    expect(baoTheoMau(e, lang, 0)).toBeLessThan(e * 0.001);
  });
});

describe('nghe như bản xuất — khử ồn gần đúng', () => {
  it('lời (trên −40 dBFS) không bị đụng; ồn nền bị hạ tối đa 12 dB', () => {
    expect(khuOn(-20)).toBe(-0);
    expect(khuOn(-40)).toBe(-0);
    expect(khuOn(-46)).toBe(-6);
    expect(khuOn(-70)).toBe(-12);
    expect(khuOn(-Infinity)).toBe(-12);
  });
});

describe('nghe như bản xuất — độ to tích hợp + bù −14 LUFS', () => {
  const sin = (bienDb: number) => 2 * (tuDb(bienDb) ** 2 / 2); // hai kênh, sóng sin biên độ bienDb
  it('sin 1 kHz −23 dBFS hai kênh ⇒ ≈ −23 LUFS (mốc của BS.1770; lọc K gần phẳng ở 1 kHz)', () => {
    expect(lufsCua(sin(-23))).toBeCloseTo(-23.69, 2);
    expect(doToTichHop(new Array(20).fill(sin(-20)))).toBeCloseTo(lufsCua(sin(-20)), 6);
  });
  it('cổng: khoảng lặng không kéo độ to xuống', () => {
    const noi = sin(-20);
    const lang = sin(-80);
    const l = doToTichHop([...new Array(10).fill(noi), ...new Array(30).fill(lang)]);
    expect(l).toBeCloseTo(lufsCua(noi), 3);
    expect(doToTichHop(new Array(5).fill(lang))).toBeNull();
    expect(doToTichHop([])).toBeNull();
  });
  it('cổng tương đối bỏ khối thấp hơn trung bình 10 LU', () => {
    const l = doToTichHop([sin(-10), sin(-10), sin(-30), sin(-30)]);
    expect(l).toBeCloseTo(lufsCua(sin(-10)), 3);
  });
  it('sổ theo giây dựng: nghe lại không cộng dồn; khối 400 ms cần đủ 4 ô liền nhau', () => {
    const s = new SoDoTo(0.1);
    for (let i = 0; i < 10; i += 1) s.ghi(i * 0.1, sin(-20));
    for (let i = 0; i < 10; i += 1) s.ghi(i * 0.1, sin(-20));
    expect(s.daNghe).toBeCloseTo(1, 6);
    expect(s.khoi().length).toBe(7);
    s.ghi(5, sin(-3)); // một ô lẻ, không đủ 400 ms ⇒ chưa tính
    expect(s.tichHop()).toBeCloseTo(lufsCua(sin(-20)), 3);
    s.xoa();
    expect(s.tichHop()).toBeNull();
  });
  it('bù về −14 LUFS, có giới hạn, chưa đo thì dùng số lần trước hoặc 0', () => {
    expect(buChuanHoa(-20)).toBeCloseTo(6, 6);
    expect(buChuanHoa(-10)).toBeCloseTo(-4, 6);
    expect(buChuanHoa(-60)).toBe(24);
    expect(buChuanHoa(null)).toBe(0);
    expect(buChuanHoa(null, -18)).toBeCloseTo(4, 6);
    expect(buChuanHoa(-20, -18)).toBeCloseTo(6, 6);
  });
  it('trừ đúng phần nút nén WebAudio tự bù', () => {
    // bộ chặn −2 dB / 20:1: mức ra ở 0 dBFS là −1,9 dB ⇒ tự bù 1,14 dB
    expect(buTuDongMayNen(-2, 20)).toBeCloseTo(1.14, 2);
    expect(buTuDongMayNen(-20, 3)).toBeCloseTo(8, 6);
    expect(dB(tuDb(-7.5))).toBeCloseTo(-7.5, 9);
  });
  it('khoá bản trộn đổi khi đổi âm lượng / nhạc, không đổi khi đổi thứ không liên quan tới tiếng', () => {
    const d = { amThanh: { ranh: 'vi', amLuong: 1 }, chuoi: [{ nguon: '', a: 0, b: 5, amLuong: 1, tat: false }], amPhu: [{ id: 'm', tep: 'a.mp3', batDau: 0, ketThuc: 5, a: 0, amLuong: 0.5, kieu: 'nhac' }] };
    const k = khoaTron(d);
    expect(khoaTron({ ...d, chuoi: [{ ...d.chuoi[0], chuyenDong: 'zoom-vao' } as never] })).toBe(k);
    expect(khoaTron({ ...d, amPhu: [{ ...d.amPhu[0], amLuong: 0.8 }] })).not.toBe(k);
    expect(khoaTron({ ...d, chuoi: [{ ...d.chuoi[0], tat: true }] })).not.toBe(k);
  });
});
