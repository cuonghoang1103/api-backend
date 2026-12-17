/**
 * Tách người khỏi nền TRÊN MÁY (macOS, Apple Vision) — cho chữ sau người, xoá phông, reframe theo người.
 *
 * Tệp chạy `ctlt-tach-nguoi` (mã nguồn `native/tachNguoi.swift`):
 *   - bản cài: dựng sẵn lúc đóng gói ⇒ `resources/bin/` (asarUnpack);
 *   - chạy từ mã nguồn: tự dịch bằng `swiftc` (Xcode Command Line Tools) vào `<dữ liệu app>/bin/` lần đầu.
 * Windows / Linux: chưa có (trả lỗi rõ ràng, phần còn lại của bản xuất không bị ảnh hưởng).
 */
import { app } from 'electron';
import { execFile, spawn } from 'node:child_process';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { layFfmpeg } from './doVideo';
import { cauDung, theoMuc } from './huyTheoMuc';
import { TEN_VIEC_HUY } from '../shared/huyMuc';

const TEN = 'ctlt-tach-nguoi';
let tim: Promise<{ p: string | null; loi: string | null }> | null = null;

function nguonSwift(): string | null {
  for (const p of [path.join(app.getAppPath(), 'native', 'tachNguoi.swift'), path.join(app.getAppPath(), '..', 'native', 'tachNguoi.swift')]) {
    if (fs.existsSync(p)) return p;
  }
  return null;
}

/** Đường dẫn tệp chạy tách người (dịch lần đầu nếu cần). */
export function layTachNguoi(): Promise<{ p: string | null; loi: string | null }> {
  tim ??= (async () => {
    if (process.platform !== 'darwin') return { p: null, loi: 'Tách người hiện chỉ có trên macOS (Apple Vision).' };
    const dongGoi = path.join(app.getAppPath(), 'resources', 'bin', TEN).replace(`app.asar${path.sep}`, `app.asar.unpacked${path.sep}`);
    if (fs.existsSync(dongGoi)) return { p: dongGoi, loi: null };
    const ra = path.join(app.getPath('userData'), 'bin', TEN);
    const src = nguonSwift();
    if (fs.existsSync(ra) && (!src || fs.statSync(ra).mtimeMs >= fs.statSync(src).mtimeMs)) return { p: ra, loi: null };
    if (!src) return { p: null, loi: 'Bản cài thiếu công cụ tách người.' };
    await fsp.mkdir(path.dirname(ra), { recursive: true });
    const loi = await new Promise<string | null>((res) => {
      execFile('swiftc', ['-O', '-o', ra, src], { timeout: 180_000 }, (e, _o, se) => res(e ? (se || e.message).slice(-400) : null));
    });
    if (loi) { tim = null; return { p: null, loi: `Không dịch được công cụ tách người (cần Xcode Command Line Tools: xcode-select --install). ${loi}` }; }
    return { p: ra, loi: null };
  })();
  return tim;
}

/**
 * Cỡ mặt nạ: cạnh ngắn 720 px + mức `ky` (K3). Đo trên selfie 1050×1080 (164 khung, máy đang tải 12–17): 384 px mức `vua`
 * 63 ms/khung nhưng tóc thành một khối mờ; 720 px mức `ky` 66 ms/khung và ra TỪNG LỌN TÓC (mô hình `accurate` của Vision
 * làm việc ở cỡ lớn — cho nó khung 384 px là bỏ phí). Không phóng quá cỡ khung ra.
 */
export function coMat(W: number, H: number): { w: number; h: number } {
  const s = Math.min(1, 720 / Math.min(W, H));
  const chan = (n: number) => Math.max(16, Math.round(n / 2) * 2);
  return { w: chan(W * s), h: chan(H * s) };
}

/**
 * Đối số chế độ người (MATNGUOI047): `chinh` = chỉ người chính (+ người ngang cỡ ở đầu cảnh), bám theo thời gian — người đi
 * ngang không vào mặt nạ (macOS 14+, máy cũ hơn = mọi người như trước); `tat-ca` = mọi người. `oCat` = số thứ tự khung nơi
 * timeline cắt cảnh ⇒ chọn lại người chính đúng khung đó.
 */
export function thamSoNguoi(chiChinh: boolean, oCat: number[] = []): string[] {
  const c = [...new Set(oCat.filter((k) => Number.isInteger(k) && k > 0))].sort((a, b) => a - b);
  return [chiChinh ? 'chinh' : 'tat-ca', ...(c.length ? [c.join(',')] : [])];
}

