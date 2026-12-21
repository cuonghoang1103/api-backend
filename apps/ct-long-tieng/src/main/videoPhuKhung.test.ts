/**
 * KHUNGVP (21/12/2026) — video phủ (góc máy multicam / B-roll / PiP) đặt ở giây dựng LỆCH lưới khung phải hiện đúng khung
 * nguồn gần nhất với giờ dựng, và ô cuối của cửa [batDau, batDau + dài) không được lộ hình nền. Chạy CHÍNH chuỗi lọc của
 * bản xuất (`dungLenhXuat`) bằng ffmpeg-static trên nguồn mã hoá số khung vào độ sáng.
 * Tái hiện lỗi cũ: góc máy từ 10,517 s hiện khung nguồn SỚM một khung (+37 ms so với tiếng) và góc 1 loé một khung ở
 * 17,233 s giữa góc 2 → góc 3 (đo 21/12 trên nguồn tổng hợp, ctlt-multicam-thu).
 */
import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { chayFf } from './doAm';
import { dungLenhXuat, type ThamSoXuat } from '../shared/lenhXuat';

const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'ctlt-vp-khung-'));
const FPS = 30;
/** Độ sáng khung n của nguồn phủ: 20 + 5n (n < 40); nền = đen (16). */
const sang = (n: number) => 20 + 5 * n;
const LOC_PHU = `color=c=black:s=32x32:r=30:d=1.4,format=gray,geq=lum='${sang(0)}+5*N'`;

function taoNguon(): { nen: string; phu: string } {
  const nen = path.join(tam, 'nen.mp4');
  const phu = path.join(tam, 'phu.mp4');
  const x264 = ['-c:v', 'libx264', '-preset', 'ultrafast', '-qp', '0', '-pix_fmt', 'yuv420p', '-g', '10'];
  for (const [tep, loc] of [[nen, 'color=c=black:s=32x32:r=30:d=4'], [phu, LOC_PHU]] as const) {
    const r = chayFf(['-y', '-v', 'error', '-f', 'lavfi', '-i', loc, ...x264, tep]);
    if (r.ma !== 0) throw new Error(r.err);
  }
  return { nen, phu };
}

/** Độ sáng trung bình từng khung của tệp xuất. */
function docSang(tep: string): number[] {
  const r = chayFf(['-v', 'error', '-i', tep, '-vf', 'scale=1:1:flags=area,format=gray', '-f', 'rawvideo', 'pipe:1'], true);
  if (r.ma !== 0) throw new Error(r.err);
  return [...r.out];
}

describe('video phủ lệch lưới khung (KHUNGVP)', () => {
  it('mỗi ô trong [batDau, batDau+dài) hiện khung nguồn GẦN NHẤT với giờ dựng, không lộ nền, ngoài cửa không phủ', () => {
    const { nen, phu } = taoNguon();
    const a = 0.613; const batDau = 1.517; const dai = 0.6;
    const ra = path.join(tam, 'ra.mp4');
    const t: ThamSoXuat = {
      clip: [{ tep: nen, a: 0, b: 4, coAm: false, amLuong: 1, vua: { kieu: 'gian' } }],
      amPhu: [], rong: 32, cao: 32, fps: FPS, coTieng: false, dsPhu: null, phuDeMem: [], maHoa: 'libx264', chatLuong: '720p', ra,
      videoPhu: [{ tep: phu, a, b: a + dai, batDau, vua: 'phu', x: 0.5, y: 0.5, rong: 1, bo: 0, khoaMau: null }],
    };
    const args = dungLenhXuat(t).filter((x) => x !== '-progress' && x !== 'pipe:1' && x !== '-nostats').slice(2); // bỏ -hide_banner -nostdin (chayFf tự thêm)
    const r = chayFf(args);
    expect(r.ma, r.err).toBe(0);
    const L = docSang(ra);
    const dau = Math.ceil(batDau * FPS - 1e-9); // ô đầu ≥ batDau: 46
    const cuoi = Math.ceil((batDau + dai) * FPS - 1e-9) - 1; // ô cuối < batDau + dài: 63
    for (let k = dau - 3; k <= cuoi + 3; k += 1) {
      const trong = k >= dau && k <= cuoi;
      if (!trong) { expect(L[k], `ô ${k} ngoài cửa phải là nền`).toBeLessThan(19); continue; }
      const nKyVong = Math.round((a + (k / FPS - batDau)) * FPS); // khung nguồn gần nhất với giờ dựng của ô k
      const n = Math.round((L[k] - 20) / 5);
      expect(L[k], `ô ${k} lộ nền`).toBeGreaterThan(19);
      expect(n, `ô ${k}: khung phủ ${n}, kỳ vọng ${nKyVong}`).toBe(nKyVong);
    }
  });
});
