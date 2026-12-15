/**
 * Màu toàn bài ở khung xem = LUT nướng từ chuỗi `locMau` của bản xuất (MAU, 15/12/2026 — shared/nuongMau.ts).
 * Đo THẬT bằng ffmpeg-static: thẻ 24 ô (xám, vạch, da) mã hoá 709 ⇒ (xem trước) giải mã 709 như canvas + LUT nướng nội suy
 * ba tuyến như texture 3D; (bản xuất) cùng khung qua đúng `locMau` ⇒ so ΔE00 từng ô. Có ca DỰ ÁN CŨ: bản xuất không đổi
 * (lệnh ffmpeg ghim nguyên văn), xem trước nay khớp bản xuất.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { locMau, MAU_MAC_DINH, type MauToanBai } from '../shared/hieuUng';
import { chuanHoaMau } from '../shared/duAn';
import { anhLuoi, khoaNuong, lenhNuong, lutTuAnh, mauNuongDuoc, N_NUONG } from '../shared/nuongMau';
import { doiMau } from '../shared/mau709';
import { deltaE00, rgbSangLab } from '../shared/mauLop';
import { chayFf, tepFfmpeg } from './doAm';

const W = 384;
const H = 256;
const O = 64;
const MAU: Array<[number, number, number]> = [
  [0, 0, 0], [64, 64, 64], [128, 128, 128], [192, 192, 192], [235, 235, 235], [255, 255, 255],
  [191, 191, 0], [0, 191, 191], [0, 191, 0], [191, 0, 191], [191, 0, 0], [0, 0, 191],
  [255, 0, 0], [0, 255, 0], [0, 0, 255], [194, 150, 130], [115, 82, 68], [224, 172, 140],
  [98, 122, 157], [214, 126, 44], [70, 148, 73], [231, 199, 31], [187, 86, 149], [8, 133, 161],
];
/** Dự án cũ (trước đợt E: không bánh xe / đường cong / HSL / làm mịn) đúng như lưu trong .ctlt-du-an.json. */
const MAU_CU = { lut: 'mau/am.cube', lutTen: 'Ấm', lutManh: 0.7, sang: 0.1, tuongPhan: 0.2, baoHoa: 0.3, nhietDo: 0.4, hat: 0.2, toiVien: 0.3, lopPhu: null };

let tm = '';
const f = (ten: string) => path.join(tm, ten);

/** Khung giây 1 của thẻ (giải mã 709 tv) qua chuỗi lọc `loc` (rỗng = chỉ giải mã, như canvas khung xem) ⇒ rgb24. */
function khung(loc: string[]): Buffer {
  const fc = loc.length ? [...loc, `[mx]${doiMau('rgb24')}[o]`] : [`[0:v]${doiMau('rgb24')}[o]`];
  const r = chayFf(['-v', 'error', '-ss', '1', '-i', f('the.mp4'), '-frames:v', '1', '-filter_complex', fc.join(';'), '-map', '[o]', '-f', 'rawvideo', '-pix_fmt', 'rgb24', 'pipe:1'], true);
  expect(r.ma, r.err).toBe(0);
  return r.out;
}

/** Nướng như main/nuongMau.ts (không qua kho: `lut` là đường dẫn tuyệt đối). */
function nuong(m: MauToanBai, lut: string | null): Float32Array {
  const c = mauNuongDuoc(m)!;
  const { args, W: w, H: h } = lenhNuong(c, c.lut ? lut : null);
  const r = spawnSync(tepFfmpeg(), args, { input: anhLuoi(), maxBuffer: 1 << 28 });
  expect(r.status, String(r.stderr)).toBe(0);
  expect(r.stdout.length).toBe(w * h * 3);
  return lutTuAnh(r.stdout);
}

/** LUT nội suy ba tuyến (như sampler3D LINEAR của WebGL). */
function apLut(du: Float32Array, px: Buffer): Buffer {
  const N = N_NUONG;
  const o = Buffer.alloc(px.length);
  for (let i = 0; i < px.length; i += 3) {
    const fr = [px[i], px[i + 1], px[i + 2]].map((v) => (v / 255) * (N - 1));
    const i0 = fr.map((v) => Math.min(N - 2, Math.floor(v)));
    const d = fr.map((v, j) => v - i0[j]);
    for (let k = 0; k < 3; k += 1) {
      let s = 0;
      for (let a = 0; a < 2; a += 1) for (let b = 0; b < 2; b += 1) for (let c = 0; c < 2; c += 1) {
        s += (a ? d[0] : 1 - d[0]) * (b ? d[1] : 1 - d[1]) * (c ? d[2] : 1 - d[2]) * du[((i0[0] + a) + N * (i0[1] + b) + N * N * (i0[2] + c)) * 4 + k];
      }
      o[i + k] = Math.round(Math.min(1, Math.max(0, s)) * 255);
    }
  }
  return o;
}