/**
 * Mặt nạ người cho cả video `vao` (đã dựng, cùng thời gian với bản xuất) ⇒ `ra` (mkv xám, ffv1).
 * Ba tiến trình nối ống: ffmpeg giải mã BGRA → Vision → ffmpeg mã hoá. `oCat`: khung cắt cảnh của timeline (xem `thamSoNguoi`).
 */
export async function matNguoiVideo(
  vao: string, ra: string, W: number, H: number, fps: number, tong: number,
  bao: (daLam: number) => void, dk: { huy: () => boolean; giu: (p: { kill: () => void }) => void }, oCat: number[] = [],
): Promise<{ ok: boolean; loi?: string }> {
  const t = await layTachNguoi();
  if (!t.p) return { ok: false, loi: t.loi ?? 'Không có công cụ tách người.' };
  const ff = await layFfmpeg();
  if (!ff) return { ok: false, loi: 'Không có ffmpeg.' };
  const { w, h } = coMat(W, H);
  const giaiMa = spawn(ff, ['-hide_banner', '-nostdin', '-v', 'error', '-i', vao, '-vf', `fps=${fps},scale=${w}:${h}`, '-f', 'rawvideo', '-pix_fmt', 'bgra', '-'], { stdio: ['ignore', 'pipe', 'pipe'] });
  const vision = spawn(t.p, [String(w), String(h), 'ky', ...thamSoNguoi(true, oCat)], { stdio: ['pipe', 'pipe', 'pipe'] });
  const maHoa = spawn(ff, ['-hide_banner', '-nostdin', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'gray', '-s', `${w}x${h}`, '-r', String(fps), '-i', '-', '-c:v', 'ffv1', '-pix_fmt', 'gray', ra], { stdio: ['pipe', 'ignore', 'pipe'] });
  for (const p of [giaiMa, vision, maHoa]) dk.giu(p);
  giaiMa.stdout.pipe(vision.stdin);
  vision.stdout.pipe(maHoa.stdin);
  vision.stdin.on('error', () => undefined);
  maHoa.stdin.on('error', () => undefined);
  let loi = '';
  for (const p of [giaiMa, vision, maHoa]) p.stderr?.on('data', (c: Buffer) => { loi = (loi + c.toString()).slice(-2000); });
  let soByte = 0;
  const moiKhung = w * h;
  vision.stdout.on('data', (c: Buffer) => { soByte += c.length; bao(Math.min(tong, soByte / moiKhung / fps)); });
  const xong = (p: ReturnType<typeof spawn>) => new Promise<number | null>((res) => { p.on('close', (m) => res(m)); p.on('error', () => res(-1)); });
  const [m1, m2, m3] = await Promise.all([xong(giaiMa), xong(vision), xong(maHoa)]);
  if (dk.huy()) return { ok: false, loi: 'Đã huỷ.' };
  if (m1 !== 0 || m2 !== 0 || m3 !== 0 || !fs.existsSync(ra)) return { ok: false, loi: `Tách người lỗi: ${loi.trim().split('\n').filter((x) => !/^xong /.test(x)).slice(-2).join(' | ') || `mã ${m1}/${m2}/${m3}`}` };
  return { ok: true };
}

/**
 * Mặt nạ người của MỘT ảnh BGRA (xem trước khi dừng) ⇒ mảng xám. `chiChinh` mặc định = như bản xuất (người chính); bản đồ
 * chiều sâu của ảnh (doSau) cần MỌI người ⇒ false.
 */
export async function matNguoiAnh(bgra: Buffer, w: number, h: number, chiChinh = true): Promise<Buffer | null> {
  const t = await layTachNguoi();
  if (!t.p) return null;
  return new Promise((res) => {
    const p = spawn(t.p!, [String(w), String(h), 'ky', ...thamSoNguoi(chiChinh)], { stdio: ['pipe', 'pipe', 'ignore'] });
    const ds: Buffer[] = [];
    p.stdout.on('data', (c: Buffer) => ds.push(c));
    p.on('close', (m) => { const b = Buffer.concat(ds); res(m === 0 && b.length === w * h ? b : null); });
    p.on('error', () => res(null));
    p.stdin.on('error', () => undefined);
    p.stdin.end(bgra);
  });
}

