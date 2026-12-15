/**
 * J5 — đối chiếu `shared/mixerDsp.ts` (xem trước) với CHÍNH các bộ lọc ffmpeg của bản xuất (`shared/mixer.ts › chuoiKenhFfmpeg`)
 * trên cùng một tín hiệu: sai khác từng mẫu (dB so với tín hiệu ra) và chênh mức RMS. ffmpeg-static 6.0.
 */
import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { chayFf } from './doAm';
import { BoXuLyKenh, dapTuyenEq } from '../shared/mixerDsp';
import { chuanHoaDai, chuoiKenhFfmpeg, PRESET_KENH, type DaiKenh } from '../shared/mixer';

const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'ctlt-mixer-'));
const SR = 48000;

/** "Lời" giả: ồn hồng theo nhịp âm tiết (to–nhỏ–nghỉ) + tiếng xì 6–9 kHz từng nhát + ồn nền rất nhỏ; stereo hơi lệch hai kênh. */
function taoLoi(dai = 8): { L: Float32Array; R: Float32Array } {
  const tep = path.join(tam, 'loi.f32');
  const r = chayFf(['-y', '-v', 'error',
    '-f', 'lavfi', '-i', `anoisesrc=c=pink:r=${SR}:a=0.9:d=${dai}:s=7`,
    '-f', 'lavfi', '-i', `anoisesrc=c=white:r=${SR}:a=0.5:d=${dai}:s=11`,
    '-filter_complex',
    `[0:a]bandpass=f=600:t=q:w=0.5,volume=eval=frame:volume='(0.15+0.85*pow(sin(2*PI*2.1*t)\\,2))*gt(sin(2*PI*0.31*t)\\,-0.5)+0.002'[v];`
    + `[1:a]highpass=f=6000,lowpass=f=9000,volume=eval=frame:volume='0.6*gt(sin(2*PI*1.3*t)\\,0.93)'[s];`
    + `[v][s]amix=inputs=2:normalize=0,volume=2.5,pan=stereo|c0=c0|c1=0.8*c0[o]`,
    '-map', '[o]', '-f', 'f32le', '-ar', String(SR), tep]);
  if (r.ma !== 0) throw new Error(r.err);
  return tach(new Float32Array(new Uint8Array(fs.readFileSync(tep)).buffer));
}
function tach(x: Float32Array): { L: Float32Array; R: Float32Array } {
  const n = x.length >> 1;
  const L = new Float32Array(n); const R = new Float32Array(n);
  for (let i = 0; i < n; i += 1) { L[i] = x[2 * i]; R[i] = x[2 * i + 1]; }
  return { L, R };
}
function quaFfmpeg(s: { L: Float32Array; R: Float32Array }, loc: string): { L: Float32Array; R: Float32Array } {
  const vao = path.join(tam, 'vao.f32'); const ra = path.join(tam, 'ra.f32');
  const x = new Float32Array(s.L.length * 2);
  for (let i = 0; i < s.L.length; i += 1) { x[2 * i] = s.L[i]; x[2 * i + 1] = s.R[i]; }
  fs.writeFileSync(vao, Buffer.from(x.buffer));
  const r = chayFf(['-y', '-v', 'error', '-f', 'f32le', '-ar', String(SR), '-ac', '2', '-i', vao, '-af', loc, '-f', 'f32le', '-ar', String(SR), ra]);
  if (r.ma !== 0) throw new Error(r.err);
  return tach(new Float32Array(new Uint8Array(fs.readFileSync(ra)).buffer));
}
function quaTs(s: { L: Float32Array; R: Float32Array }, k: DaiKenh): { L: Float32Array; R: Float32Array } {
  const L = s.L.slice(); const R = s.R.slice();
  const bo = new BoXuLyKenh(k, SR);
  for (let i = 0; i < L.length; i += 128) bo.chay(L.subarray(i, i + 128), R.subarray(i, i + 128));
  const tre = bo.doTre;
  return tre ? { L: L.subarray(tre), R: R.subarray(tre) } : { L, R };
}
const rms = (a: Float32Array, n = a.length) => { let s = 0; for (let i = 0; i < n; i += 1) s += a[i] * a[i]; return Math.sqrt(s / n); };
const db = (x: number) => 20 * Math.log10(Math.max(1e-12, x));
/** [sai khác từng mẫu so với tín hiệu ra (dB), chênh mức RMS (dB), chênh đỉnh (dB)] */
function soSanh(a: { L: Float32Array }, b: { L: Float32Array }): { sai: number; muc: number; dinh: number } {
  const n = Math.min(a.L.length, b.L.length);
  const d = new Float32Array(n);
  let pa = 0; let pb = 0;
  for (let i = 0; i < n; i += 1) { d[i] = a.L[i] - b.L[i]; pa = Math.max(pa, Math.abs(a.L[i])); pb = Math.max(pb, Math.abs(b.L[i])); }
  return { sai: db(rms(d) / rms(a.L, n)), muc: db(rms(b.L, n) / rms(a.L, n)), dinh: db(pb / pa) };
}
const dai = (x: unknown) => chuanHoaDai(x);
const loi = taoLoi();
const ghi: string[] = [];
const thu = (ten: string, k: DaiKenh) => { const r = soSanh(quaFfmpeg(loi, chuoiKenhFfmpeg(k)!), quaTs(loi, k)); ghi.push(`${ten}: sai ${r.sai.toFixed(1)} dB · mức ${r.muc.toFixed(3)} dB · đỉnh ${r.dinh.toFixed(3)} dB`); return r; };

