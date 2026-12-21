/**
 * I3 — "Làm sạch tiếng thu" phần MÁY: đo tiếng (ồn nền, LUFS, đỉnh, RT60 ước lượng, học hồ sơ ồn từ đoạn im) và NGHE THỬ A/B
 * (gốc ⇄ đã làm sạch) một đoạn 10–20 s bằng ffmpeg ra tệp tạm. Chuỗi lọc lấy từ `shared/lamSachThu.ts › chuoiLamSach` — đúng
 * chuỗi bản xuất dùng.
 *
 * Tệp nghe thử nằm trong thư mục tư liệu với tên `<sha1>.giong.m4a` (giao thức `ctlt-media://tu-lieu/` đã phục vụ đúng mẫu này)
 * — chỉ giữ cặp mới nhất, cặp cũ bị xoá.
 */
import { spawn } from 'node:child_process';
import crypto from 'node:crypto';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { baoDb, chuanHoaLamSach, chuoiLamSach, docHoSoOn, doanDoNenAB, mucTrongDoan, timDoanIm, uocLuongRt60, type DoTieng } from '../shared/lamSachThu';
import { chayFfmpeg, layFfmpeg } from './doVideo';
import { thuMucTuLieu } from './tuLieu';

const SR = 16000;
const HOP = 0.01;

/** Giải mã tiếng ra mono f32 16 kHz (tối đa `dai` giây từ `tu`). */
async function docPcm(p: string, tu: number, dai: number, sr = SR): Promise<Float32Array> {
  const ff = await layFfmpeg();
  if (!ff) throw new Error('Không có ffmpeg.');
  return new Promise((resolve, reject) => {
    const pr = spawn(ff, ['-hide_banner', '-nostdin', '-v', 'error', ...(tu > 0 ? ['-ss', String(tu)] : []), '-t', String(dai), '-i', p, '-vn', '-ac', '1', '-ar', String(sr), '-f', 'f32le', '-'], { windowsHide: true });
    const ds: Buffer[] = [];
    let loi = '';
    pr.stdout.on('data', (c: Buffer) => ds.push(c));
    pr.stderr.on('data', (c: Buffer) => { loi += String(c); });
    pr.on('error', reject);
    pr.on('close', (ma) => {
      if (ma !== 0) { reject(new Error(`ffmpeg không đọc được tiếng: ${loi.trim().split('\n').slice(-1)[0] ?? ma}`)); return; }
      const b = Buffer.concat(ds);
      const ab = b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength - (b.byteLength % 4));
      resolve(new Float32Array(ab));
    });
  });
}

/** LUFS tích hợp + đỉnh mẫu (mono). */
async function doDoTo(p: string, tu: number, dai: number): Promise<{ lufs: number | null; dinhDb: number | null }> {
  const r = await chayFfmpeg(['-hide_banner', '-nostdin', '-nostats', ...(tu > 0 ? ['-ss', String(tu)] : []), '-t', String(dai), '-i', p, '-vn', '-ac', '1', '-af', 'ebur128=peak=sample', '-f', 'null', '-'], 300_000);
  const tom = r.loi.slice(r.loi.lastIndexOf('Summary:'));
  const I = /I:\s+(-?[\d.]+) LUFS/.exec(tom);
  const P = /Peak:\s+(-?[\d.]+|-inf) dBFS/.exec(tom);
  const lufs = I ? Number(I[1]) : null;
  const dinh = P && P[1] !== '-inf' ? Number(P[1]) : null;
  return { lufs: lufs !== null && Number.isFinite(lufs) && lufs > -69 ? lufs : null, dinhDb: dinh !== null && Number.isFinite(dinh) ? dinh : null };
}

/** Học hồ sơ ồn 15 dải: cho afftdn nghe đoạn [a, b] với `sn start/stop`, đọc dòng `bn=` nó in ra. */
async function hocHoSo(p: string, a: number, b: number): Promise<number[] | null> {
  const dai = Math.max(0.3, b - a);
  const r = await chayFfmpeg(['-hide_banner', '-nostdin', '-nostats', '-v', 'verbose', '-ss', String(a), '-t', String(dai), '-i', p, '-vn', '-ac', '1', '-ar', '48000',
    '-af', `asendcmd=c='0 afftdn sn start;${Math.max(0.1, dai - 0.05).toFixed(3)} afftdn sn stop',afftdn`, '-f', 'null', '-'], 60_000);
  return docHoSoOn(r.loi);
}

