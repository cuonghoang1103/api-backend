/**
 * Stems theo vai (J2): lệnh của bản xuất video ⇒ `lenhChiTiengWav` ⇒ WAV. Đo thật bằng ffmpeg: mỗi stem chỉ chứa tiếng của
 * vai mình (tần số riêng: giọng 1 kHz, nhạc 220 Hz, SFX 2,5 kHz), dài đúng bằng bản dựng, SFX vào đúng mốc.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { dungLenhXuat, type AmPhuXuat, type ClipXuat, type ThamSoXuat } from '../shared/lenhXuat';
import { lenhChiTiengWav } from '../shared/lenhStem';
import { TAN, chayLenhXuat, dB, docDinhDang, docPcm, mocBeep, mucTan, taoAm, taoVideoBeep } from './doAm';

let tm = '';
const f = (ten: string) => path.join(tm, ten);
const HET_GIO = 120_000;

beforeAll(() => {
  tm = fs.mkdtempSync(path.join(os.tmpdir(), 'ctlt-kiem-stem-'));
  taoVideoBeep(f('beep.mp4'), 8);
  taoAm(f('nhac.wav'), 20, TAN.nhac, 0.25);
  taoAm(f('sfx.wav'), 0.5, TAN.sfx, 0.4);
}, HET_GIO);
afterAll(() => { if (tm) fs.rmSync(tm, { recursive: true, force: true }); });

const clip = (a: number, b: number, them: Partial<ClipXuat> = {}): ClipXuat => ({ tep: f('beep.mp4'), a, b, coAm: true, amLuong: 1, vua: { kieu: 'gian' }, thoiLuongNguon: 8, ...them });
const nhac = (): AmPhuXuat => ({ tep: f('nhac.wav'), a: 0, batDau: 0, dai: 6, lapLai: false, heSo: 1, moVao: 0, moRa: 0, kieu: 'nhac' });
const sfx = (): AmPhuXuat => ({ tep: f('sfx.wav'), a: 0, batDau: 2.5, dai: 0.5, lapLai: false, heSo: 1, moVao: 0, moRa: 0, kieu: 'sfx' });
function stem(ten: string, t: Partial<ThamSoXuat>): string {
  const ra = f(ten);
  const args = dungLenhXuat({ clip: [clip(0, 3), clip(4, 7)], amPhu: [], rong: 160, cao: 90, fps: 30, coTieng: true, dsPhu: null, phuDeMem: [], maHoa: 'libx264', chatLuong: '720p', ra: 'bo-qua.mp4', xuLyAm: { khuNhieu: false, giamNhacKhiNoi: false, lufs: null }, ...t });
  chayLenhXuat(lenhChiTiengWav(args, ra));
  return ra;
}

describe('stems theo vai (đo thật bằng ffmpeg)', () => {
  it('lệnh chỉ còn luồng tiếng: không -progress, nhánh hình vào nullsink, ra pcm 48 kHz', () => {
    const args = lenhChiTiengWav(dungLenhXuat({ clip: [clip(0, 3)], amPhu: [nhac()], rong: 160, cao: 90, fps: 30, coTieng: true, dsPhu: null, phuDeMem: [], maHoa: 'libx264', chatLuong: '720p', ra: 'x.mp4' }), 'y.wav');
    expect(args).not.toContain('-progress');
    expect(args).not.toContain('[vra]');
    expect(args[args.indexOf('-filter_complex') + 1]).toMatch(/,nullsink$/);
    expect(args.slice(-9)).toEqual(['-map', '[alm]', '-c:a', 'pcm_s16le', '-ar', '48000', '-f', 'wav', 'y.wav']);
  });
  it('mỗi stem chỉ có tiếng của vai mình, dài bằng bản dựng (6 s)', () => {
    const thoai = stem('stem-thoai.wav', {});
    const nhacS = stem('stem-nhac.wav', { coTieng: false, amPhu: [nhac()] });
    const sfxS = stem('stem-hieu-ung.wav', { coTieng: false, amPhu: [sfx()] });
    for (const t of [thoai, nhacS, sfxS]) {
      const dd = docDinhDang(t);
      expect(dd.codec).toBe('pcm_s16le');
      expect(dd.tanSo).toBe(48000);
      expect(Math.abs(dd.thoiLuong - 6)).toBeLessThan(0.05);
    }
    const pT = docPcm(thoai);
    const pN = docPcm(nhacS);
    const pS = docPcm(sfxS);
    // Giọng (beep 1 kHz mỗi giây): có trong thoai, vắng trong nhạc / SFX.
    expect(mocBeep(pT, TAN.giong).length).toBeGreaterThanOrEqual(4);
    // ("vắng" = thấp hơn ≥ 35 dB so với stem có tiếng đó: cửa sổ Goertzel 20 ms làm tông khác rò sang cỡ −46 dB)
    expect(dB(mucTan(pN, TAN.giong, 1.01, 0.04))).toBeLessThan(dB(mucTan(pT, TAN.giong, 1.01, 0.04)) - 35);
    expect(dB(mucTan(pS, TAN.giong, 1.01, 0.04))).toBeLessThan(-50);
    // Nhạc 220 Hz: chỉ trong stem nhạc.
    expect(dB(mucTan(pN, TAN.nhac, 2.3, 0.5))).toBeGreaterThan(-20);
    expect(dB(mucTan(pT, TAN.nhac, 2.3, 0.5))).toBeLessThan(dB(mucTan(pN, TAN.nhac, 2.3, 0.5)) - 35);
    // SFX 2,5 kHz tại 2,5 s: chỉ trong stem hiệu ứng, đúng mốc.
    expect(dB(mucTan(pS, TAN.sfx, 2.6, 0.2))).toBeGreaterThan(-20);
    expect(dB(mucTan(pS, TAN.sfx, 1.5, 0.5))).toBeLessThan(-50);
    expect(dB(mucTan(pT, TAN.sfx, 2.6, 0.2))).toBeLessThan(dB(mucTan(pS, TAN.sfx, 2.6, 0.2)) - 35);
    expect(dB(mucTan(pN, TAN.sfx, 2.6, 0.2))).toBeLessThan(dB(mucTan(pS, TAN.sfx, 2.6, 0.2)) - 35);
  }, HET_GIO);
});
