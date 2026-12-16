/**
 * Tư liệu xem trước của một tệp video (proxy 720p, sóng âm, dải ảnh) — tạo NỀN theo yêu cầu, lưu ở
 * `<dữ liệu app>/tu-lieu/<sha1(đường dẫn, cỡ, mtime)>.*` (KHÔNG ghi vào thư mục thư viện), phục vụ qua
 * `ctlt-media://tu-lieu/<tên>`. Bản xuất luôn đọc tệp GỐC — proxy chỉ để xem/tua mượt.
 */
import { app } from 'electron';
import { spawn } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import type { TuLieu } from '../shared/ipc';
import { docTienDo } from '../shared/lenhXuat';
import { boCucDaiAnh, canProxy, lenhDaiAnh, lenhProxy, tinhSongAm, SONG_AM_TAN_SO, SONG_AM_TOC_DO, type DaiAnh } from '../shared/tuLieu';
import { chayFfmpeg, doTep, dsMaHoa, khoaTepCua, layFfmpeg } from './doVideo';

export const thuMucTuLieu = () => path.join(app.getPath('userData'), 'tu-lieu');

const tienDoProxy = new Map<string, number>();
const dangLam = new Map<string, Promise<void>>();
let hangProxy: Promise<void> = Promise.resolve();

/** Trạng thái tư liệu của tệp `p`; thiếu gì thì bắt đầu tạo nền và gọi `xong()` khi có thêm thứ mới. */
export async function layTuLieu(p: string, xong: () => void): Promise<TuLieu> {
  let st: fs.Stats;
  try { st = await fsp.stat(p); } catch { return { canProxy: false, proxy: null, tienDoProxy: null, songAm: null, daiAnh: null }; }
  const k = khoaTepCua(p, st);
  const goc = thuMucTuLieu();
  // LECHKHUNG — proxy giữ pts nguồn (`lenhProxy`) mang khoá MỚI: proxy cũ (lưới CFR, lệch bản xuất một khung) tự dựng lại.
  const d = await doTep(p);
  // MAU043 — proxy của nguồn ma trận 601 đổi sang 709 (`lenhProxy`) ⇒ khoá riêng, proxy cũ (lệch màu) tự dựng lại.
  const ma601 = d.maTran === '601' && !d.hdr;
  const kp = crypto.createHash('sha1').update(`${k}|proxy-pts${ma601 ? '|709' : ''}`).digest('hex');
  const tepProxy = path.join(goc, `${kp}.proxy.mp4`);
  const tepSong = path.join(goc, `${k}.song.bin`);
  const tepDai = path.join(goc, `${k}.dai.jpg`);
  const tepDaiJson = path.join(goc, `${k}.dai.json`);
  const can = canProxy(d);
  const ra: TuLieu = { canProxy: can, proxy: null, tienDoProxy: null, songAm: null, daiAnh: null };
  if (can && fs.existsSync(tepProxy)) ra.proxy = `ctlt-media://tu-lieu/${kp}.proxy.mp4`;
  if (fs.existsSync(tepSong)) ra.songAm = { tocDo: SONG_AM_TOC_DO, du: (await fsp.readFile(tepSong)).toString('base64') };
  if (fs.existsSync(tepDai) && fs.existsSync(tepDaiJson)) {
    try { ra.daiAnh = { ...(JSON.parse(await fsp.readFile(tepDaiJson, 'utf8')) as DaiAnh), url: `ctlt-media://tu-lieu/${k}.dai.jpg` }; } catch { /* tạo lại */ }
  }
  if (tienDoProxy.has(k)) ra.tienDoProxy = tienDoProxy.get(k)!;
  ra.khoa = k;
  ra.tach = fs.existsSync(path.join(goc, `${k}.giong.m4a`)) && fs.existsSync(path.join(goc, `${k}.nhac.m4a`))
    ? { giong: `ctlt-media://tu-lieu/${k}.giong.m4a`, nhac: `ctlt-media://tu-lieu/${k}.nhac.m4a` } : null;
  const thieu = (can && !ra.proxy) || !ra.songAm || !ra.daiAnh;
  if (thieu && !dangLam.has(k) && d.thoiLuong) {
    if (can && !ra.proxy) tienDoProxy.set(k, 0);
    const viec = (async () => {
      await fsp.mkdir(goc, { recursive: true });
      if (!ra.songAm && d.coAm !== false) { await taoSongAm(p, tepSong).catch(() => undefined); xong(); }
      if (!ra.daiAnh) {
        const b = boCucDaiAnh(d.thoiLuong!, d.rong ?? 1920, d.cao ?? 1080);
        const tam = `${tepDai}.tam.jpg`;
        // Có proxy thì đọc proxy (nhẹ hơn nhiều với 4K).
        const vao = ra.proxy ? tepProxy : p;
        const r = await chayFfmpeg(lenhDaiAnh(vao, tam, b, d.thoiLuong! > 600), 300_000);
        if (r.ma === 0 && fs.existsSync(tam)) {
          await fsp.rename(tam, tepDai);
          await fsp.writeFile(tepDaiJson, JSON.stringify(b));
          xong();
        } else await fsp.rm(tam, { force: true });
      }
      if (can && !ra.proxy) {
        const cho = hangProxy;
        let mo!: () => void;
        hangProxy = new Promise<void>((r) => { mo = r; });
        try {
          await cho;
          await taoProxy(p, tepProxy, d.rong ?? 1920, d.cao ?? 1080, d.thoiLuong!, ma601, (pt) => { tienDoProxy.set(k, pt); xong(); });
          if (fs.existsSync(tepProxy)) await fsp.rm(path.join(goc, `${k}.proxy.mp4`), { force: true }); // proxy lưới CFR cũ
          if (ma601 && fs.existsSync(tepProxy)) await fsp.rm(path.join(goc, `${crypto.createHash('sha1').update(`${k}|proxy-pts`).digest('hex')}.proxy.mp4`), { force: true }); // proxy lệch màu cũ
        } finally { tienDoProxy.delete(k); mo(); xong(); }
      }
    })().finally(() => dangLam.delete(k));
    dangLam.set(k, viec);
  }
  return ra;
}

