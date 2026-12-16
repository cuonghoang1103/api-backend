/**
 * Màu bản xuất = màu xem trước (MAU, 15/12/2026). Khung xem (Chromium) giải mã video HD theo BT.709 dải tv, kể cả tệp
 * không gắn thẻ. Bản xuất phải giữ đúng màu đó: đo THẬT bằng ffmpeg-static — thẻ màu (xám + vạch SMPTE + da) qua đúng
 * lệnh `dungLenhXuat` (có lớp phủ PNG như mọi bản xuất thật, có chỉnh màu RGB), giải mã bản ra theo 709 rồi so ΔE.
 * Trước khi sửa: overlay `format=auto` kéo cả khung sang rgba rồi về yuv420p theo 601, bản ra không thẻ ⇒ ΔE76 TB ≈ 3.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { docDacTinh, dungLenhXuat, vietDsPhu, type ClipXuat, type ThamSoXuat } from '../shared/lenhXuat';
import { MAU_MAC_DINH } from '../shared/hieuUng';
import { hdrTuLog, noiLocMau } from '../shared/mau709';
import { chayFf } from './doAm';

const W = 384;
const H = 256;
const O = 64; // ô 64×64 ⇒ 6×4 = 24 ô
const MAU: Array<[number, number, number]> = [
  [0, 0, 0], [64, 64, 64], [128, 128, 128], [192, 192, 192], [235, 235, 235], [255, 255, 255],
  [191, 191, 0], [0, 191, 191], [0, 191, 0], [191, 0, 191], [191, 0, 0], [0, 0, 191],
  [255, 0, 0], [0, 255, 0], [0, 0, 255], [194, 150, 130], [115, 82, 68], [224, 172, 140],
  [98, 122, 157], [214, 126, 44], [70, 148, 73], [231, 199, 31], [187, 86, 149], [8, 133, 161],
];

let tm = '';
const f = (ten: string) => path.join(tm, ten);

function lab([r, g, b]: number[]): number[] {
  const lin = (v: number) => { const x = v / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; };
  const R = lin(r), G = lin(g), B = lin(b);
  const fx = (t: number) => (t > 216 / 24389 ? Math.cbrt(t) : (841 / 108) * t + 4 / 29);
  const X = fx((0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.95047), Y = fx(0.2126 * R + 0.7152 * G + 0.0722 * B), Z = fx((0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.08883);
  return [116 * Y - 16, 500 * (X - Y), 200 * (Y - Z)];
}

/** ΔE76 trung bình + lớn nhất của 24 ô (trung vị vùng giữa ô) — khung giây 1 của `tep`, giải mã 709 tv. */
function doDeltaE(tep: string): { tb: number; max: number } {
  const r = chayFf(['-v', 'error', '-ss', '1', '-i', tep, '-frames:v', '1', '-vf', 'scale=in_color_matrix=bt709:in_range=tv:flags=accurate_rnd+full_chroma_int,format=rgb24', '-f', 'rawvideo', 'pipe:1'], true);
  expect(r.ma, r.err).toBe(0);
  const d = MAU.map((c, k) => {
    const x0 = (k % 6) * O + 16, y0 = Math.floor(k / 6) * O + 16;
    const kenh: number[][] = [[], [], []];
    for (let y = y0; y < y0 + 32; y += 2) for (let x = x0; x < x0 + 32; x += 2) for (let j = 0; j < 3; j += 1) kenh[j].push(r.out[(y * W + x) * 3 + j]);
    const giua = kenh.map((a) => a.sort((u, v) => u - v)[a.length >> 1]);
    const [a, b] = [lab(c), lab(giua)];
    return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  });
  return { tb: d.reduce((s, x) => s + x, 0) / d.length, max: Math.max(...d) };
}