export const GIAY_DO_TOI_DA = 180;

/**
 * Đo tiếng thu của tệp `p` (tối đa 180 s đầu): LUFS, đỉnh, nền, RT60 ước lượng, đoạn im có ồn + hồ sơ ồn học từ đó.
 * `doan` = người chỉ đoạn im (giây nguồn) — bỏ trống thì tự tìm.
 */
export async function doTiengThu(p: string, doan?: { a: number; b: number } | null): Promise<{ ok: boolean; loi?: string; do?: DoTieng }> {
  try {
    const [pcm, to] = await Promise.all([docPcm(p, 0, GIAY_DO_TOI_DA), doDoTo(p, 0, GIAY_DO_TOI_DA)]);
    if (pcm.length < SR) return { ok: false, loi: 'Tệp quá ngắn hoặc không có tiếng.' };
    const e = baoDb(pcm, SR, HOP, 0.02);
    const e50 = baoDb(pcm, SR, 0.05, 0.05);
    let im = doan && doan.b - doan.a >= 0.3 ? { a: doan.a, b: doan.b, nenDb: NaN } : timDoanIm(e50, 0.05);
    if (im && !Number.isFinite(im.nenDb)) {
      const i0 = Math.round(im.a / 0.05); const i1 = Math.max(i0 + 1, Math.round(im.b / 0.05));
      const seg = e50.slice(i0, i1);
      im = { ...im, nenDb: seg.length ? Math.round(10 * Math.log10(seg.reduce((s, v) => s + 10 ** (v / 10), 0) / seg.length) * 10) / 10 : NaN };
    }
    const song = e50.filter((v) => v > -90).sort((x, y) => x - y);
    const nenDb = im && Number.isFinite(im.nenDb) ? im.nenDb : song.length ? Math.round(song[Math.floor(song.length * 0.1)] * 10) / 10 : null;
    const hoSo = im ? await hocHoSo(p, im.a, im.b) : null;
    return { ok: true, do: { lufs: to.lufs, dinhDb: to.dinhDb, nenDb, rt60: uocLuongRt60(e, HOP), doanIm: im ? { a: im.a, b: im.b } : null, hoSo } };
  } catch (e) { return { ok: false, loi: (e as Error).message }; }
}

/**
 * Số đo hai tệp nghe thử bằng CÙNG một thước: nền đo trong cùng một đoạn (giây trong đoạn nghe thử) cho cả gốc lẫn đã làm
 * sạch — `doanDoNenAB` chọn đoạn trên bản gốc (ưu tiên đoạn im của bước Dò). `tu` = giây nguồn của đầu đoạn.
 */
export async function doCapNghe(pGoc: string, pSach: string, tu: number, dai: number, doanDo?: { a: number; b: number } | null): Promise<[DoTieng, DoTieng]> {
  const [pcmG, pcmS, toG, toS] = await Promise.all([docPcm(pGoc, 0, 60), docPcm(pSach, 0, 60), doDoTo(pGoc, 0, 60), doDoTo(pSach, 0, 60)]);
  const eG = baoDb(pcmG, SR, 0.05, 0.05);
  const eS = baoDb(pcmS, SR, 0.05, 0.05);
  const w = doanDoNenAB(eG, 0.05, tu, dai, doanDo);
  const r3 = (x: number) => Math.round(x * 1000) / 1000;
  const chung = w ? { doanIm: { a: r3(tu + w.a), b: r3(tu + w.b) }, nguonNen: w.nguon } : { doanIm: null };
  const mot = (pcm: Float32Array, e: number[], to: { lufs: number | null; dinhDb: number | null }): DoTieng => ({
    lufs: to.lufs, dinhDb: to.dinhDb, nenDb: w ? mucTrongDoan(e, 0.05, w.a, w.b) : null, rt60: uocLuongRt60(baoDb(pcm, SR, HOP, 0.02), HOP), ...chung,
  });
  return [mot(pcmG, eG, toG), mot(pcmS, eS, toS)];
}

