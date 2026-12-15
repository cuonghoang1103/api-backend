/**
 * "Làm sạch tiếng thu" (I3) đo bằng ffmpeg THẬT: tiếng giả lập (âm tiết hài âm 160 Hz) + vang tổng hợp (afir, RT60 0,8 s) +
 * ồn hồng như quạt, có 1,5 s im đầu để học hồ sơ ồn. Kiểm: học được hồ sơ 15 dải, nền ở đoạn im giảm, mức tiếng nói giữ
 * nguyên, KHÔNG lệch mốc (afftdn/afftfilt đã xén bù trễ), độ dài giữ nguyên, đuôi vang sau âm tiết giảm; và bản xuất thật
 * (`dungLenhXuat` + `xuLyAm.lamSach`) cho cùng kết quả với bản nghe thử.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { chuoiLamSach, docHoSoOn, LS_MAC_DINH, type LamSachThu } from '../shared/lamSachThu';
import { dungLenhXuat } from '../shared/lenhXuat';
import { chayFf, chayLenhXuat, docPcm, type Pcm } from './doAm';

let tm = '';
const f = (ten: string) => path.join(tm, ten);
const HET_GIO = 120_000;
const DAI = 9;
/** Âm tiết: 0,25 s có tiếng / 0,35 s nghỉ, bắt đầu sau 1,5 s im. Tiếng = ồn dải tiếng nói (pha ngẫu nhiên như tiếng thật) + chút hài âm. */
const NOI = "if(gte(t,1.5)*lt(mod(t-1.5,0.6),0.25),1,0)";

const rms = (p: Pcm, a: number, b: number) => {
  let s = 0; let n = 0;
  for (let i = Math.round(a * p.tanSo); i < Math.min(p.mau.length, Math.round(b * p.tanSo)); i += 1) { s += p.mau[i] ** 2; n += 1; }
  return 10 * Math.log10(s / Math.max(1, n) + 1e-20);
};
/** Trung bình mức (dB) của các khúc [lệch, lệch+dài) trong mỗi chu kỳ âm tiết. */
const theoChuKy = (p: Pcm, lech: number, dai: number) => {
  let s = 0; let n = 0;
  for (let t = 1.5 + lech; t + dai < DAI - 0.5; t += 0.6) { s += 10 ** (rms(p, t, t + dai) / 10); n += 1; }
  return 10 * Math.log10(s / n);
};
function treMau(a: Pcm, b: Pcm, max = 3000): number {
  const i0 = Math.round(2 * a.tanSo); const n = Math.round(4 * a.tanSo);
  let tot = -Infinity; let L = 0;
  for (let l = -max; l <= max; l += 1) { let s = 0; for (let i = i0; i < i0 + n; i += 3) s += a.mau[i] * (b.mau[i + l] ?? 0); if (s > tot) { tot = s; L = l; } }
  return L;
}

let hoSo: number[] | null = null;
let mucLoi = -22;
beforeAll(() => {
  tm = fs.mkdtempSync(path.join(os.tmpdir(), 'ctlt-lam-sach-'));
  const ok = (r: { ma: number | null; err: string }) => { if (r.ma !== 0) throw new Error(r.err); };
  ok(chayFf(['-y', '-v', 'error', '-f', 'lavfi', '-i', `aevalsrc='${NOI}*(0.5*(random(0)*2-1)+0.08*sin(2*PI*160*t))':s=48000:d=${DAI},highpass=f=150,lowpass=f=4000`, f('kho.wav')]));
  ok(chayFf(['-y', '-v', 'error', '-f', 'lavfi', '-i', "aevalsrc='eq(n,0)+0.03*(random(0)*2-1)*exp(-6.91*t/0.8)*gte(t,0.006)':s=48000:d=1.2", f('ir.wav')]));
  ok(chayFf(['-y', '-v', 'error', '-i', f('kho.wav'), '-i', f('ir.wav'), '-f', 'lavfi', '-i', `anoisesrc=color=pink:amplitude=0.02:r=48000:d=${DAI}:seed=3,lowpass=f=7000`,
    '-filter_complex', '[0:a][1:a]afir=dry=1:wet=1:gtype=none[r];[r][2:a]amix=inputs=2:duration=first:normalize=0[o]', '-map', '[o]', '-ac', '1', f('thu.wav')]));
  ok(chayFf(['-y', '-v', 'error', '-f', 'lavfi', '-i', `color=c=black:s=320x180:r=30:d=${DAI}`, '-i', f('thu.wav'), '-c:v', 'libx264', '-preset', 'ultrafast', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '256k', '-shortest', f('thu.mp4')]));
  const r = chayFf(['-nostats', '-v', 'verbose', '-i', f('thu.wav'), '-af', "atrim=0.2:1.4,asendcmd=c='0 afftdn sn start;1.15 afftdn sn stop',afftdn", '-f', 'null', '-']);
  hoSo = docHoSoOn(r.err);
  // Mức lời đo như app (ebur128, mono) — gốc của ngưỡng cổng phổ.
  const I = /I:\s+(-?[\d.]+) LUFS/.exec(chayFf(['-nostats', '-i', f('thu.wav'), '-ac', '1', '-af', 'ebur128', '-f', 'null', '-']).err.split('Summary:').pop() ?? '');
  if (I) mucLoi = Number(I[1]);
}, HET_GIO);
afterAll(() => { if (tm) fs.rmSync(tm, { recursive: true, force: true }); });

