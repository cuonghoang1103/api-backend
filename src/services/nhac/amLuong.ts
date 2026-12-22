/**
 * Đều âm lượng giữa các bài (đợt 2, 22/12/2026): đo LUFS + đỉnh thật bằng ffmpeg `ebur128`, KHÔNG sửa tệp.
 * Lúc phát, trình duyệt nhân hệ số để mọi bài về −14 LUFS, đỉnh không vượt −1 dB (`frontend/src/lib/nhac/deuAm.ts`).
 */
import { spawn } from 'node:child_process';
import type { Readable } from 'node:stream';

/** Đọc phần tổng kết cuối cùng của ffmpeg ebur128. null = im lặng hoặc không đọc được. */
export function docEbur128(log: string): { lufs: number; dinhDb: number } | null {
  const tk = log.slice(log.lastIndexOf('Summary:'));
  const lufs = Number(/I:\s+(-?[\d.]+) LUFS/.exec(tk)?.[1]);
  const dinhDb = Number(/Peak:\s+(-?[\d.]+) dBFS/.exec(tk)?.[1]);
  if (!Number.isFinite(lufs) || lufs <= -69 || !Number.isFinite(dinhDb)) return null;
  return { lufs, dinhDb };
}

export async function doAmLuong(vao: Buffer | Readable): Promise<{ lufs: number; dinhDb: number } | null> {
  return new Promise((xong) => {
    const ff = spawn(process.env.FFMPEG_PATH || 'ffmpeg', ['-hide_banner', '-nostats', '-threads', '1', '-i', 'pipe:0', '-map', '0:a:0', '-filter:a', 'ebur128=peak=true:framelog=quiet', '-f', 'null', '-']);
    let log = '';
    const hen = setTimeout(() => ff.kill('SIGKILL'), 120_000);
    ff.stderr.on('data', (c: Buffer) => { log = (log + c.toString()).slice(-8000); });
    ff.on('error', () => { clearTimeout(hen); xong(null); });
    ff.on('close', () => { clearTimeout(hen); xong(docEbur128(log)); });
    ff.stdin.on('error', () => { /* ffmpeg đóng sớm */ });
    if (Buffer.isBuffer(vao)) ff.stdin.end(vao);
    else { vao.on('error', () => ff.kill('SIGKILL')); vao.pipe(ff.stdin); }
  });
}
