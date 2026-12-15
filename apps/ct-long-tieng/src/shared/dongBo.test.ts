import { describe, expect, it } from 'vitest';
import { doanGocMay, duongBaoKhoiAm, fft, khopDuong, khopSong, moTaLech, TAN_SO_DONG_BO } from './dongBo';
import type { Clip } from './duAn';

const SR = TAN_SO_DONG_BO;

/** PRNG tất định (mulberry32). */
function ngauNhien(hat: number): () => number {
  let a = hat >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** "Tiếng nói" giả `giay` giây: âm tiết 80–300 ms (ồn lọc + hoạ âm có cao độ), nghỉ 50–600 ms. Hàm theo thời gian liên tục. */
function giongGia(giay: number, hat: number): (t: number) => number {
  const r = ngauNhien(hat);
  const am: Array<{ a: number; b: number; f0: number; bien: number; pha: number }> = [];
  let t = 0.3;
  while (t < giay) {
    const dai = 0.08 + r() * 0.22;
    am.push({ a: t, b: t + dai, f0: 110 + r() * 140, bien: 0.2 + r() * 0.6, pha: r() * 6.28 });
    t += dai + 0.05 + r() * (r() < 0.15 ? 0.9 : 0.25);
  }
  // Ồn tất định theo chỉ số mẫu ở 48 kHz (để lấy mẫu lại vẫn là cùng một "tiếng").
  const SRG = 48000;
  const on = new Float32Array(Math.ceil(giay * SRG) + 10);
  const r2 = ngauNhien(hat * 7 + 1);
  let lp = 0;
  for (let i = 0; i < on.length; i += 1) { const w = r2() * 2 - 1; lp = 0.6 * lp + 0.4 * w; on[i] = w - lp; }
  return (tt: number) => {
    // tìm âm tiết chứa tt (nhị phân)
    let lo = 0; let hi = am.length - 1; let k = -1;
    while (lo <= hi) { const m = (lo + hi) >> 1; if (am[m].a <= tt) { k = m; lo = m + 1; } else hi = m - 1; }
    if (k < 0 || tt >= am[k].b) return 0;
    const s = am[k];
    const u = (tt - s.a) / (s.b - s.a);
    const bao = Math.sin(Math.PI * u) ** 0.6 * s.bien;
    let v = 0;
    for (let h = 1; h <= 6; h += 1) v += Math.sin(2 * Math.PI * s.f0 * h * tt + s.pha * h) / h;
    const i = Math.min(on.length - 1, Math.max(0, Math.round(tt * SRG)));
    return bao * (0.6 * v + 0.5 * on[i]);
  };
}

/** Lấy mẫu "máy ghi": giây thứ τ của tệp nghe thấy cảnh ở giây (τ − batDau) / toc. */
function ghi(f: (t: number) => number, dai: number, batDau: number, toc = 1): Float32Array {
  const x = new Float32Array(Math.round(dai * SR));
  for (let i = 0; i < x.length; i += 1) { const canh = (i / SR - batDau) / toc; x[i] = canh >= 0 ? f(canh) : 0; }
  return x;
}

/** "Mic khác": lọc thông thấp một cực + nén mềm + ồn nền SNR ~ `snrDb`. */
function micKhac(x: Float32Array, hat: number, snrDb = 15): Float32Array {
  const r = ngauNhien(hat);
  let p = 0;
  for (let i = 0; i < x.length; i += 1) p += x[i] * x[i];
  const bienOn = Math.sqrt(p / x.length) / 10 ** (snrDb / 20) * Math.sqrt(3);
  const y = new Float32Array(x.length);
  let lp = 0; let hp = 0; let truoc = 0;
  for (let i = 0; i < x.length; i += 1) {
    lp = 0.55 * lp + 0.45 * x[i];
    hp = 0.97 * (hp + lp - truoc); truoc = lp;
    y[i] = Math.tanh(2.5 * hp) * 0.4 + (r() * 2 - 1) * bienOn;
  }
  return y;
}

describe('dongBo — FFT + đường bao', () => {
  it('FFT xuôi rồi ngược ra lại tín hiệu', () => {
    const re = Float64Array.from({ length: 64 }, (_, i) => Math.sin(i) + (i % 5));
    const im = new Float64Array(64);
    const goc = [...re];
    fft(re, im); fft(re, im, true);
    re.forEach((v, i) => expect(v / 64).toBeCloseTo(goc[i], 9));
  });
  it('đường bao khởi âm có đỉnh ở chỗ âm bật lên, 100 khung/s', () => {
    const x = new Float32Array(SR * 2);
    for (let i = SR; i < SR + 800; i += 1) x[i] = Math.sin(i * 0.3);
    const o = duongBaoKhoiAm(x, SR);
    expect(o.length).toBe(199);
    const k = o.indexOf(Math.max(...o));
    expect(Math.abs(k - 99)).toBeLessThanOrEqual(1);
  });
  it('khớp đường thẳng bỏ điểm lạc, ra độ dốc', () => {
    const ds = Array.from({ length: 20 }, (_, i) => ({ t: i * 10, L: 1.5 + 0.0003 * i * 10 }));
    ds[3].L += 0.5; ds[11].L -= 0.2;
    const k = khopDuong(ds);
    expect(k.c).toBeCloseTo(1.5, 6);
    expect(k.d).toBeCloseTo(0.0003, 8);
    expect(k.khop).toHaveLength(18);
  });
});

describe('dongBo — khopSong', () => {
  it('cùng tiếng, lệch 3,217 s: sai < 2 ms, tin cậy cao', () => {
    const f = giongGia(70, 1);
    const a = ghi(f, 60, 0);
    const b = ghi(f, 66, 3.217);
    const k = khopSong(a, b, SR);
    expect(Math.abs(k.lech - 3.217) * 1000).toBeLessThan(2);
    expect(k.toc).toBe(1);
    expect(k.muc).toBe('cao');
  });
  it('mic khác (EQ + nén + ồn) và B bắt đầu MUỘN hơn: lệch âm, sai < 5 ms', () => {
    const f = giongGia(80, 2);
    const a = micKhac(ghi(f, 70, 5), 9, 12); // điện thoại: tiếng xấu, ghi từ giây 5 của cảnh... (cảnh bắt đầu ở giây 5 của A)
    const b = ghi(f, 60, 0.4);
    const k = khopSong(a, b, SR);
    // giây t của A nghe cảnh ở t − 5 ⇒ B nghe cảnh đó ở (t − 5) + 0,4.
    expect(Math.abs(k.lech - (-4.6)) * 1000).toBeLessThan(5);
    expect(k.tinCay).toBeGreaterThan(0.6);
  });
  it('trôi nhịp 0,03 % trên 4 phút: phát hiện và bù, sai mọi chỗ < 5 ms', () => {
    const f = giongGia(260, 3);
    const a = ghi(f, 240, 0);
    const b = micKhac(ghi(f, 250, 1.75, 1.0003), 4, 18);
    const k = khopSong(a, b, SR);
    expect(k.coTroi).toBe(true);
    expect(Math.abs(k.troiPpm - 300)).toBeLessThan(30);
    for (const t of [10, 120, 230]) expect(Math.abs((k.lech + k.toc * t) - (1.75 + 1.0003 * t)) * 1000).toBeLessThan(5);
  });
  it('hai tiếng KHÔNG liên quan ⇒ tin cậy thấp', () => {
    const a = ghi(giongGia(60, 5), 60, 0);
    const b = ghi(giongGia(60, 6), 60, 0);
    const k = khopSong(a, b, SR);
    expect(k.muc).toBe('thap');
  });
  it('lệch lớn (−7 phút) vẫn tìm ra', () => {
    const f = giongGia(520, 8);
    const a = ghi(f, 500, 430); // A bật sau cảnh 430 s... A ghi từ trước, cảnh ở giây 430 của A
    const b = ghi(f, 60, 0);
    const k = khopSong(a, b, SR);
    expect(Math.abs(k.lech - (-430)) * 1000).toBeLessThan(5);
  });
});

describe('dongBo — góc máy', () => {
  const c = (id: string, nguon: string, a: number, b: number, x: Partial<Clip> = {}): Clip => ({ id, nguon, a, b, amLuong: 1, tat: false, ...x });
  it('mỗi clip của nguồn A ⇒ một khúc B đúng giờ; bỏ clip đổi tốc độ; kẹp phần B chưa ghi', () => {
    const chuoi = [c('c1', '', 0, 10), c('c2', 'x', 0, 5), c('c3', '', 20, 30), c('c4', '', 40, 42, { toc: 2 })];
    const r = doanGocMay(chuoi, '', { lech: -2, toc: 1 });
    expect(r.doan).toEqual([{ a: 0, b: 8, batDau: 2 }, { a: 18, b: 28, batDau: 15 }]);
    expect(r.boQua).toEqual(['c4: clip đổi tốc độ']);
  });
  it('trôi nhịp ⇒ chia khúc ≤ 30 s neo giữa', () => {
    const r = doanGocMay([c('c1', '', 0, 100)], '', { lech: 1, toc: 1.0005 });
    expect(r.doan).toHaveLength(4);
    expect(r.doan[1].batDau).toBe(30);
    expect(r.doan[1].a).toBeCloseTo(1 + 1.0005 * 45 - 15, 6);
  });
  it('mô tả lệch', () => {
    expect(moTaLech(1.2345)).toBe('bắt đầu ghi sớm hơn 1,235 s');
    expect(moTaLech(-0.04)).toBe('bắt đầu ghi muộn hơn 40 ms');
  });
});

describe('dongBo — lệnh dongBoTieng / themGocMay', async () => {
  const { apDung } = await import('./lenh');
  const { duAnMoi, chuanHoaDuAn } = await import('./duAn');
  const d0 = duAnMoi(60);
  it('thay tiếng nguồn video chính bằng mục mic, bỏ được, qua chuẩn hoá vẫn giữ', () => {
    const r = apDung(d0, { loai: 'dongBoTieng', nguon: '', muc: '2026-12-15 mic', lech: -1.25, toc: 1.0003 });
    expect(r.loi).toBeUndefined();
    expect(r.duAn.tiengThay).toEqual([{ nguon: '', muc: '2026-12-15 mic', lech: -1.25, toc: 1.0003 }]);
    expect(chuanHoaDuAn(JSON.parse(JSON.stringify(r.duAn))).tiengThay).toEqual(r.duAn.tiengThay);
    const r2 = apDung(r.duAn, { loai: 'dongBoTieng', nguon: '', muc: '2026-12-15 mic', lech: 2 });
    expect(r2.duAn.tiengThay).toHaveLength(1);
    expect(r2.duAn.tiengThay![0].lech).toBe(2);
    const bo = apDung(r2.duAn, { loai: 'dongBoTieng', nguon: '', muc: null });
    expect(bo.duAn.tiengThay).toBeUndefined();
    expect(apDung(d0, { loai: 'dongBoTieng', nguon: 'khong-co', muc: 'x' }).loi).toMatch(/không có clip/);
    expect(apDung(d0, { loai: 'dongBoTieng', nguon: '', muc: '../x' }).loi).toBeTruthy();
    expect(chuanHoaDuAn({ ...d0, tiengThay: [{ nguon: '', muc: '', lech: 0, toc: 1 }] }).tiengThay).toBeUndefined();
  });
  it('thêm góc máy = video phủ đúng giờ, tiếng tắt, một lệnh', () => {
    const r = apDung(d0, { loai: 'themGocMay', nguon: '', muc: 'goc2', lech: 3, thoiLuongMuc: 50 });
    expect(r.loi).toBeUndefined();
    expect(r.duAn.videoPhu.map((v) => [v.nguon, v.a, v.b, v.batDau, v.amLuong])).toEqual([['goc2', 3, 50, 0, 0]]);
    expect(apDung(d0, { loai: 'themGocMay', nguon: '', muc: 'goc2', lech: 100, thoiLuongMuc: 50 }).loi).toMatch(/Không có đoạn/);
  });
});

describe('dongBo — bản xuất phát tiếng thay', async () => {
  const { anhXaTiengThay, dungLenhXuat } = await import('./lenhXuat');
  const goc = {
    clip: [{ tep: '/v/phone.mov', a: 10, b: 20, coAm: true, amLuong: 1, vua: { kieu: 'gian' as const }, tepAm: '/v/mic.wav', amLech: -1.5, amToc: 1.0003 }],
    amPhu: [], rong: 1280, cao: 720, fps: 30, coTieng: true, dsPhu: null, phuDeMem: [], maHoa: 'libx264' as const, chatLuong: '720p' as const, ra: '/v/x.mp4.part',
  };
  it('ánh xạ: tua tới lech + toc·a, đọc toc·(b−a), atempo = toc', () => {
    const ax = anhXaTiengThay(goc.clip[0]);
    expect(ax.ss).toBeCloseTo(-1.5 + 1.0003 * 10, 6);
    expect(ax.t).toBeCloseTo(1.0003 * 10 + 0.05, 6);
    expect(ax.loc).toBe('atempo=1.0003000,');
    // Mic bắt đầu ghi SAU đầu clip ⇒ tua 0, chèn im bằng adelay.
    const muon = anhXaTiengThay({ a: 0, b: 10, amLech: -0.25 });
    expect(muon).toEqual({ ss: 0, t: 9.8, loc: 'adelay=250:all=1,' });
    // Tiếng tách thường: y như cũ.
    expect(anhXaTiengThay({ a: 3, b: 5 })).toEqual({ ss: 3, t: 2, loc: '' });
  });
  it('lệnh ffmpeg: đầu vào mic đã tua + chuỗi lọc có atempo, tiếng camera không dùng', () => {
    const a = dungLenhXuat(goc);
    const i = a.indexOf('/v/mic.wav');
    expect(a.slice(i - 5, i + 1)).toEqual(['-ss', '8.503', '-t', '10.053', '-i', '/v/mic.wav']);
    const l = a[a.indexOf('-filter_complex') + 1];
    expect(l).toContain('[1:a]aresample=48000,aformat=channel_layouts=stereo,atempo=1.0003000,volume=1,apad,atrim=duration=10');
    expect(l).not.toContain('[0:a]');
  });
});