const cfg = (x: Partial<LamSachThu>): LamSachThu => ({ ...LS_MAC_DINH, bat: true, eq: { bat: false, preset: 'giang-bai' }, nen: { bat: false, muc: 'vua' }, hoSo: hoSo ?? undefined, mucLoi, ...x });
function lamSach(ten: string, c: LamSachThu): Pcm {
  const r = chayFf(['-y', '-v', 'error', '-i', f('thu.wav'), '-af', `aresample=48000,${chuoiLamSach(c, DAI)}`, f(ten)]);
  if (r.ma !== 0) throw new Error(r.err);
  return docPcm(f(ten), 48000);
}


describe('làm sạch tiếng thu — đo thật bằng ffmpeg', () => {
  it('học được hồ sơ ồn 15 dải từ đoạn im', () => {
    expect(hoSo).toHaveLength(15);
  });

  it('khử ồn (hồ sơ học): nền ở đoạn im giảm ≥ 8 dB, tiếng nói giữ ±1 dB, không lệch mốc, đủ dài', () => {
    const goc = docPcm(f('thu.wav'), 48000);
    const ra = lamSach('khu-on.wav', cfg({ khuOn: { bat: true, muc: 'vua' } }));
    expect(rms(goc, 0.2, 1.4) - rms(ra, 0.2, 1.4)).toBeGreaterThan(8);
    expect(Math.abs(theoChuKy(ra, 0.05, 0.15) - theoChuKy(goc, 0.05, 0.15))).toBeLessThan(1);
    expect(Math.abs(treMau(goc, ra))).toBeLessThanOrEqual(6); // ≤ 0,125 ms (pha của bộ lọc thông cao)
    expect(ra.mau.length).toBeGreaterThanOrEqual(goc.mau.length - 48);
  }, HET_GIO);

  it('khử vang (gần đúng): đuôi sau âm tiết giảm ≥ 6 dB so với chỉ khử ồn, lời giữ ±3 dB, không lệch mốc', () => {
    const on = docPcm(f('khu-on.wav'), 48000);
    const ra = lamSach('khu-vang.wav', cfg({ khuOn: { bat: true, muc: 'vua' }, khuVang: { bat: true, muc: 'vua' } }));
    // Đuôi = 0,1–0,3 s sau khi âm tiết tắt (âm tiết dài 0,25 s).
    expect(theoChuKy(on, 0.35, 0.2) - theoChuKy(ra, 0.35, 0.2)).toBeGreaterThan(6);
    // Tiếng giả lập là ồn trắng (nhiều ô phổ yếu) nên mất ~2 dB; giọng thật đo được chỉ −0,4 dB (báo cáo I3).
    expect(Math.abs(theoChuKy(ra, 0.05, 0.15) - theoChuKy(on, 0.05, 0.15))).toBeLessThan(3);
    expect(Math.abs(treMau(on, ra))).toBeLessThanOrEqual(6);
  }, HET_GIO);

  it('bản xuất thật dùng đúng chuỗi: nền giảm như bản nghe thử, mốc tiếng không dời', () => {
    const c = cfg({ khuOn: { bat: true, muc: 'vua' }, khuVang: { bat: true, muc: 'vua' } });
    const ra = f('xuat.mp4');
    chayLenhXuat(dungLenhXuat({
      clip: [{ tep: f('thu.mp4'), a: 0, b: DAI, coAm: true, amLuong: 1, vua: { kieu: 'gian' }, thoiLuongNguon: DAI }],
      amPhu: [], rong: 320, cao: 180, fps: 30, coTieng: true, dsPhu: null, phuDeMem: [], maHoa: 'libx264', chatLuong: '720p', ra,
      xuLyAm: { khuNhieu: false, giamNhacKhiNoi: false, lufs: null, lamSach: c },
    }));
    const x = docPcm(ra, 48000);
    const nghe = docPcm(f('khu-vang.wav'), 48000);
    const goc = docPcm(f('thu.mp4'), 48000);
    expect(rms(goc, 0.2, 1.4) - rms(x, 0.2, 1.4)).toBeGreaterThan(10);
    // Bản xuất (AAC) còn sạch hơn hoặc ngang bản nghe thử (wav) — AAC xoá nốt phần dưới −75 dB.
    expect(rms(x, 0.2, 1.4)).toBeLessThan(rms(nghe, 0.2, 1.4) + 1.5);
    expect(Math.abs(treMau(goc, x))).toBeLessThanOrEqual(48);
  }, HET_GIO);
});
