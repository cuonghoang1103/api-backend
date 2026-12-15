/**
 * Đồng bộ theo sóng âm (I4) — phần MÁY: ffmpeg giải mã tiếng hai tệp ra PCM mono 8 kHz (tối đa 30 phút mỗi tệp) rồi
 * gọi `khopSong` (thuần, `shared/dongBo.ts`). Kết quả giữ ở thư mục tư liệu theo khoá cặp tệp — hỏi lại tức thì.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { khopSong, TAN_SO_DONG_BO, type KetQuaKhop } from '../shared/dongBo';
import { doTep, khoaTepCua, layFfmpeg } from './doVideo';
import { thuMucTuLieu } from './tuLieu';

/** Giải mã tối đa chừng này giây mỗi tệp (30 phút ⇒ 14,4 triệu mẫu ≈ 58 MB float). */
const TRAN_GIAY = 1800;
const PHIEN_BAN = 1;

export interface KetQuaDongBoTep extends KetQuaKhop {
  thoiLuongA: number;
  thoiLuongB: number;
  /** Có tệp dài hơn TRAN_GIAY bị cắt bớt khi phân tích. */
  catBot: boolean;
  msTinh: number;
}

/** PCM mono float `tanSo` Hz của luồng tiếng đầu tiên; tệp không có tiếng ⇒ lỗi rõ ràng. */
export async function rutPcm(p: string, tanSo = TAN_SO_DONG_BO, tranGiay = TRAN_GIAY): Promise<Float32Array> {
  const ff = await layFfmpeg();
  if (!ff) throw new Error('Không tìm thấy ffmpeg.');
  return new Promise<Float32Array>((resolve, reject) => {
    const proc = spawn(ff, ['-hide_banner', '-nostdin', '-v', 'error', '-i', p, '-map', '0:a:0', '-vn', '-ac', '1', '-ar', String(tanSo), '-t', String(tranGiay), '-f', 'f32le', 'pipe:1'],
      { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
    const phan: Buffer[] = [];
    let loi = '';
    proc.stdout.on('data', (b: Buffer) => phan.push(b));
    proc.stderr.on('data', (b: Buffer) => { if (loi.length < 2000) loi += String(b); });
    proc.on('error', reject);
    proc.on('close', (ma) => {
      const buf = Buffer.concat(phan);
      if (!buf.length) {
        reject(new Error(/matches no streams|does not contain any stream/i.test(loi) ? `${path.basename(p)} không có tiếng.` : `ffmpeg không giải mã được tiếng của ${path.basename(p)}${ma ? ` (mã ${ma})` : ''}.`));
        return;
      }
      const ab = new ArrayBuffer(buf.length - (buf.length % 4));
      new Uint8Array(ab).set(buf.subarray(0, ab.byteLength));
      resolve(new Float32Array(ab));
    });
  });
}

/** Khớp giờ tệp B theo tệp A: t_B = lech + toc · t_A. */
export async function dongBoHaiTep(pA: string, pB: string): Promise<KetQuaDongBoTep> {
  const [sa, sb] = await Promise.all([fsp.stat(pA), fsp.stat(pB)]);
  const tep = path.join(thuMucTuLieu(), `${khoaTepCua(pA, sa).slice(0, 20)}-${khoaTepCua(pB, sb).slice(0, 20)}.dong-bo-${PHIEN_BAN}.json`);
  if (fs.existsSync(tep)) {
    try { return JSON.parse(await fsp.readFile(tep, 'utf8')) as KetQuaDongBoTep; } catch { /* tính lại */ }
  }
  const t0 = Date.now();
  const [a, b] = await Promise.all([rutPcm(pA), rutPcm(pB)]);
  const kq = khopSong(a, b, TAN_SO_DONG_BO);
  const catBot = a.length >= TAN_SO_DONG_BO * TRAN_GIAY - 1 || b.length >= TAN_SO_DONG_BO * TRAN_GIAY - 1;
  if (catBot) kq.ghiChu.push(`Chỉ phân tích ${TRAN_GIAY / 60} phút đầu mỗi tệp.`);
  const [dA, dB] = await Promise.all([doTep(pA), doTep(pB)]);
  const ra: KetQuaDongBoTep = {
    ...kq, thoiLuongA: dA.thoiLuong ?? a.length / TAN_SO_DONG_BO, thoiLuongB: dB.thoiLuong ?? b.length / TAN_SO_DONG_BO, catBot, msTinh: Date.now() - t0,
  };
  await fsp.mkdir(thuMucTuLieu(), { recursive: true });
  await fsp.writeFile(tep, JSON.stringify(ra));
  return ra;
}