async function taoSongAm(p: string, dich: string): Promise<void> {
  const ff = await layFfmpeg();
  if (!ff) throw new Error('Không có ffmpeg');
  const pcm = await new Promise<Buffer>((resolve, reject) => {
    const proc = spawn(ff, ['-hide_banner', '-nostdin', '-v', 'error', '-i', p, '-vn', '-ac', '1', '-ar', String(SONG_AM_TAN_SO), '-t', '10800', '-f', 's16le', 'pipe:1'], { windowsHide: true, stdio: ['ignore', 'pipe', 'ignore'] });
    const ds: Buffer[] = [];
    proc.stdout.on('data', (c: Buffer) => ds.push(c));
    proc.on('error', reject);
    proc.on('close', (ma) => (ma === 0 ? resolve(Buffer.concat(ds)) : reject(new Error(`ffmpeg ${ma}`))));
  });
  const mau = new Int16Array(pcm.buffer, pcm.byteOffset, Math.floor(pcm.byteLength / 2));
  const tam = `${dich}.tam`;
  await fsp.writeFile(tam, tinhSongAm(mau));
  await fsp.rename(tam, dich);
}

async function taoProxy(p: string, dich: string, rong: number, cao: number, dai: number, ma601: boolean, bao: (pt: number) => void): Promise<void> {
  const ff = await layFfmpeg();
  const ma = (await dsMaHoa())[0];
  if (!ff || !ma) return;
  const tam = `${dich}.part`;
  const chay = (maHoa: 'h264_videotoolbox' | 'libx264') => new Promise<number | null>((resolve) => {
    const proc = spawn(ff, lenhProxy(p, tam, maHoa, rong, cao, ma601), { windowsHide: true, stdio: ['ignore', 'pipe', 'ignore'] });
    // Việc NỀN: hạ ưu tiên để không tranh CPU với khung xem / bản xuất đang chạy (giải mã 4K HEVC ngốn nhiều nhân).
    try { if (proc.pid) os.setPriority(proc.pid, os.constants.priority.PRIORITY_LOW); } catch { /* tiến trình đã thoát */ }
    let du = '';
    let lan = 0;
    proc.stdout.on('data', (c: Buffer) => {
      du += c.toString();
      const dong = du.split('\n');
      du = dong.pop() ?? '';
      for (const x of dong) {
        const t = docTienDo(x);
        const bayGio = Date.now();
        if (t !== null && bayGio - lan > 500) { lan = bayGio; bao(Math.min(99, Math.round((t / dai) * 100))); }
      }
    });
    proc.on('error', () => resolve(-1));
    proc.on('close', resolve);
  });
  let kq = await chay(ma);
  if (kq !== 0 && ma === 'h264_videotoolbox') kq = await chay('libx264');
  if (kq === 0 && fs.existsSync(tam)) await fsp.rename(tam, dich);
  else await fsp.rm(tam, { force: true });
}
