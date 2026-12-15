/**
 * Bắt nhịp một tệp âm thanh/video trên máy: ffmpeg giải mã PCM mono 22050 Hz (tối đa 20 phút) ⇒ `phatHienNhip`
 * (thuần JS, không Python). Kết quả giữ trong thư mục tư liệu theo khoá tệp — bắt lại tức thì.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { NHIP_TAN_SO, phatHienNhip, type KetQuaNhip } from '../shared/nhip';
import { khoaTepCua, layFfmpeg } from './doVideo';
import { kiemHuy, theoMuc } from './huyTheoMuc';
import { TEN_VIEC_HUY } from '../shared/huyMuc';
import { thuMucTuLieu } from './tuLieu';

const TRAN_GIAY = 1200;

export async function nhipCuaTep(p: string, goiYBpm?: number | null): Promise<KetQuaNhip> {
  const st = await fsp.stat(p);
  const tep = path.join(thuMucTuLieu(), `${khoaTepCua(p, st)}.nhip${goiYBpm ? `-${Math.round(goiYBpm * 10)}` : ''}.json`);
  if (fs.existsSync(tep)) {
    try { return JSON.parse(await fsp.readFile(tep, 'utf8')) as KetQuaNhip; } catch { /* đọc lại */ }
  }
  const ff = await layFfmpeg();
  if (!ff) throw new Error('Không tìm thấy ffmpeg.');
  const pcm = await new Promise<Float32Array>((resolve, reject) => {
    const proc = theoMuc(spawn(ff, ['-hide_banner', '-nostdin', '-v', 'error', '-i', p, '-vn', '-ac', '1', '-ar', String(NHIP_TAN_SO), '-t', String(TRAN_GIAY), '-f', 'f32le', 'pipe:1'], { windowsHide: true, stdio: ['ignore', 'pipe', 'ignore'] }));
    const phan: Buffer[] = [];
    proc.stdout.on('data', (b: Buffer) => phan.push(b));
    proc.on('error', reject);
    proc.on('close', (ma) => {
      const buf = Buffer.concat(phan);
      if (ma !== 0 && !buf.length) { reject(new Error('ffmpeg không giải mã được âm thanh.')); return; }
      const ab = new ArrayBuffer(buf.length - (buf.length % 4));
      new Uint8Array(ab).set(buf.subarray(0, ab.byteLength));
      resolve(new Float32Array(ab));
    });
  }).catch((e: unknown) => { kiemHuy(TEN_VIEC_HUY.nhip); throw e; });
  kiemHuy(TEN_VIEC_HUY.nhip); // bị giết giữa chừng ⇒ PCM cụt: không dò nhịp, không ghi bộ đệm sai
  const kq = phatHienNhip(pcm, goiYBpm);
  await fsp.mkdir(thuMucTuLieu(), { recursive: true });
  await fsp.writeFile(tep, JSON.stringify(kq));
  return kq;
}