beforeAll(() => {
  tm = fs.mkdtempSync(path.join(os.tmpdir(), 'ctlt-kiem-mau-'));
  const buf = Buffer.alloc(W * H * 3);
  MAU.forEach((c, k) => {
    for (let y = Math.floor(k / 6) * O; y < Math.floor(k / 6) * O + O; y += 1) for (let x = (k % 6) * O; x < (k % 6) * O + O; x += 1) buf.set(c, (y * W + x) * 3);
  });
  fs.writeFileSync(f('the.rgb'), buf);
  const vao = ['-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${W}x${H}`, '-r', '30', '-stream_loop', '-1', '-i', f('the.rgb'), '-t', '3', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-crf', '4'];
  expect(chayFf([...vao, '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', f('co-the.mp4')]).ma).toBe(0);
  // Không thẻ ma trận (như Pocket 3 / bản quay màn hình): ghi đè VUI về "không rõ".
  expect(chayFf(['-y', '-v', 'error', '-i', f('co-the.mp4'), '-c', 'copy', '-bsf:v', 'h264_metadata=colour_primaries=2:transfer_characteristics=2:matrix_coefficients=2', f('khong-the.mp4')]).ma).toBe(0);
  // MAU043 — nguồn SD thiếu thẻ mã hoá theo 601 (máy quay cũ, ffmpeg lavfi testsrc…): Chromium đọc nó theo 601.
  expect(chayFf([...vao.map((x) => (x.startsWith('scale=out_color_matrix') ? 'scale=out_color_matrix=bt601:out_range=tv,format=yuv420p' : x)), f('sd-601.mp4')]).ma).toBe(0);
  // Lớp phủ PNG trong suốt cỡ khung — mọi bản xuất thật đều có luồng này.
  expect(chayFf(['-y', '-v', 'error', '-f', 'lavfi', '-i', `color=c=black@0:s=${W}x${H},format=rgba`, '-frames:v', '1', f('phu.png')]).ma).toBe(0);
  fs.writeFileSync(f('phu.txt'), vietDsPhu([{ tep: f('phu.png'), dai: 3 }]));
}, 60_000);
afterAll(() => { if (tm) fs.rmSync(tm, { recursive: true, force: true }); });

function xuat(nguon: string, ra: string, them: Partial<ThamSoXuat> = {}, hdr?: ClipXuat['hdr'], maTran?: ClipXuat['maTran']): string[] {
  const clip: ClipXuat = { tep: f(nguon), a: 0, b: 3, coAm: false, amLuong: 1, vua: { kieu: 'gian' }, thoiLuongNguon: 3, ...(hdr ? { hdr } : {}), ...(maTran ? { maTran } : {}) };
  const args = dungLenhXuat({ clip: [clip], amPhu: [], rong: W, cao: H, fps: 30, coTieng: false, dsPhu: f('phu.txt'), phuDeMem: [], maHoa: 'libx264', chatLuong: '720p', ra: f(ra), ...them });
  const r = chayFf(args);
  expect(r.ma, r.err).toBe(0);
  return args;
}

