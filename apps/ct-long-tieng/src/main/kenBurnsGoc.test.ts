/**
 * KBMC (21/12/2026) — Ken Burns của clip góc 1 phải áp CẢ lên góc multicam (video phủ kín khung) với CÙNG tiến độ: trước đây
 * góc 2..4 đứng yên trong khi góc 1 phóng dần ⇒ chuyển góc là mất chuyển động, về góc 1 thì hình nhảy cỡ (đo trên nguồn tổng
 * hợp: góc 1 tiLe 1,009 → 1,125, góc B/C luôn 1,000). Chạy ffmpeg thật (ffmpeg-static) trên nguồn 64×64 tự sinh.
 */
import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { chayFf } from './doAm';
import { dungLenhXuat, type ThamSoXuat } from '../shared/lenhXuat';

const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'ctlt-kb-goc-'));
const FPS = 30;
const CO = 256;

/** Ô vuông 96×96 giữa nền đen 256×256: phóng z ⇒ diện tích ×z². */
function taoNguon(ten: string, mau: string): string {
  const tep = path.join(tam, `${ten}.mp4`);
  const r = chayFf(['-y', '-v', 'error', '-f', 'lavfi', '-i', `color=c=black:s=256x256:r=30:d=4,drawbox=x=80:y=80:w=96:h=96:color=${mau}:t=fill`,
    '-c:v', 'libx264', '-preset', 'ultrafast', '-qp', '0', '-pix_fmt', 'yuv420p', '-g', '10', tep]);
  if (r.ma !== 0) throw new Error(r.err);
  return tep;
}

/** Diện tích ô vuông (số điểm sáng hơn nửa đường từ đen tới đỉnh của chính khung) — đo mức phóng, không phụ thuộc màu. */
function docDienTich(tep: string): number[] {
  const r = chayFf(['-v', 'error', '-i', tep, '-vf', 'format=gray', '-f', 'rawvideo', 'pipe:1'], true);
  if (r.ma !== 0) throw new Error(r.err);
  const n = CO * CO;
  return Array.from({ length: Math.floor(r.out.length / n) }, (_, k) => {
    let dinh = 0;
    for (let i = k * n; i < (k + 1) * n; i += 1) dinh = Math.max(dinh, r.out[i]);
    const nguong = 16 + (dinh - 16) / 2;
    let c = 0;
    for (let i = k * n; i < (k + 1) * n; i += 1) if (r.out[i] > nguong) c += 1;
    return c;
  });
}

function xuat(t: Omit<ThamSoXuat, 'ra'>, ten: string): number[] {
  const ra = path.join(tam, `${ten}.mp4`);
  const args = dungLenhXuat({ ...t, ra }).filter((x) => x !== '-progress' && x !== 'pipe:1' && x !== '-nostats').slice(2);
  const r = chayFf(args);
  expect(r.ma, r.err).toBe(0);
  return docDienTich(ra);
}

describe('Ken Burns trên góc multicam (KBMC)', () => {
  it('góc phủ kín khung phóng CÙNG mức với góc 1 ở mọi ô trong cửa; không có kb thì đứng yên (cách cũ)', () => {
    const goc1 = taoNguon('goc1', 'white');
    const goc2 = taoNguon('goc2', '0xA0A0A0');
    const batDau = 2.017; const dai = 1.5;
    const chung: Omit<ThamSoXuat, 'ra' | 'videoPhu'> = {
      clip: [{ tep: goc1, a: 0, b: 4, coAm: false, amLuong: 1, vua: { kieu: 'gian' }, chuyenDong: 'zoom-vao' }],
      amPhu: [], rong: CO, cao: CO, fps: FPS, coTieng: false, dsPhu: null, phuDeMem: [], maHoa: 'libx264', chatLuong: '720p',
    };
    const phu = { tep: goc2, a: batDau, b: batDau + dai, batDau, vua: 'phu' as const, x: 0.5, y: 0.5, rong: 1, bo: 0, khoaMau: null };
    const L1 = xuat({ ...chung, videoPhu: [] }, 'chi-goc1');
    const Lkb = xuat({ ...chung, videoPhu: [{ ...phu, kb: { kieu: 'zoom-vao', clip: 0 } }] }, 'goc2-kb');
    const Lcu = xuat({ ...chung, videoPhu: [phu] }, 'goc2-khong-kb');
    const dau = Math.ceil((batDau - 0.0005) * FPS - 1e-9);
    const cuoi = Math.ceil((batDau + dai - 0.0005) * FPS - 1e-9) - 1;
    // Cùng hình học ⇒ diện tích ô vuông của góc 2 = của góc 1 ở CÙNG ô (cùng z, cùng zoompan) — sai số viền ≤ 3 %.
    const tiSo = (L: number[]) => Array.from({ length: cuoi - dau + 1 }, (_, j) => L[dau + j] / L1[dau + j]);
    const kb = tiSo(Lkb);
    const cu = tiSo(Lcu);
    const xa = (ds: number[]) => Math.max(...ds.map((x) => Math.abs(x - 1)));
    expect(xa(kb), `diện tích góc 2 / góc 1 theo ô (có KB): ${kb.map((x) => x.toFixed(3)).join(' ')}`).toBeLessThan(0.03);
    // Đối chứng (cách cũ): góc 2 đứng yên ở z = 1 trong khi góc 1 đã phóng ~1,09–1,16 ⇒ diện tích lệch ≥ 15 %.
    expect(xa(cu)).toBeGreaterThan(0.15);
    // Ngoài cửa: hình góc 1 (sai số mã hoá ≤ 0,5 %).
    for (const k of [dau - 2, dau - 1, cuoi + 1, cuoi + 2]) expect(Math.abs(Lkb[k] / L1[k] - 1), `ô ${k}`).toBeLessThan(0.005);
  });
});
