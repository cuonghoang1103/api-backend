/**
 * Kiểm ÂM THANH của bản xuất bằng số đo thật: dựng tệp thử có beep + chớp trắng cùng mốc, chạy đúng lệnh ffmpeg mà app
 * chạy (`dungLenhXuat`) rồi đo bản xuất — lệch hình–tiếng, mất tiếng ở chỗ nối, tốc độ/cao độ, ducking, vỡ tiếng, định dạng.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { dungLenhXuat, type AmPhuXuat, type ClipXuat, type ThamSoXuat } from '../shared/lenhXuat';
import { TAN, chayLenhXuat, dB, doDoTo, docDinhDang, docPcm, mocBeep, mocChop, mucTan, taoAm, taoVideoBeep, taoVideoNoi } from './doAm';

let tm = '';
const f = (ten: string) => path.join(tm, ten);
const HET_GIO = 120_000;

beforeAll(() => {
  tm = fs.mkdtempSync(path.join(os.tmpdir(), 'ctlt-kiem-am-'));
  taoVideoBeep(f('beep.mp4'), 12);
  taoVideoBeep(f('broll.mp4'), 6, TAN.broll, 0.3);
  taoVideoNoi(f('noi.mp4'), 10, [[3, 6]]);
  taoAm(f('nhac.wav'), 20, TAN.nhac, 0.25);
  taoAm(f('sfx.wav'), 0.5, TAN.sfx, 0.4);
}, HET_GIO);
afterAll(() => { if (tm) fs.rmSync(tm, { recursive: true, force: true }); });

const clip = (a: number, b: number, them: Partial<ClipXuat> = {}): ClipXuat => ({ tep: f('beep.mp4'), a, b, coAm: true, amLuong: 1, vua: { kieu: 'gian' }, thoiLuongNguon: 12, ...them });
const nhac = (them: Partial<AmPhuXuat> = {}): AmPhuXuat => ({ tep: f('nhac.wav'), a: 0, batDau: 0, dai: 10, lapLai: false, heSo: 1, moVao: 0, moRa: 0, kieu: 'nhac', ...them });
function xuat(ten: string, t: Partial<ThamSoXuat> & { clip: ClipXuat[] }): string {
  const ra = f(ten);
  chayLenhXuat(dungLenhXuat({ amPhu: [], rong: 320, cao: 180, fps: 30, coTieng: true, dsPhu: null, phuDeMem: [], maHoa: 'libx264', chatLuong: '720p', ra, ...t }));
  return ra;
}
/** Từng mốc mong đợi phải có đúng một beep, lệch không quá `saiSo` giây; trả độ lệch lớn nhất (ms). */
function khopMoc(thay: number[], mong: number[], saiSo: number): number {
  expect(thay.length, `số mốc thấy ${JSON.stringify(thay)} so với mong ${JSON.stringify(mong)}`).toBe(mong.length);
  let lon = 0;
  mong.forEach((m, i) => { const d = Math.abs(thay[i] - m); lon = Math.max(lon, d); expect(d, `mốc ${m}s thấy ở ${thay[i]}s`).toBeLessThanOrEqual(saiSo); });
  return lon * 1000;
}