/**
 * Theo dõi trên khúc [a, b] (giây nguồn) của tệp: `mat` = khuôn mặt / người lớn nhất (reframe), `bam` = bám một vùng
 * từ khung đầu (chữ/sticker bám vật). Trả mẫu [giây nguồn, khung chuẩn 0..1] — null ở khung không thấy.
 * `mat-ky` (K3) = bám MỘT khuôn mặt (gần tâm `vung` ở khung đầu; không có `vung` = mặt lớn nhất) kèm `g` = góc nghiêng
 * (radian, thuận kim đồng hồ dương, đo từ đường nối hai mắt) và `d` = khoảng cách hai mắt / rộng khung (thước đo cỡ mặt).
 */
export async function theoDoiVung(
  tep: string, a: number, b: number, cheDo: 'mat' | 'bam' | 'mat-ky', vung?: [number, number, number, number],
): Promise<{ ok: boolean; loi?: string; mau?: Array<{ t: number; r: [number, number, number, number] | null; c?: number; g?: number; d?: number }> }> {
  const tg = await layTachNguoi();
  if (!tg.p) return { ok: false, loi: tg.loi ?? 'Không có công cụ Vision.' };
  const ff = await layFfmpeg();
  if (!ff) return { ok: false, loi: 'Không có ffmpeg.' };
  const fps = cheDo === 'mat' ? 4 : 15;
  const dai = Math.max(0.1, Math.min(600, b - a));
  // Cỡ phân tích nhỏ (cạnh dài 512) — đủ cho mặt/vật, nhanh.
  const doc = await new Promise<string>((res) => {
    const p = spawn(ff, ['-hide_banner', '-nostdin', '-i', tep], { stdio: ['ignore', 'ignore', 'pipe'] });
    let e = '';
    p.stderr.on('data', (c: Buffer) => { e += c.toString(); });
    p.on('close', () => res(e));
    p.on('error', () => res(''));
  });
  const k = /Stream #\d+:\d+[^\n]*Video:[^\n]*?\b(\d{2,5})x(\d{2,5})\b/.exec(doc);
  const rot = /rotation of (-?\d+)/.exec(doc) ?? /rotate\s*:\s*(-?\d+)/.exec(doc);
  let rN = k ? Number(k[1]) : 1920;
  let cN = k ? Number(k[2]) : 1080;
  if (rot && Math.abs(Number(rot[1])) % 180 === 90) [rN, cN] = [cN, rN];
  const s = 512 / Math.max(rN, cN);
  const w = Math.max(16, Math.round((rN * s) / 2) * 2);
  const h = Math.max(16, Math.round((cN * s) / 2) * 2);
  const giaiMa = theoMuc(spawn(ff, ['-hide_banner', '-nostdin', '-v', 'error', '-ss', String(Math.max(0, a)), '-t', String(dai), '-i', tep, '-vf', `fps=${fps},scale=${w}:${h}`, '-f', 'rawvideo', '-pix_fmt', 'bgra', '-'], { stdio: ['ignore', 'pipe', 'ignore'] }));
  const thamSo = cheDo === 'mat' ? ['--mat', String(w), String(h)]
    : cheDo === 'mat-ky' ? ['--mat-ky', String(w), String(h), ...(vung ? [(vung[0] + vung[2] / 2).toFixed(4), (vung[1] + vung[3] / 2).toFixed(4)] : [])]
      : ['--bam', String(w), String(h), ...(vung ?? [0.4, 0.4, 0.2, 0.2]).map((x) => x.toFixed(4))];
  const v = theoMuc(spawn(tg.p, thamSo, { stdio: ['pipe', 'pipe', 'ignore'] }));
  giaiMa.stdout.pipe(v.stdin);
  v.stdin.on('error', () => undefined);
  let ra = '';
  v.stdout.on('data', (c: Buffer) => { ra += c.toString(); });
  const m = await new Promise<number | null>((res) => { v.on('close', res); v.on('error', () => res(-1)); });
  if (m !== 0) return { ok: false, loi: cauDung(TEN_VIEC_HUY.bamTheo) ?? 'Vision không chạy được.' };
  const mau = ra.split('\n').filter(Boolean).map((d, i) => {
    const t = a + i / fps;
    if (d.trim() === '-') return { t, r: null };
    const so = d.trim().split(/\s+/).map(Number);
    if (cheDo === 'mat-ky') return { t, r: [so[0], so[1], so[2], so[3]] as [number, number, number, number], g: so[4] || 0, c: so[6] ?? 1, ...(so[7] > 0 ? { d: so[7] } : {}) };
    return { t, r: [so[0], so[1], so[2], so[3]] as [number, number, number, number], ...(so.length > 4 ? { c: so[4] } : {}) };
  });
  return { ok: true, mau };
}
