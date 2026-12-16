/**
 * Đo video (thời lượng, kích thước) + tạo ảnh thu nhỏ bằng ffmpeg — có bộ đệm theo (đường dẫn, cỡ, mtime) để
 * thư viện mở lần sau không phải chạy lại ffmpeg. Ảnh thu nhỏ nằm ở `<dữ liệu app>/anh-nho/<sha>.jpg`, phục vụ qua
 * `ctlt-media://anh-nho/<sha>.jpg`. Chạy tối đa 2 ffmpeg cùng lúc (thư viện lớn cuộn nhanh không làm treo máy).
 */
import { app } from 'electron';
import { execFile } from 'node:child_process';
import { theoMuc } from './huyTheoMuc';
import crypto from 'node:crypto';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { chuoiKhoaTep } from '../shared/khoaTep';
import { docDacTinh } from '../shared/lenhXuat';
import { docJson, ghiJson } from './kho';
import { timFfmpeg } from './ytdlp';

export const thuMucAnhNho = () => path.join(app.getPath('userData'), 'anh-nho');

let ffmpegPromise: Promise<string | null> | null = null;
export const layFfmpeg = () => (ffmpegPromise ??= timFfmpeg());
/** Đổi tệp ffmpeg dùng chung (hàng đợi dựng đêm bọc ffmpeg ít luồng). */
export const datFfmpeg = (p: string): void => { ffmpegPromise = Promise.resolve(p); };

// Hàng chờ đơn giản: tối đa 2 tiến trình.
let dangChay = 0;
const cho: Array<() => void> = [];
async function trongHang<T>(fn: () => Promise<T>): Promise<T> {
  if (dangChay >= 2) await new Promise<void>((r) => cho.push(r));
  dangChay += 1;
  try { return await fn(); } finally { dangChay -= 1; cho.shift()?.(); }
}

export const khoaTepCua = khoaTepXuat;

/** `huyDuoc` = việc nặng của trình dựng: người dùng đổi dự án ⇒ giết ffmpeg (huyTheoMuc). Xuất video KHÔNG bật. */
export function chayFfmpeg(args: string[], hetGio = 60_000, huyDuoc = false): Promise<{ ma: number; loi: string }> {
  return layFfmpeg().then((ff) => new Promise((resolve) => {
    if (!ff) { resolve({ ma: -1, loi: 'Không tìm thấy ffmpeg' }); return; }
    const p = execFile(ff, args, { timeout: hetGio, windowsHide: true, maxBuffer: 8 * 1024 * 1024 }, (err, _out, stderr) => {
      const code = (err as { code?: unknown } | null)?.code;
      resolve({ ma: err ? (typeof code === 'number' ? code : 1) : 0, loi: String(stderr) });
    });
    if (huyDuoc) theoMuc(p);
  }));
}

export interface DacTinh { thoiLuong: number | null; rong: number | null; cao: number | null; codec?: string | null; coAm?: boolean; hdr?: 'hlg' | 'pq' | null; /** Ma trận khung xem (Chromium) dùng — `mau709.ts › maTranXem`. */ maTran?: '601' | '709' }

const TEP_DO = 'do-video.json';
let boDem: Record<string, DacTinh> | null = null;
function khoaTepXuat(p: string, st: fs.Stats): string { return khoaTep(p, st); }
const khoaTep = (p: string, st: fs.Stats) => crypto.createHash('sha1').update(chuoiKhoaTep(p, st)).digest('hex');

/** Đo một tệp video (có bộ đệm). Hỏng ⇒ toàn null. */
export async function doTep(p: string): Promise<DacTinh> {
  let st: fs.Stats;
  try { st = await fsp.stat(p); } catch { return { thoiLuong: null, rong: null, cao: null, codec: null, coAm: false, hdr: null }; }
  boDem ??= docJson<Record<string, DacTinh>>(TEP_DO) ?? {};
  const k = khoaTep(p, st);
  if (boDem[k] && boDem[k].codec !== undefined && boDem[k].hdr !== undefined && boDem[k].maTran !== undefined) return boDem[k]; // mục đo từ bản cũ (chưa có codec / hdr / ma trận) ⇒ đo lại
  const r = await trongHang(() => chayFfmpeg(['-hide_banner', '-nostdin', '-i', p], 20_000));
  const d = docDacTinh(r.loi);
  if (d.thoiLuong !== null) {
    boDem[k] = d;
    void ghiJson(TEP_DO, boDem);
  }
  return d;
}