describe('âm thanh bản xuất (đo thật bằng ffmpeg)', () => {
  it('định dạng AAC 48 kHz stereo; beep trùng chớp trắng (≤ 1 khung); tiếng dài bằng hình', () => {
    const ra = xuat('coban.mp4', { clip: [clip(0, 6)] });
    const dd = docDinhDang(ra);
    expect(dd.codec).toBe('aac');
    expect(dd.tanSo).toBe(48000);
    expect(dd.kenh).toBe('stereo');
    expect(Math.abs(dd.thoiLuong - dd.thoiLuongHinh)).toBeLessThan(0.05);
    const beep = mocBeep(docPcm(ra), TAN.giong);
    khopMoc(beep, [1, 2, 3, 4, 5], 0.015);
    const chop = mocChop(ra);
    khopMoc(chop, [1, 2, 3, 4, 5], 0.034);
    beep.forEach((b, i) => expect(Math.abs(b - chop[i]) * 1000, `lệch hình–tiếng ở mốc ${i + 1}`).toBeLessThanOrEqual(34));
    // Nguồn mono ⇒ ra đều hai tai, không hụt mức (beep nguồn biên độ 0,6).
    const trai = mucTan(docPcm(ra, 48000, 0), TAN.giong, 1.01, 0.04);
    const phai = mucTan(docPcm(ra, 48000, 1), TAN.giong, 1.01, 0.04);
    expect(Math.abs(dB(trai) - dB(phai))).toBeLessThan(0.5);
    expect(Math.abs(dB(trai) - (dB(0.6) - 3))).toBeLessThan(1); // luật pan chuẩn: mono ra hai tai, mỗi tai −3 dB ⇒ độ to giữ nguyên
  }, HET_GIO);

  it('khử ồn + làm rõ giọng + chuẩn hoá: mốc tiếng không dời, không vỡ', () => {
    const ra = xuat('xu-ly.mp4', { clip: [clip(0, 6)], xuLyAm: { khuNhieu: true, giamNhacKhiNoi: false, lufs: null, lamRoGiong: true } });
    khopMoc(mocBeep(docPcm(ra), TAN.giong), [1, 2, 3, 4, 5], 0.015);
    expect(doDoTo(ra).truePeak).toBeLessThanOrEqual(-1);
    const ra2 = xuat('xu-ly2.mp4', { clip: [clip(0, 6)], xuLyAm: { khuNhieu: true, giamNhacKhiNoi: false, lufs: -14, lamRoGiong: true } });
    khopMoc(mocBeep(docPcm(ra2), TAN.giong, 0.02), [1, 2, 3, 4, 5], 0.015);
    expect(doDoTo(ra2).truePeak).toBeLessThanOrEqual(-1);
  }, HET_GIO);

  it('nối nhiều clip: beep đúng mốc dựng, không hụt tiếng ở chỗ nối, không trôi dần', () => {
    // 2,5–5,5 + 8,5–11,5 + 0,5–3,5 ⇒ beep ở 0,5 1,5 2,5 | 3,5 4,5 5,5 | 6,5 7,5 8,5
    const ra = xuat('noi-clip.mp4', { clip: [clip(2.5, 5.5), clip(8.5, 11.5), clip(0.5, 3.5)] });
    const mong = [0.5, 1.5, 2.5, 3.5, 4.5, 5.5, 6.5, 7.5, 8.5];
    khopMoc(mocBeep(docPcm(ra), TAN.giong), mong, 0.015);
    khopMoc(mocChop(ra), mong, 0.034);
    const dd = docDinhDang(ra);
    expect(Math.abs(dd.thoiLuong - 9)).toBeLessThan(0.05);
  }, HET_GIO);

  it('chuyển cảnh: tiếng liền mạch qua chỗ nối, tổng thời lượng không đổi, beep vẫn đúng mốc', () => {
    const ra = xuat('chuyen-canh.mp4', { clip: [clip(2.5, 5.5), clip(8.5, 11.5, { chuyen: { kieu: 'mo', dai: 0.6 } })] });
    khopMoc(mocBeep(docPcm(ra), TAN.giong), [0.5, 1.5, 2.5, 3.5, 4.5, 5.5], 0.015);
    const dd = docDinhDang(ra);
    expect(Math.abs(dd.thoiLuong - 6)).toBeLessThan(0.05);
    expect(Math.abs(dd.thoiLuongHinh - 6)).toBeLessThan(0.05);
  }, HET_GIO);

  it('tốc độ ×2 và ×0,5: beep đúng mốc dựng, GIỮ cao độ (vẫn 1000 Hz), hình khớp tiếng', () => {
    // clip 1: nguồn 0,5–4,5 ×2 ⇒ 2 s (beep nguồn 1,2,3,4 ⇒ 0,25 0,75 1,25 1,75); clip 2: nguồn 4,5–6,5 ×0,5 ⇒ 4 s (beep 5,6 ⇒ 3, 5)
    const ra = xuat('toc-do.mp4', { clip: [clip(0.5, 4.5, { buoc: [{ a: 0.5, b: 4.5, v: 2 }] }), clip(4.5, 6.5, { buoc: [{ a: 4.5, b: 6.5, v: 0.5 }] })] });
    const p = docPcm(ra);
    const mong = [0.25, 0.75, 1.25, 1.75, 3, 5];
    const beep = mocBeep(p, TAN.giong);
    // atempo (WSOLA) loang ĐẦU tiếng gắt ra trước: đo được ≤ 20 ms ở ×2, 40–58 ms ở ×0,5 (cuối tiếng vẫn đúng mốc ⇒ không
    // phải trễ cả luồng). Sai số 60 ms là trần của bộ lọc, không phải lệch do app.
    khopMoc(beep, mong, 0.06);
    khopMoc(mocChop(ra), mong, 0.034);
    // Cao độ: năng lượng phải nằm ở 1000 Hz, không dời lên 2000 Hz (×2) hay xuống 500 Hz (×0,5).
    expect(mucTan(p, 1000, 0.25, 0.02)).toBeGreaterThan(4 * mucTan(p, 2000, 0.25, 0.02));
    expect(mucTan(p, 1000, 3.01, 0.08)).toBeGreaterThan(4 * mucTan(p, 500, 3.01, 0.08));
    expect(Math.abs(docDinhDang(ra).thoiLuong - 6)).toBeLessThan(0.05);
  }, HET_GIO);

  it('nhạc nền lùi khi có lời (ducking ≥ 6 dB) rồi lên lại; SFX và tiếng B-roll vào đúng mốc, không bị hạ', () => {
    const ra = xuat('ducking.mp4', {
      clip: [{ ...clip(0, 10), tep: f('noi.mp4'), thoiLuongNguon: 10 }],
      amPhu: [
        nhac(),
        { tep: f('sfx.wav'), a: 0, batDau: 4, dai: 0.5, lapLai: false, heSo: 1, moVao: 0, moRa: 0, kieu: 'sfx' },
        { tep: f('broll.mp4'), a: 0.5, batDau: 7, dai: 2, lapLai: false, heSo: 1, moVao: 0, moRa: 0, kieu: 'sfx' },
      ],
      xuLyAm: { khuNhieu: false, giamNhacKhiNoi: true, lufs: null },
    });
    const p = docPcm(ra);
    const truoc = dB(mucTan(p, TAN.nhac, 1, 1.5));
    const khiNoi = dB(mucTan(p, TAN.nhac, 4.6, 1.2));
    const sau = dB(mucTan(p, TAN.nhac, 8.5, 1));
    expect(truoc - khiNoi, `nhạc trước ${truoc.toFixed(1)} dB, khi nói ${khiNoi.toFixed(1)} dB`).toBeGreaterThanOrEqual(6);
    expect(Math.abs(sau - truoc)).toBeLessThan(1.5);
    // Lời không bị hạ theo.
    expect(dB(mucTan(p, TAN.giong, 4.6, 1.2))).toBeGreaterThan(-8);
    khopMoc(mocBeep(p, TAN.sfx), [4], 0.015);
    // B-roll lấy từ giây 0,5 của tệp, đặt ở 7 ⇒ beep nguồn 1 và 2 ra ở 7,5 và 8,5.
    khopMoc(mocBeep(p, TAN.broll, 0.03), [7.5, 8.5], 0.015);
    expect(Math.abs(dB(mucTan(p, TAN.sfx, 4.05, 0.3)) - dB(0.4))).toBeLessThan(1.5);
  }, HET_GIO);

  it('nhạc to/nhỏ dần đúng khoảng; nhạc lặp lại phủ hết độ dài', () => {
    const ra = xuat('fade.mp4', { clip: [clip(0, 8, { amLuong: 0 })], amPhu: [nhac({ dai: 8, moVao: 2, moRa: 2, tep: f('sfx.wav'), lapLai: true })], xuLyAm: { khuNhieu: false, giamNhacKhiNoi: false, lufs: null } });
    const p = docPcm(ra);
    const giua = mucTan(p, TAN.sfx, 3.5, 1);
    expect(dB(giua)).toBeGreaterThan(dB(0.4) - 1.5); // tệp 0,5 s lặp lại ⇒ giữa bài vẫn có tiếng
    expect(mucTan(p, TAN.sfx, 0.05, 0.2)).toBeLessThan(giua * 0.25);
    expect(mucTan(p, TAN.sfx, 7.75, 0.2)).toBeLessThan(giua * 0.25);
    expect(mucTan(p, TAN.sfx, 0.9, 0.2) / giua).toBeGreaterThan(0.35);
    expect(mucTan(p, TAN.sfx, 0.9, 0.2) / giua).toBeLessThan(0.65);
  }, HET_GIO);

  it('trộn nhiều nguồn to KHÔNG vỡ tiếng: true peak ≤ −1 dBTP kể cả khi tắt chuẩn hoá', () => {
    const ra = xuat('dinh.mp4', {
      clip: [{ ...clip(0, 10, { amLuong: 2 }), tep: f('noi.mp4'), thoiLuongNguon: 10 }],
      amPhu: [nhac({ heSo: 3 }), { tep: f('sfx.wav'), a: 0, batDau: 4, dai: 0.5, lapLai: false, heSo: 2.5, moVao: 0, moRa: 0, kieu: 'sfx' }],
      xuLyAm: { khuNhieu: false, giamNhacKhiNoi: false, lufs: null },
    });
    const d = doDoTo(ra);
    expect(d.truePeak, `true peak ${d.truePeak} dBTP`).toBeLessThanOrEqual(-1);
  }, HET_GIO);

  it('chuẩn hoá: −14 LUFS (±1), true peak ≤ −1 dBTP, mốc beep không dời', () => {
    const ra = xuat('chuan-hoa.mp4', {
      clip: [{ ...clip(0, 10), tep: f('noi.mp4'), thoiLuongNguon: 10 }],
      amPhu: [nhac(), { tep: f('sfx.wav'), a: 0, batDau: 1, dai: 0.5, lapLai: false, heSo: 1, moVao: 0, moRa: 0, kieu: 'sfx' }],
      xuLyAm: { khuNhieu: false, giamNhacKhiNoi: true, lufs: -14 },
    });
    const d = doDoTo(ra);
    expect(Math.abs(d.lufs + 14), `LUFS ${d.lufs}`).toBeLessThanOrEqual(1);
    expect(d.truePeak).toBeLessThanOrEqual(-1);
    khopMoc(mocBeep(docPcm(ra), TAN.sfx, 0.03), [1], 0.015);
    const dd = docDinhDang(ra);
    expect(dd.tanSo).toBe(48000);
    expect(dd.kenh).toBe('stereo');
  }, HET_GIO);

  it('clip tắt tiếng / bản không tiếng nhưng có nhạc: vẫn ra đủ độ dài, không lọt tiếng clip', () => {
    const ra = xuat('tat.mp4', { clip: [clip(0, 4, { amLuong: 0 }), clip(4, 8)], amPhu: [nhac({ dai: 8 })], xuLyAm: { khuNhieu: false, giamNhacKhiNoi: false, lufs: null } });
    const p = docPcm(ra);
    khopMoc(mocBeep(p, TAN.giong), [4, 5, 6, 7], 0.015);
    const ra2 = xuat('khong-tieng.mp4', { clip: [clip(0, 4)], coTieng: false, amPhu: [nhac({ dai: 4 })] });
    const p2 = docPcm(ra2);
    expect(mocBeep(p2, TAN.giong)).toEqual([]);
    expect(dB(mucTan(p2, TAN.nhac, 1, 2))).toBeGreaterThan(-15);
  }, HET_GIO);
});
