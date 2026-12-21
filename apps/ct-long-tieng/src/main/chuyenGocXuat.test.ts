/**
 * CHUYENGOC (21/12/2026) — "Qua đen" / "Chớp trắng" ở chỗ nối mà góc multicam 2..4 đang phủ: trước đây bản xuất KHÔNG thấy
 * chuyển cảnh (xfade nằm trong luồng clip góc 1, góc phủ đè sau ⇒ độ sáng phẳng 49,4 suốt cửa trong phép thử thật). Nay lớp
 * màu cùng đường cong phủ lên góc ⇒ khung trong cửa phải GIỐNG bản không có góc mà clip mang đúng hình của góc. MCVUA — góc
 * phụ "giống góc 1" cắt theo reX/reY / nền mờ. Chạy ffmpeg thật (ffmpeg-static) trên nguồn tự sinh.
 */
import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { chayFf } from './doAm';
import { dungLenhXuat, type ThamSoXuat } from '../shared/lenhXuat';

const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'ctlt-chuyen-goc-'));
const CO = 32;

function nguon(ten: string, lavfi: string): string {
  const tep = path.join(tam, `${ten}.mp4`);
  const r = chayFf(['-y', '-v', 'error', '-f', 'lavfi', '-i', lavfi, '-c:v', 'libx264', '-preset', 'ultrafast', '-qp', '0', '-pix_fmt', 'yuv420p', '-g', '10', tep]);
  if (r.ma !== 0) throw new Error(r.err);
  return tep;
}

function docKhung(tep: string, w: number, h: number): Uint8Array[] {
  const r = chayFf(['-v', 'error', '-i', tep, '-vf', 'format=gray', '-f', 'rawvideo', 'pipe:1'], true);
  if (r.ma !== 0) throw new Error(r.err);
  const n = w * h;
  return Array.from({ length: Math.floor(r.out.length / n) }, (_, k) => r.out.subarray(k * n, (k + 1) * n));
}
const tb = (a: Uint8Array) => a.reduce((s, x) => s + x, 0) / a.length;

function xuat(t: Omit<ThamSoXuat, 'ra'>, ten: string, w = CO, h = CO): Uint8Array[] {
  const ra = path.join(tam, `${ten}.mp4`);
  const args = dungLenhXuat({ ...t, ra }).filter((x) => x !== '-progress' && x !== 'pipe:1' && x !== '-nostats').slice(2);
  const r = chayFf(args);
  expect(r.ma, r.err).toBe(0);
  return docKhung(ra, w, h);
}

const chung = (tep: string, kieu: string): Omit<ThamSoXuat, 'ra'> => ({
  clip: [{ tep, a: 0, b: 2, coAm: false, amLuong: 1, vua: { kieu: 'gian' } }, { tep, a: 2, b: 4, coAm: false, amLuong: 1, vua: { kieu: 'gian' }, chuyen: { kieu, dai: 1 } }],
  amPhu: [], rong: CO, cao: CO, fps: 30, coTieng: false, dsPhu: null, phuDeMem: [], maHoa: 'libx264', chatLuong: '720p',
});