/** Sổ tên tệp nghe thử đã tạo (sống qua lần mở app) — chỉ xoá đúng tệp của mình, KHÔNG quét `*.giong.m4a` (trùng đuôi với tệp tách giọng demucs). */
const SO_NGHE = '.lam-sach-nghe.json';
async function donNgheCu(thu: string, giu: string[]): Promise<void> {
  let cu: unknown = [];
  try { cu = JSON.parse(await fsp.readFile(path.join(thu, SO_NGHE), 'utf8')); } catch { /* chưa có */ }
  for (const t of Array.isArray(cu) ? cu : []) {
    if (typeof t === 'string' && /^[a-f0-9]{40}\.giong\.m4a$/.test(t) && !giu.includes(t)) await fsp.rm(path.join(thu, t), { force: true });
  }
  await fsp.writeFile(path.join(thu, SO_NGHE), JSON.stringify(giu));
}
const urlTuLieu = (ten: string) => `ctlt-media://tu-lieu/${ten}`;

/**
 * Nghe thử A/B: cắt [a, b] của tệp `p` (nhân âm lượng clip), ra hai tệp — gốc và đã qua chuỗi làm sạch `cauHinh` — cùng
 * một lượt ffmpeg, rồi đo cả hai. Renderer cân mức hai bản theo `lufs` khi phát (A/B công bằng).
 */
export async function ngheThuLamSach(p: string, a: number, b: number, cauHinh: unknown, amLuong = 1, doanDo?: { a: number; b: number } | null): Promise<{
  ok: boolean; loi?: string; goc?: string; sach?: string; doGoc?: DoTieng; doSach?: DoTieng; a?: number; b?: number; chuoi?: string;
}> {
  const c = chuanHoaLamSach(cauHinh);
  if (!c) return { ok: false, loi: 'Cấu hình làm sạch không hợp lệ.' };
  const tu = Math.max(0, Number.isFinite(a) ? a : 0);
  const dai = Math.max(2, Math.min(30, (Number.isFinite(b) ? b : tu + 15) - tu));
  const chuoi = chuoiLamSach({ ...c, bat: true }, dai) ?? 'anull';
  const thu = thuMucTuLieu();
  await fsp.mkdir(thu, { recursive: true });
  const k = crypto.randomBytes(20).toString('hex');
  const k2 = crypto.createHash('sha1').update(`${k}:sach`).digest('hex');
  const tGoc = path.join(thu, `${k}.giong.m4a`);
  const tSach = path.join(thu, `${k2}.giong.m4a`);
  const vol = Math.max(0, Math.min(2, Number.isFinite(amLuong) ? amLuong : 1));
  const r = await chayFfmpeg(['-hide_banner', '-nostdin', '-y', '-v', 'error', '-ss', String(tu), '-t', String(dai), '-i', p, '-vn',
    '-filter_complex', `[0:a]aresample=48000,aformat=channel_layouts=stereo,volume=${vol},asplit=2[g][s];[s]${chuoi}[o]`,
    '-map', '[g]', '-c:a', 'aac', '-b:a', '192k', tGoc, '-map', '[o]', '-c:a', 'aac', '-b:a', '192k', tSach], 180_000);
  if (r.ma !== 0) { await Promise.all([tGoc, tSach].map((t) => fsp.rm(t, { force: true }))); return { ok: false, loi: `ffmpeg lỗi khi làm sạch: ${r.loi.trim().split('\n').slice(-2).join(' | ')}` }; }
  await donNgheCu(thu, [path.basename(tGoc), path.basename(tSach)]).catch(() => undefined);
  try {
    const [doGoc, doSach] = await doCapNghe(tGoc, tSach, tu, dai, doanDo);
    return { ok: true, goc: urlTuLieu(path.basename(tGoc)), sach: urlTuLieu(path.basename(tSach)), doGoc, doSach, a: tu, b: tu + dai, chuoi };
  } catch (e) { return { ok: false, loi: (e as Error).message }; }
}