/** ΔE00 trung bình + lớn nhất của 24 ô (trung vị vùng giữa ô). */
function soO(a: Buffer, b: Buffer): { tb: number; max: number } {
  const giua = (px: Buffer, k: number) => {
    const x0 = (k % 6) * O + 16, y0 = Math.floor(k / 6) * O + 16;
    const kenh: number[][] = [[], [], []];
    for (let y = y0; y < y0 + 32; y += 2) for (let x = x0; x < x0 + 32; x += 2) for (let j = 0; j < 3; j += 1) kenh[j].push(px[(y * W + x) * 3 + j]);
    return kenh.map((v) => v.sort((u, w) => u - w)[v.length >> 1]);
  };
  const d = MAU.map((_, k) => { const [p, q] = [giua(a, k), giua(b, k)]; return deltaE00(rgbSangLab(p[0] / 255, p[1] / 255, p[2] / 255), rgbSangLab(q[0] / 255, q[1] / 255, q[2] / 255)); });
  return { tb: d.reduce((s, x) => s + x, 0) / d.length, max: Math.max(...d) };
}

beforeAll(() => {
  tm = fs.mkdtempSync(path.join(os.tmpdir(), 'ctlt-kiem-nuong-'));
  const buf = Buffer.alloc(W * H * 3);
  MAU.forEach((c, k) => {
    for (let y = Math.floor(k / 6) * O; y < Math.floor(k / 6) * O + O; y += 1) for (let x = (k % 6) * O; x < (k % 6) * O + O; x += 1) buf.set(c, (y * W + x) * 3);
  });
  fs.writeFileSync(f('the.rgb'), buf);
  expect(chayFf(['-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${W}x${H}`, '-r', '30', '-stream_loop', '-1', '-i', f('the.rgb'), '-t', '2',
    '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'ultrafast', '-qp', '0', '-pix_fmt', 'yuv420p',
    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', f('the.mp4')]).ma).toBe(0);
  // LUT thử "ấm + nén tương phản" (không phải đồng nhất — để phép so có ý nghĩa), 17³.
  const n = 17;
  const dong: string[] = ['TITLE "am"', `LUT_3D_SIZE ${n}`];
  for (let b = 0; b < n; b += 1) for (let g = 0; g < n; g += 1) for (let r = 0; r < n; r += 1) {
    const [R, G, B] = [r, g, b].map((v) => v / (n - 1));
    const s = (x: number) => 0.06 + 0.88 * (x * x * (3 - 2 * x));
    dong.push([Math.min(1, s(R) * 1.08), s(G), s(B) * 0.86].map((x) => x.toFixed(6)).join(' '));
  }
  fs.writeFileSync(f('am.cube'), dong.join('\n'));
}, 60_000);
afterAll(() => { if (tm) fs.rmSync(tm, { recursive: true, force: true }); });

describe('nướng màu toàn bài cho khung xem', () => {
  it('phần nướng được: bỏ tối viền / hạt / làm mịn / lớp phủ; không còn gì ⇒ null', () => {
    expect(mauNuongDuoc(MAU_MAC_DINH)).toBeNull();
    expect(mauNuongDuoc({ ...MAU_MAC_DINH, hat: 0.5, toiVien: 0.5, lamMin: 0.4 })).toBeNull();
    expect(mauNuongDuoc({ ...MAU_MAC_DINH, lut: 'mau/a.cube', lutManh: 0 })).toBeNull();
    const c = mauNuongDuoc({ ...MAU_MAC_DINH, baoHoa: 0.2, hat: 0.5, toiVien: 0.4 })!;
    expect([c.hat, c.toiVien, c.lopPhu]).toEqual([0, 0, null]);
    expect(khoaNuong(mauNuongDuoc({ ...MAU_MAC_DINH, baoHoa: 0.2, hat: 0.9 }))).toBe(khoaNuong(c)); // hạt không làm nướng lại
    expect(khoaNuong(mauNuongDuoc({ ...MAU_MAC_DINH, baoHoa: 0.21 }))).not.toBe(khoaNuong(c));
  });

  const ca: Array<[string, Partial<MauToanBai>]> = [
    ['LUT 100 %', { lut: 'x', lutManh: 1 }],
    ['LUT 50 % (nhánh trộn)', { lut: 'x', lutManh: 0.5 }],
    ['sáng + tương phản + bão hoà', { sang: 0.2, tuongPhan: 0.3, baoHoa: 0.4 }],
    ['nhiệt độ ấm', { nhietDo: 0.5 }],
    ['nhiệt độ lạnh', { nhietDo: -0.6 }],
    ['đường cong', { duongCong: [[0, 0.05], [0.5, 0.6], [1, 0.95]] }],
    ['tổ hợp LUT 80 % + nhiệt độ + bão hoà + tương phản + đường cong', { lut: 'x', lutManh: 0.8, nhietDo: 0.3, baoHoa: 0.2, tuongPhan: 0.2, duongCong: [[0, 0], [0.5, 0.55], [1, 1]] }],
  ];
  it.each(ca)('xem trước (LUT nướng) ≈ bản xuất: %s — ΔE00 TB < 1,5', (ten, x) => {
    const m = { ...MAU_MAC_DINH, ...x } as MauToanBai;
    const lut = m.lut ? f('am.cube') : null;
    const xem = apLut(nuong(m, lut), khung([]));
    const xuat = khung(locMau(m, lut, '[0:v]', '[mx]'));
    const d = soO(xem, xuat);
    const goc = soO(khung([]), xuat); // để chắc phép thử có nghĩa: chỉnh màu phải đổi hình thấy rõ
    expect(goc.tb).toBeGreaterThan(2);
    if (process.env.CTLT_IN_DO) console.log(`[đo] ${ten}: ΔE00 TB ${d.tb.toFixed(2)} · lớn nhất ${d.max.toFixed(2)} (chưa chỉnh màu ${goc.tb.toFixed(2)})`);
    expect(d.tb).toBeLessThan(1.5);
    expect(d.max).toBeLessThan(4);
  }, 30_000);

  it('dự án cũ: bản xuất KHÔNG đổi (lệnh ffmpeg ghim nguyên văn) và xem trước nay khớp bản xuất', () => {
    const m = chuanHoaMau(MAU_CU);
    expect(m).toMatchObject(MAU_CU);
    expect(locMau(m, '/kho/mau/am.cube', '[vh]', '[vc]')).toEqual([
      "[vh]setparams=colorspace=bt709:color_primaries=bt709:color_trc=bt709:range=tv,format=rgba,split=2[mau1][mau2]",
      "[mau2]lut3d=file='/kho/mau/am.cube':interp=tetrahedral,format=gbrp[mau3]",
      '[mau1]format=gbrp[mau4]',
      '[mau4][mau3]blend=all_mode=normal:all_opacity=0.7,setparams=colorspace=bt709:color_primaries=bt709:color_trc=bt709:range=tv,format=yuv420p[mau5]',
      '[mau5]setparams=colorspace=bt709:color_primaries=bt709:color_trc=bt709:range=tv,format=rgba,colortemperature=temperature=5300:mix=0.46,setparams=colorspace=bt709:color_primaries=bt709:color_trc=bt709:range=tv,format=yuv420p,eq=brightness=0.025:contrast=1.1:saturation=1.3,vignette=angle=0.38,noise=c0s=9:c0f=t+u[mau6]',
      '[mau6]null[vc]',
    ]);
    // Xem trước: phần theo-điểm-ảnh (LUT 70 % + nhiệt độ + eq) qua LUT nướng; tối viền + hạt vẫn là lớp phủ CSS như cũ ⇒ so
    // với bản xuất bỏ đúng hai thứ đó (chúng phụ thuộc vị trí / thời gian, không nằm trong một LUT được).
    const xem = apLut(nuong(m, f('am.cube')), khung([]));
    const xuat = khung(locMau({ ...m, hat: 0, toiVien: 0 }, f('am.cube'), '[0:v]', '[mx]'));
    expect(soO(xem, xuat).tb).toBeLessThan(1.5);
  }, 30_000);
});