describe('màu bản xuất khớp khung xem (BT.709, đo thật bằng ffmpeg)', () => {
  it('nguồn CÓ thẻ 709 ⇒ bản xuất giữ màu (ΔE76 TB < 1) và gắn thẻ bt709/tv', () => {
    const args = xuat('co-the.mp4', 'ra1.mp4');
    expect(args.join(' ')).toContain('-colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv');
    const d = doDeltaE(f('ra1.mp4'));
    expect(d.tb).toBeLessThan(1);
    expect(d.max).toBeLessThan(3);
    const p = chayFf(['-i', f('ra1.mp4')]);
    expect(p.err).toMatch(/yuv420p\(tv, bt709/);
  });

  it('clip không ghi ma trận (nguồn HD thiếu thẻ ⇒ Chromium đoán 709) ⇒ đi thẳng 709 (ΔE76 TB < 1)', () => {
    xuat('khong-the.mp4', 'ra2.mp4');
    const d = doDeltaE(f('ra2.mp4'));
    expect(d.tb).toBeLessThan(1);
    expect(d.max).toBeLessThan(3);
  });

  it('MAU043 — nguồn SD thiếu thẻ: đo ⇒ 601 (như Chromium), bản xuất đổi sang 709 giữ màu; thiếu bước đổi thì lệch hẳn', () => {
    const dt = docDacTinh(chayFf(['-hide_banner', '-i', f('sd-601.mp4')]).err);
    expect(dt.maTran).toBe('601');
    xuat('sd-601.mp4', 'sd-cu.mp4');
    xuat('sd-601.mp4', 'sd-moi.mp4', {}, undefined, dt.maTran);
    expect(doDeltaE(f('sd-cu.mp4')).tb).toBeGreaterThan(2);
    const d = doDeltaE(f('sd-moi.mp4'));
    expect(d.tb).toBeLessThan(1);
    expect(d.max).toBeLessThan(3);
    // Có chỉnh màu (khâu RGB): đổi ma trận xảy ra TRƯỚC, khâu RGB vẫn ghim 709.
    xuat('sd-601.mp4', 'sd-mau.mp4', { mau: { m: { ...MAU_MAC_DINH, duongCong: [[0, 0], [1, 1]], tuongPhan: 0.0001 }, lut: null, lopPhu: null } }, undefined, '601');
    expect(doDeltaE(f('sd-mau.mp4')).tb).toBeLessThan(1);
  });

  it('LUT đồng nhất (lut3d trên rgba; nhánh trộn 50 % qua gbrp) vẫn không đổi màu', () => {
    const n = 17;
    const dong = ['LUT_3D_SIZE 17'];
    for (let b = 0; b < n; b += 1) for (let g = 0; g < n; g += 1) for (let r = 0; r < n; r += 1) dong.push(`${r / (n - 1)} ${g / (n - 1)} ${b / (n - 1)}`);
    fs.writeFileSync(f('dong-nhat.cube'), `${dong.join('\n')}\n`);
    for (const lutManh of [1, 0.5]) {
      xuat('khong-the.mp4', `lut${lutManh}.mp4`, { mau: { m: { ...MAU_MAC_DINH, lut: 'x', lutManh }, lut: f('dong-nhat.cube'), lopPhu: null } });
      expect(doDeltaE(f(`lut${lutManh}.mp4`)).tb).toBeLessThan(1);
    }
  });

  it('nguồn HDR HLG/BT.2020 (iPhone) ⇒ đổi về SDR 709 ở đầu vào; thiếu bước này màu lệch hẳn', () => {
    // Thẻ màu SDR ⇒ HLG/2020 10-bit (trắng 203 nit) — như video iPhone HDR.
    const r = chayFf(['-y', '-v', 'error', '-i', f('co-the.mp4'), '-vf',
      'zscale=transferin=709:primariesin=709:matrixin=709:rangein=limited:transfer=arib-std-b67:primaries=2020:matrix=2020_ncl:range=limited:npl=203,format=yuv420p10le',
      '-c:v', 'libx265', '-x265-params', 'log-level=error:crf=6', '-colorspace', 'bt2020nc', '-color_primaries', 'bt2020', '-color_trc', 'arib-std-b67', '-color_range', 'tv', f('hlg.mp4')]);
    expect(r.ma, r.err).toBe(0);
    const log = chayFf(['-hide_banner', '-i', f('hlg.mp4')]).err;
    expect(hdrTuLog(log)).toBe('hlg');
    expect(hdrTuLog(chayFf(['-hide_banner', '-i', f('co-the.mp4')]).err)).toBe(null);
    xuat('hlg.mp4', 'hlg-cu.mp4');
    xuat('hlg.mp4', 'hlg-moi.mp4', {}, 'hlg');
    expect(doDeltaE(f('hlg-cu.mp4')).tb).toBeGreaterThan(3);
    expect(doDeltaE(f('hlg-moi.mp4')).tb).toBeLessThan(1.5);
  });

  it('chỉnh màu có khâu RGB (đường cong đồng nhất + bánh xe 0) vẫn không đổi màu', () => {
    const m = { ...MAU_MAC_DINH, duongCong: [[0, 0], [1, 1]] as Array<[number, number]>, tuongPhan: 0.0001 };
    xuat('khong-the.mp4', 'ra3.mp4', { mau: { m, lut: null, lopPhu: null } });
    const d = doDeltaE(f('ra3.mp4'));
    expect(d.tb).toBeLessThan(1);
  });
});

describe('noiLocMau — chèn đổi miền 709 tường minh', () => {
  it('RGB rồi YUV rồi RGB: mỗi lần đổi miền gắn thẻ 709 rồi đổi định dạng (rgba cho bộ lọc màu); kết thúc về YUV', () => {
    const T = 'setparams=colorspace=bt709:color_primaries=bt709:color_trc=bt709:range=tv';
    expect(noiLocMau(['colortemperature=temperature=5000', 'eq=contrast=1.2', 'curves=master=0/0 1/1']))
      .toBe(`${T},format=rgba,colortemperature=temperature=5000,${T},format=yuv420p,eq=contrast=1.2,${T},format=rgba,curves=master=0/0 1/1,${T},format=yuv420p`);
  });
  it('chỉ bộ lọc YUV / trung tính ⇒ không chèn gì', () => {
    expect(noiLocMau(['eq=brightness=0.1', 'vignette=angle=0.5'])).toBe('eq=brightness=0.1,vignette=angle=0.5');
  });
});