const dangTao = new Map<string, Promise<string | null>>();

/** Ảnh thu nhỏ 480px tại giây thứ ~8% (tối đa 20 s) của video. Trả tên tệp trong thuMucAnhNho, hoặc null. */
export function anhNhoCua(p: string): Promise<string | null> {
  const viec = (async () => {
    let st: fs.Stats;
    try { st = await fsp.stat(p); } catch { return null; }
    const ten = `${khoaTep(p, st)}.jpg`;
    const dich = path.join(thuMucAnhNho(), ten);
    if (fs.existsSync(dich)) return ten;
    const d = await doTep(p);
    const t = d.thoiLuong ? Math.min(20, Math.max(1, d.thoiLuong * 0.08)) : 3;
    await fsp.mkdir(thuMucAnhNho(), { recursive: true });
    const tam = `${dich}.tam.jpg`;
    const r = await trongHang(() => chayFfmpeg(['-hide_banner', '-nostdin', '-y', '-v', 'error', '-ss', String(t), '-i', p, '-frames:v', '1', '-vf', 'scale=480:-2', '-q:v', '4', tam], 30_000));
    if (r.ma !== 0 || !fs.existsSync(tam)) { await fsp.rm(tam, { force: true }); return null; }
    await fsp.rename(tam, dich);
    return ten;
  })();
  const cu = dangTao.get(p);
  if (cu) return cu;
  dangTao.set(p, viec);
  return viec.finally(() => dangTao.delete(p));
}

/** Mọi bộ mã hoá hình dùng được cho bản XUẤT (thêm HEVC VideoToolbox) — `thuTuMaHoa` của lenhXuat lọc theo danh sách này. */
let maHoaXuatPromise: Promise<string[]> | null = null;
export function dsMaHoaXuat(): Promise<string[]> {
  maHoaXuatPromise ??= layFfmpeg().then((ff) => new Promise((resolve) => {
    if (!ff) { resolve([]); return; }
    execFile(ff, ['-hide_banner', '-encoders'], { timeout: 15_000, windowsHide: true, maxBuffer: 8 * 1024 * 1024 }, (_e, out) => {
      const s = String(out);
      const mac = process.platform === 'darwin';
      resolve([
        ...(mac && /\bh264_videotoolbox\b/.test(s) ? ['h264_videotoolbox'] : []),
        ...(mac && /\bhevc_videotoolbox\b/.test(s) ? ['hevc_videotoolbox'] : []),
        ...(/\blibx264\b/.test(s) ? ['libx264'] : []),
      ]);
    });
  }));
  return maHoaXuatPromise;
}

/** Bộ mã hoá H.264 ffmpeg này có, theo thứ tự ưu tiên: VideoToolbox trên Mac (nhanh, dùng chip), rồi libx264. */
let maHoaPromise: Promise<Array<'h264_videotoolbox' | 'libx264'>> | null = null;
export function dsMaHoa(): Promise<Array<'h264_videotoolbox' | 'libx264'>> {
  maHoaPromise ??= layFfmpeg().then((ff) => new Promise((resolve) => {
    if (!ff) { resolve([]); return; }
    execFile(ff, ['-hide_banner', '-encoders'], { timeout: 15_000, windowsHide: true }, (_e, out) => {
      const s = String(out);
      const ds: Array<'h264_videotoolbox' | 'libx264'> = [];
      if (process.platform === 'darwin' && /\bh264_videotoolbox\b/.test(s)) ds.push('h264_videotoolbox');
      if (/\blibx264\b/.test(s)) ds.push('libx264');
      resolve(ds);
    });
  }));
  return maHoaPromise;
}
