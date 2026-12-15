/**
 * J6 — đối chiếu chuỗi lọc bản xuất (`locMauLop`: lut3d trilinear + mặt nạ geq + maskedmerge, ghim BT.709) với phép tính
 * của xem trước (LUT nướng + `giaTriMatNa`) trên cùng một khung, ffmpeg-static 6.0. Khung thử mượt (dải màu) để phép lấy
 * mẫu sắc độ 4:2:0 không lấn át.
 */
import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { chayFf } from './doAm';
import { BU_FFMPEG, baLutMau, chuanHoaLopMau, cubeText, deltaE00, docCubeRgb, geqMatNa, giaTriMatNa, keHoachMau, locMauLop, LOP_MAU_TRONG, MAU_LOP, mauCube, rgbSangLab } from '../shared/mauLop';

const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'ctlt-maulop-'));
const W = 320;
const H = 180;
const THE = 'setparams=colorspace=bt709:color_primaries=bt709:color_trc=bt709:range=tv';

describe('J6 bản xuất ⇄ xem trước (ffmpeg thật)', () => {
  it('mặt nạ geq = giaTriMatNa (≤ 0,5/255)', () => {
    for (const m of [MAU_LOP['sang-mat'].lop.matNa!, MAU_LOP['ha-nen'].lop.matNa!, { hinh: 'chu-nhat' as const, cx: 0.3, cy: 0.6, rx: 0.2, ry: 0.15, xoay: 25, mem: 0.2, dao: false }]) {
      const r = chayFf(['-v', 'error', '-f', 'lavfi', '-i', `color=c=black:s=${W}x${H}:r=30,format=gray,geq=lum='${geqMatNa(m, W, H)}'`, '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'gray', 'pipe:1'], true);
      expect(r.ma, r.err).toBe(0);
      let mx = 0;
      for (let y = 0; y < H; y += 1) for (let x = 0; x < W; x += 1) mx = Math.max(mx, Math.abs(r.out[y * W + x] - giaTriMatNa(m, x, y, W, H) * 255));
      expect(mx).toBeLessThanOrEqual(0.5);
    }
  });

  it('chuỗi hai khâu (gộp + mặt nạ): ΔE00 TB < 1 so với phép tính xem trước', () => {
    const lops = [
      chuanHoaLopMau({ ...LOP_MAU_TRONG, ...MAU_LOP['teal-cam'].lop, id: 'a' })!,
      chuanHoaLopMau({ ...LOP_MAU_TRONG, ...MAU_LOP['sang-mat'].lop, gamma: [0, 0, 0, 0.4], id: 'b' })!,
    ];
    const ks = keHoachMau(lops);
    expect(ks.length).toBe(2);
    const khau = ks.map((k, i) => {
      const tep = path.join(tam, `k${i}.cube`);
      fs.writeFileSync(tep, cubeText(baLutMau(k.lops), 33, 't', BU_FFMPEG));
      return { cube: tep, matNa: k.matNa, lut: docCubeRgb(cubeText(baLutMau(k.lops))) };
    });
    // Khung gốc: dải màu mượt (RGB), đưa sang yuv420p 709 như luồng clip của bản xuất.
    const nguon = `nullsrc=s=${W}x${H}:r=30,format=gbrp,geq=r='40+150*X/W':g='30+170*Y/H':b='200-120*X/W+20*sin(Y/20)',${THE},format=yuv420p`;
    const raRgb = (loc: string[]) => {
      const r = chayFf(['-v', 'error', '-f', 'lavfi', '-i', nguon, '-filter_complex', loc.join(';'), '-map', '[o]', '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', 'pipe:1'], true);
      expect(r.ma, r.err).toBe(0);
      return r.out;
    };
    const goc = raRgb([`[0:v]${THE},format=rgb24[o]`]);
    const ra = raRgb([...locMauLop(khau, W, H, 30, '[0:v]', '[x]'), `[x]${THE},format=rgb24[o]`]);
    let s = 0; let n = 0; let mx = 0;
    for (let y = 2; y < H - 2; y += 1) for (let x = 2; x < W - 2; x += 1) {
      const i = (y * W + x) * 3;
      let c: [number, number, number] = [goc[i] / 255, goc[i + 1] / 255, goc[i + 2] / 255];
      for (const k of khau) {
        const g = mauCube(k.lut, ...c);
        const m = k.matNa ? Math.floor(giaTriMatNa(k.matNa, x, y, W, H) * 255 + 0.5) / 255 : 1;
        c = [0, 1, 2].map((j) => Math.round((c[j] + (g[j] - c[j]) * m) * 255) / 255) as [number, number, number];
      }
      const d = deltaE00(rgbSangLab(...c), rgbSangLab(ra[i] / 255, ra[i + 1] / 255, ra[i + 2] / 255));
      s += d; n += 1; mx = Math.max(mx, d);
    }
    console.log(`[J6] xuất ⇄ phép tính xem trước: ΔE00 TB ${(s / n).toFixed(3)}, max ${mx.toFixed(2)}`);
    expect(s / n).toBeLessThan(1);
  });

  it('khâu mặt nạ KẾT THÚC đúng số khung của luồng vào (có / không có độ dài) — maskedmerge 6.0 không có shortest', () => {
    const tep = path.join(tam, 'dem.cube');
    fs.writeFileSync(tep, cubeText(baLutMau([chuanHoaLopMau({ ...LOP_MAU_TRONG, ...MAU_LOP['sang-mat'].lop, id: 'a' })!]), 17, 't', BU_FFMPEG));
    const khau = [{ cube: tep, matNa: MAU_LOP['sang-mat'].lop.matNa! }, { cube: tep, matNa: MAU_LOP['ha-nen'].lop.matNa! }];
    for (const dai of [1.5, undefined]) {
      const r = chayFf(['-v', 'error', '-f', 'lavfi', '-i', `testsrc=s=${W}x${H}:r=30:d=1.5,format=yuv420p`, '-filter_complex', locMauLop(khau, W, H, 30, '[0:v]', '[o]', '', dai).join(';'),
        '-map', '[o]', '-f', 'framecrc', 'pipe:1'], true);
      expect(r.ma, r.err).toBe(0);
      expect(String(r.out).trim().split('\n').filter((l) => /^0,/.test(l)).length).toBe(45);
    }
  });
});
