/**
 * Nghe thử A/B (AB10PV2112): nền của A và B đo trong CÙNG một đoạn, bằng ffmpeg THẬT. Tiếng giả lập có khoảng im tuyệt đối
 * + khoảng im có ồn; B = A qua cổng âm (làm thêm khung im tuyệt đối) ⇒ thước cũ (phân vị 10 %) báo "nền tăng", thước mới
 * phải báo giảm và khớp phép đo RMS độc lập trong đúng đoạn đó. Kèm khử ồn có hồ sơ + nf (AFFTDNNF2112) trên ồn to (SNR ~10 dB).
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { chuoiLamSach, docHoSoOn, LS_MAC_DINH } from '../shared/lamSachThu';
import { chayFf, docPcm, tepFfmpeg, type Pcm } from './doAm';

vi.mock('electron', () => ({ app: { getAppPath: () => '', getPath: () => os.tmpdir() } }));

const HET_GIO = 120_000;
let tm = '';
const f = (t: string) => path.join(tm, t);
const ok = (r: { ma: number | null; err: string }) => { if (r.ma !== 0) throw new Error(r.err); };
const rms = (p: Pcm, a: number, b: number) => {
  let s = 0; let n = 0;
  for (let i = Math.round(a * p.tanSo); i < Math.min(p.mau.length, Math.round(b * p.tanSo)); i += 1) { s += p.mau[i] ** 2; n += 1; }
  return 10 * Math.log10(s / Math.max(1, n) + 1e-12);
};
// Lời giả lập: 0,3 s có / 0,3 s nghỉ từ 1 s; 0–0,5 s im tuyệt đối; 0,5–1 s ồn nhẹ (im có ồn).
const LOI = "if(gte(t,1)*lt(mod(t-1,0.6),0.3),1,0)";
const DAI = 8;

beforeAll(async () => {
  tm = fs.mkdtempSync(path.join(os.tmpdir(), 'ctlt-ab-'));
  ok(chayFf(['-y', '-v', 'error', '-f', 'lavfi', '-i', `aevalsrc='${LOI}*0.4*(random(0)*2-1)+gte(t,0.5)*0.002*(random(1)*2-1)':s=48000:d=${DAI},highpass=f=150,lowpass=f=4000`, '-ac', '2', f('a.wav')]));
  // B: cổng âm sâu — khoảng im có ồn thành gần im tuyệt đối, lời giữ nguyên.
  ok(chayFf(['-y', '-v', 'error', '-i', f('a.wav'), '-af', 'agate=threshold=0.01:ratio=20:range=0.0001:attack=1:release=50', f('b.wav')]));
  // Ồn to (SNR ~10 dB): lời như trên + ồn hồng.
  ok(chayFf(['-y', '-v', 'error', '-f', 'lavfi', '-i', `aevalsrc='${LOI}*0.4*(random(0)*2-1)':s=48000:d=${DAI},highpass=f=150,lowpass=f=4000`,
    '-f', 'lavfi', '-i', `anoisesrc=color=pink:amplitude=0.12:r=48000:d=${DAI}:seed=7`, '-filter_complex', '[0:a][1:a]amix=inputs=2:duration=first:normalize=0', '-ac', '1', f('on.wav')]));
  const { datFfmpeg } = await import('./doVideo');
  datFfmpeg(tepFfmpeg());
}, HET_GIO);
afterAll(() => { if (tm) fs.rmSync(tm, { recursive: true, force: true }); });

describe('nghe thử A/B — đo nền cùng đoạn', () => {
  it('A và B cùng một đoạn đo; B (qua cổng) có nền THẤP hơn A; khớp RMS độc lập ±1 dB', async () => {
    const { doCapNghe } = await import('./lamSachThu');
    const [A, B] = await doCapNghe(f('a.wav'), f('b.wav'), 40, DAI);
    expect(A.doanIm).toEqual(B.doanIm);
    expect(A.nguonNen).toBe('tim');
    const w = A.doanIm!;
    expect(w.a - 40).toBeGreaterThanOrEqual(0.45); expect(w.b - 40).toBeLessThanOrEqual(1.05); // trong khoảng im có ồn
    expect(B.nenDb!).toBeLessThan(A.nenDb! - 10);
    const pa = docPcm(f('a.wav'), 16000);
    expect(Math.abs(A.nenDb! - rms(pa, w.a - 40, w.b - 40))).toBeLessThan(1);
  }, HET_GIO);

  it('đoạn im của bước Dò được dùng nguyên cho cả A và B', async () => {
    const { doCapNghe } = await import('./lamSachThu');
    const [A, B] = await doCapNghe(f('a.wav'), f('b.wav'), 40, DAI, { a: 40.6, b: 40.9 }); // đúng 0,3 s (số thực 0,2999…)
    expect(A.doanIm).toEqual({ a: 40.6, b: 40.9 });
    expect(B.doanIm).toEqual({ a: 40.6, b: 40.9 });
    expect(A.nguonNen).toBe('do');
  }, HET_GIO);

  it('khử ồn có hồ sơ + nf (ồn ~−25 dBFS): nền ở khoảng nghỉ giảm ≥ 6 dB', () => {
    const r = chayFf(['-nostats', '-v', 'verbose', '-i', f('on.wav'), '-af', "atrim=0:0.95,asendcmd=c='0 afftdn sn start;0.9 afftdn sn stop',afftdn", '-f', 'null', '-']);
    const hoSo = docHoSoOn(r.err)!;
    expect(hoSo).toHaveLength(15);
    const goc = docPcm(f('on.wav'), 48000);
    const nen = rms(goc, 0.05, 0.95);
    const c = { ...LS_MAC_DINH, bat: true, eq: { bat: false, preset: 'giang-bai' as const }, nen: { bat: false, muc: 'vua' as const }, hoSo, nenDb: Math.round(nen * 10) / 10 };
    ok(chayFf(['-y', '-v', 'error', '-i', f('on.wav'), '-af', `aresample=48000,${chuoiLamSach(c, DAI)}`, f('on-sach.wav')]));
    const ra = docPcm(f('on-sach.wav'), 48000);
    // Khoảng nghỉ giữa âm tiết (bỏ mép 50 ms) từ 1,3 s.
    let tr = 0; let ts = 0; let n = 0;
    for (let t = 1.35; t + 0.2 < DAI - 0.3; t += 0.6) { tr += 10 ** (rms(goc, t, t + 0.2) / 10); ts += 10 ** (rms(ra, t, t + 0.2) / 10); n += 1; }
    expect(10 * Math.log10(tr / n) - 10 * Math.log10(ts / n)).toBeGreaterThan(6);
  }, HET_GIO);
});
