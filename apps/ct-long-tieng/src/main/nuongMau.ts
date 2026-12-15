/**
 * Nướng màu toàn bài thành LUT 3D cho khung xem (shared/nuongMau.ts): chạy đúng `locMau` của bản xuất trên ảnh lưới.
 * Bộ nhớ đệm theo khoá thông số (16 mục gần nhất) + gộp các yêu cầu trùng đang chạy.
 */
import { spawn } from 'node:child_process';
import type { MauToanBai } from '../shared/hieuUng';
import { anhLuoi, khoaNuong, lenhNuong, lutTuAnh, mauNuongDuoc, N_NUONG } from '../shared/nuongMau';
import { layFfmpeg } from './doVideo';
import { tepTrongKho } from './khoStudio';

export interface KetQuaNuong { ok: boolean; loi?: string; khoa?: string; n?: number; du?: Float32Array | null; ms?: number }

const dem = new Map<string, Float32Array>();
const dang = new Map<string, Promise<KetQuaNuong>>();
let luoi: Buffer | null = null;

function chay(ff: string, args: string[], vao: Buffer): Promise<Buffer> {
  return new Promise((res, rej) => {
    const p = spawn(ff, args, { stdio: ['pipe', 'pipe', 'pipe'] });
    const ra: Buffer[] = [];
    let loi = '';
    p.stdout.on('data', (b: Buffer) => ra.push(b));
    p.stderr.on('data', (b: Buffer) => { loi += String(b); });
    p.on('error', rej);
    p.on('close', (ma) => (ma === 0 ? res(Buffer.concat(ra)) : rej(new Error(loi.trim().split('\n').pop() || `ffmpeg ${ma}`))));
    p.stdin.on('error', () => undefined);
    p.stdin.end(vao);
  });
}

/** Nướng `m` (màu toàn bài của dự án). Không có gì để nướng ⇒ ok, du = null. */
export function nuongMau(m: MauToanBai): Promise<KetQuaNuong> {
  const c = mauNuongDuoc(m);
  const khoa = khoaNuong(c);
  if (!c) return Promise.resolve({ ok: true, khoa, n: N_NUONG, du: null, ms: 0 });
  const co = dem.get(khoa);
  if (co) return Promise.resolve({ ok: true, khoa, n: N_NUONG, du: co, ms: 0 });
  const cu = dang.get(khoa);
  if (cu) return cu;
  const viec = (async (): Promise<KetQuaNuong> => {
    const t0 = Date.now();
    try {
      const lut = c.lut ? await tepTrongKho(c.lut) : null;
      if (c.lut && !lut) return { ok: false, loi: `Không tìm thấy bộ màu "${c.lutTen || c.lut}" trong kho.` };
      const ff = await layFfmpeg(); // bản gói: ffmpeg nằm ở app.asar.unpacked (require('ffmpeg-static') trỏ vào app.asar ⇒ ENOTDIR)
      if (!ff) return { ok: false, loi: 'Không tìm thấy ffmpeg.' };
      const { args, W, H } = lenhNuong(c, lut);
      luoi ??= anhLuoi();
      const ra = await chay(ff, args, luoi);
      if (ra.length !== W * H * 3) return { ok: false, loi: `Ảnh nướng sai cỡ (${ra.length}).` };
      const du = lutTuAnh(ra);
      dem.set(khoa, du);
      if (dem.size > 16) dem.delete(dem.keys().next().value as string);
      return { ok: true, khoa, n: N_NUONG, du, ms: Date.now() - t0 };
    } catch (e) {
      return { ok: false, loi: (e as Error).message };
    } finally { dang.delete(khoa); }
  })();
  dang.set(khoa, viec);
  return viec;
}