describe('J5 mixer — xem trước (mixerDsp) so với ffmpeg', () => {
  it('EQ 4 băng: khớp từng mẫu', () => {
    const r = thu('EQ', dai({ eq: { bat: true, bang: [{ g: -6, f: 90 }, { g: -2, f: 250 }, { g: 3, f: 3500, q: 1.2 }, { g: 2, f: 10000 }] } }));
    expect(r.sai).toBeLessThan(-80);
  });
  it('máy nén = acompressor', () => {
    const r = thu('Máy nén', dai({ nen: { bat: true, nguong: -24, tiLe: 4, tanCong: 8, nha: 120, bu: 4 } }));
    expect(r.sai).toBeLessThan(-80);
  });
  it('cổng ồn = agate', () => {
    const r = thu('Cổng ồn', dai({ cong: { bat: true, nguong: -40, giam: -18, tanCong: 5, nha: 150 } }));
    expect(r.sai).toBeLessThan(-80);
  });
  it('de-esser = deesser', () => {
    const r = thu('De-esser', dai({ deEss: { bat: true, manh: 0.4 } }));
    expect(r.sai).toBeLessThan(-80);
  });
  it('chặn đỉnh: dưới trần giống hệt; đang chặn thì mức ≤ 0,5 dB, đỉnh không vượt trần', () => {
    const duoi = thu('Chặn đỉnh (dưới trần)', dai({ chan: { bat: true, tran: 0 } }));
    expect(duoi.sai).toBeLessThan(-80);
    const r = thu('Chặn đỉnh (trần −9 dB, đang chặn)', dai({ chan: { bat: true, tran: -9 } }));
    expect(Math.abs(r.muc)).toBeLessThan(0.5);
    const ts = quaTs(loi, dai({ chan: { bat: true, tran: -9 } }));
    let p = 0; for (const v of ts.L) p = Math.max(p, Math.abs(v));
    expect(db(p)).toBeLessThanOrEqual(-9 + 0.01);
  });
  it('cả ba preset: chênh mức ≤ 0,5 dB', () => {
    for (const p of PRESET_KENH) {
      const r = thu(`Preset ${p.ten}`, p.dai);
      expect(Math.abs(r.muc)).toBeLessThan(0.5);
    }
  });
  it('đáp tuyến EQ tính bằng công thức = đo qua ffmpeg (±0,2 dB)', () => {
    const k = dai({ eq: { bat: true, bang: [{ g: -6, f: 90 }, { g: -2, f: 250 }, { g: 3, f: 3500, q: 1.2 }, { g: 2, f: 10000 }] } });
    for (const f of [60, 100, 250, 1000, 3500, 8000, 12000]) {
      const n = SR * 2;
      const L = new Float32Array(n);
      for (let i = 0; i < n; i += 1) L[i] = 0.25 * Math.sin((2 * Math.PI * f * i) / SR);
      const ra = quaFfmpeg({ L, R: L }, chuoiKenhFfmpeg(k)!);
      const do_ = db(rms(ra.L.subarray(SR)) / rms(L.subarray(SR)));
      ghi.push(`EQ ${f} Hz: ffmpeg ${do_.toFixed(2)} dB · công thức ${dapTuyenEq(k.eq.bang, f).toFixed(2)} dB`);
      expect(Math.abs(do_ - dapTuyenEq(k.eq.bang, f))).toBeLessThan(0.2);
    }
  });
  it('MIXER-PSM pan (−60, cần gạt −3 dB) + trái hẳn: ffmpeg `pan` khớp từng mẫu cả HAI kênh', () => {
    for (const k of [dai({ pan: -60, amLuong: -3 }), dai({ pan: -100 }), dai({ pan: 35, nen: { bat: true } })]) {
      const ff = quaFfmpeg(loi, chuoiKenhFfmpeg(k)!); const ts = quaTs(loi, k);
      const l = soSanh(ff, ts);
      const r = soSanh({ L: ff.R }, { L: ts.R });
      ghi.push(`Pan ${k.pan}: trái sai ${l.sai.toFixed(1)} dB · phải ${Number.isFinite(r.sai) ? r.sai.toFixed(1) : '—'} dB`);
      expect(l.sai).toBeLessThan(-80);
      if (k.pan === -100) { let p = 0; for (const v of ff.R) p = Math.max(p, Math.abs(v)); expect(p).toBe(0); } else expect(r.sai).toBeLessThan(-80);
    }
  });
  it('ghi số đo', () => { fs.writeFileSync(path.join(os.tmpdir(), 'ctlt-mixer-ff.txt'), ghi.join('\n')); expect(ghi.length).toBeGreaterThan(5); });
});