describe('chuyển cảnh màu trên góc multicam (CHUYENGOC)', () => {
  const toi = nguon('toi', `color=c=0x505050:s=${CO}x${CO}:r=30:d=4`);
  const goc = nguon('goc', `color=c=0x969696:s=${CO}x${CO}:r=30:d=4`);
  it.each([['den'], ['flash']] as const)('%s: góc phủ cả / nửa cửa ⇒ khớp bản tham chiếu ±3 mức; không cờ goc ⇒ phẳng (lỗi cũ)', (kieu) => {
    const ref = xuat({ ...chung(goc, kieu), videoPhu: [] }, `ref-${kieu}`).map(tb);
    const vp = (batDau: number, laGoc: boolean) => ({ tep: goc, a: batDau, b: 3.5, batDau, vua: 'phu' as const, x: 0.5, y: 0.5, rong: 1, bo: 0, khoaMau: null, ...(laGoc ? { goc: true } : {}) });
    const ca = xuat({ ...chung(toi, kieu), videoPhu: [vp(1, true)] }, `ca-${kieu}`).map(tb);
    const nua = xuat({ ...chung(toi, kieu), videoPhu: [vp(2, true)] }, `nua-${kieu}`).map(tb);
    const cu = xuat({ ...chung(toi, kieu), videoPhu: [vp(1, false)] }, `cu-${kieu}`).map(tb);
    let lechCu = 0;
    for (let k = 45; k <= 74; k += 1) {
      expect(Math.abs(ca[k] - ref[k]), `cả cửa, khung ${k}`).toBeLessThanOrEqual(3);
      if (k >= 60) expect(Math.abs(nua[k] - ref[k]), `nửa sau, khung ${k}`).toBeLessThanOrEqual(3);
      lechCu = Math.max(lechCu, Math.abs(cu[k] - ref[k]));
    }
    expect(lechCu).toBeGreaterThan(30);
    // Ngoài cửa: hình góc nguyên vẹn.
    for (const k of [35, 80, 100]) expect(Math.abs(ca[k] - ref[k])).toBeLessThanOrEqual(1);
  });
});

describe('góc phụ "giống góc 1" (MCVUA)', () => {
  // Góc 16:9 nửa trái trắng / nửa phải đen; khung xuất vuông.
  const goc = nguon('goc169', 'color=c=black:s=256x144:r=30:d=3,drawbox=x=0:y=0:w=128:h=144:color=white:t=fill');
  const nen = nguon('nen', 'color=c=0x505050:s=144x144:r=30:d=3');
  const t0 = (videoPhu: ThamSoXuat['videoPhu']): Omit<ThamSoXuat, 'ra'> => ({
    clip: [{ tep: nen, a: 0, b: 3, coAm: false, amLuong: 1, vua: { kieu: 'gian' } }],
    amPhu: [], rong: 144, cao: 144, fps: 30, coTieng: false, dsPhu: null, phuDeMem: [], maHoa: 'libx264', chatLuong: '720p', videoPhu,
  });
  const vp = { tep: goc, a: 0.5, b: 2.5, batDau: 0.5, vua: 'phu' as const, x: 0.5, y: 0.5, rong: 1, bo: 0, khoaMau: null, goc: true };
  const phanTrang = (a: Uint8Array) => a.filter((x) => x > 128).length / a.length;
  it('cắt phủ (mặc định) lấy giữa; giống góc 1 + cắt reX=0 lấy mép trái; nền mờ: hình giữa + nền là chính góc đã làm mờ', () => {
    const giua = xuat(t0([vp]), 'vua-giua', 144, 144)[45];
    const trai = xuat(t0([{ ...vp, vuaGoc: { kieu: 'cat', x: 0, y: 0, rong: 144, cao: 144 } }]), 'vua-trai', 144, 144)[45];
    expect(phanTrang(giua)).toBeGreaterThan(0.45);
    expect(phanTrang(giua)).toBeLessThan(0.55);
    expect(phanTrang(trai)).toBeGreaterThan(0.85);
    const mo = xuat(t0([{ ...vp, vuaGoc: { kieu: 'nen-mo' } }]), 'vua-nenmo', 144, 144)[45];
    const dong = (y: number, x0: number, x1: number) => { let s = 0; for (let x = x0; x < x1; x += 1) s += mo[y * 144 + x]; return s / (x1 - x0); };
    // Hàng giữa: nửa trái trắng, nửa phải đen (vừa khung, không cắt). Hàng trên cùng (vùng nền): mờ nhưng trái sáng hơn phải rõ.
    expect(dong(72, 10, 60)).toBeGreaterThan(200);
    expect(dong(72, 84, 134)).toBeLessThan(40);
    expect(dong(4, 0, 40) - dong(4, 104, 144)).toBeGreaterThan(60);
  });
});
