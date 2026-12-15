/**
 * "Soát trước khi giao" — phần NẶNG chạy ở main: đo một bản xuất bằng ffmpeg cục bộ (không gửi đi đâu).
 *   • Tiếng: ebur128 (độ lớn tích hợp, LRA, đỉnh thật + đỉnh mẫu từng khung 100 ms) + silencedetect (−45 dB, > 1,5 s).
 *   • Hình (thu nhỏ 640 px cho nhanh): blackdetect (≥ 0,2 s) + freezedetect (−66 dB, ≥ 2 s).
 * Hai lượt chạy song song; log đọc dần theo dòng (video dài không phình bộ nhớ). Đối chiếu dự án + dựng lỗi nằm ở
 * `src/shared/soatBanXuat.ts` (thuần, có test).
 * Kèm phần main của "Gói đăng bài": trích khung nét (cắt quanh mặt) cho thumbnail và ghi tệp vào `<mục>/goi-dang-bai/`.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { docDacTinh } from '../shared/lenhXuat';
import { docDongEbur128, docKhoang, docTongEbur128, type DoBanXuat, type KhungAm } from '../shared/soatBanXuat';
import { layFfmpeg } from './doVideo';
import { duongDanMuc, tepVideoCua } from './thuVien';

/** Chạy ffmpeg, đọc stderr theo dòng: dòng nào `moiDong` nhận (trả true) thì không giữ trong log. */
function chay(ff: string, args: string[], moiDong: (d: string) => boolean, hetGio: number): Promise<{ ma: number; log: string }> {
  return new Promise((resolve) => {
    const p = spawn(ff, args, { stdio: ['ignore', 'ignore', 'pipe'], windowsHide: true });
    let du = '';
    let log = '';
    const h = setTimeout(() => p.kill('SIGKILL'), hetGio);
    p.stderr.on('data', (c: Buffer) => {
      du += c.toString();
      const ds = du.split(/\r?\n/);
      du = ds.pop() ?? '';
      for (const d of ds) if (!moiDong(d)) log = (log + d + '\n').slice(-200_000);
    });
    p.on('close', (ma) => { clearTimeout(h); if (du && !moiDong(du)) log += du; resolve({ ma: ma ?? -1, log }); });
    p.on('error', (e) => { clearTimeout(h); resolve({ ma: -1, log: e.message }); });
  });
}

/** Tên bản xuất hợp lệ trong mục: tệp .mp4 trực tiếp trong thư mục mục. Không đưa tên ⇒ bản `… [nhãn].mp4` mới nhất. */
async function timBan(thuMuc: string, ten: string | null): Promise<string | null> {
  if (ten !== null) {
    if (!/\.mp4$/i.test(ten) || /[\\/\u0000]/.test(ten)) return null;
    const p = path.join(thuMuc, ten);
    return fs.existsSync(p) ? p : null;
  }
  const ds = (await fsp.readdir(thuMuc)).filter((t) => /\s\[[^\]]+\]\.mp4$/i.test(t.normalize('NFC')));
  let tot: { p: string; m: number } | null = null;
  for (const t of ds) {
    const st = await fsp.stat(path.join(thuMuc, t)).catch(() => null);
    if (st && (!tot || st.mtimeMs > tot.m)) tot = { p: path.join(thuMuc, t), m: st.mtimeMs };
  }
  return tot?.p ?? null;
}

export async function soatBanXuat(goc: string, mucId: string, ten: string | null): Promise<{ ok: boolean; loi?: string; do?: DoBanXuat }> {
  const thuMuc = duongDanMuc(goc, mucId);
  if (!thuMuc) return { ok: false, loi: 'Không tìm thấy mục thư viện.' };
  const ff = await layFfmpeg();
  if (!ff) return { ok: false, loi: 'Máy này không có ffmpeg.' };
  const p = await timBan(thuMuc, ten);
  if (!p) return { ok: false, loi: ten ? `Không có bản xuất "${ten}".` : 'Mục này chưa có bản xuất nào — xuất trước rồi soát.' };
  const dau = await chay(ff, ['-hide_banner', '-nostdin', '-i', p], () => false, 20_000);
  const dt = docDacTinh(dau.log);
  const het = dt.thoiLuong ?? 0;
  const hetGio = Math.max(120_000, het * 4000);
  const khung: KhungAm[] = [];
  const [am, hinh] = await Promise.all([
    dt.coAm
      ? chay(ff, ['-hide_banner', '-nostats', '-nostdin', '-i', p, '-map', '0:a:0', '-af', 'ebur128=peak=true+sample:framelog=info,silencedetect=n=-45dB:d=1.5', '-f', 'null', '-'],
        (d) => { const k = docDongEbur128(d); if (k) khung.push(k); return !!k; }, hetGio)
      : Promise.resolve({ ma: 0, log: '' }),
    chay(ff, ['-hide_banner', '-nostats', '-nostdin', '-i', p, '-map', '0:v:0', '-an', '-vf', 'scale=640:-2,blackdetect=d=0.2:pix_th=0.10,freezedetect=n=-66dB:d=2', '-f', 'null', '-'],
      () => false, hetGio),
  ]);
  if (am.ma !== 0 && hinh.ma !== 0) return { ok: false, loi: `ffmpeg không đọc được bản xuất: ${(hinh.log || am.log).trim().split('\n').slice(-1)[0] ?? ''}` };
  const tong = docTongEbur128(am.log);
  return {
    ok: true,
    do: {
      tep: path.basename(p), thoiLuong: dt.thoiLuong, rong: dt.rong, cao: dt.cao, coAm: dt.coAm && am.ma === 0,
      I: tong.I, lra: tong.lra, tp: tong.tp, sp: tong.sp, khung,
      lang: docKhoang(am.log, 'silence', het), den: docKhoang(hinh.log, 'black', het), dung: docKhoang(hinh.log, 'freeze', het),
    },
  };
}

// ── Gói đăng bài ────────────────────────────────────────────────────────────────

export const THU_MUC_GOI = 'goi-dang-bai';

/**
 * Một khung NÉT của nguồn (giây nguồn `tn`) phóng phủ kín W×H rồi cắt sao cho điểm nguồn (cx, cy) (chuẩn 0..1) rơi
 * vào vị trí (fx, fy) của ảnh ra (kẹp trong ảnh) — làm nền thumbnail. `nguon` '' = video chính của mục.
 * Trả data URL JPEG + cỡ ảnh sau phóng (iw × ih) và góc cắt (x, y) để renderer biết mặt người nằm đâu.
 */
export async function khungThumbnail(goc: string, mucId: string, nguon: string, ban: 'vi' | 'viGoc', tn: number, W: number, H: number, cx: number, cy: number, fx = 0.5, fy = 0.5): Promise<{ ok: boolean; loi?: string; url?: string; iw?: number; ih?: number; x?: number; y?: number }> {
  const tep = await tepVideoCua(goc, nguon || mucId, ban) ?? await tepVideoCua(goc, nguon || mucId, ban === 'vi' ? 'viGoc' : 'vi');
  if (!tep) return { ok: false, loi: 'Không tìm thấy video.' };
  const ff = await layFfmpeg();
  if (!ff) return { ok: false, loi: 'Không có ffmpeg.' };
  // Cỡ hiển thị (đã xoay theo metadata — ffmpeg tự xoay khi giải mã).
  const dau = await chay(ff, ['-hide_banner', '-nostdin', '-i', tep], () => false, 20_000);
  const dt = docDacTinh(dau.log);
  const rot = /rotation of (-?\d+)/.exec(dau.log) ?? /rotate\s*:\s*(-?\d+)/.exec(dau.log);
  let rN = dt.rong ?? 1920;
  let cN = dt.cao ?? 1080;
  if (rot && Math.abs(Number(rot[1])) % 180 === 90) [rN, cN] = [cN, rN];
  const s = Math.max(W / rN, H / cN);
  const iw = Math.max(W, Math.round(rN * s));
  const ih = Math.max(H, Math.round(cN * s));
  const x = Math.round(Math.max(0, Math.min(iw - W, cx * iw - fx * W)));
  const y = Math.round(Math.max(0, Math.min(ih - H, cy * ih - fy * H)));
  const vf = `scale=${iw}:${ih},crop=${W}:${H}:${x}:${y}`;
  const ra: Buffer[] = [];
  const ok = await new Promise<boolean>((resolve) => {
    const p = spawn(ff, ['-hide_banner', '-nostdin', '-v', 'error', '-ss', String(Math.max(0, tn)), '-i', tep, '-frames:v', '1', '-vf', vf, '-q:v', '2', '-f', 'image2', '-c:v', 'mjpeg', '-'], { stdio: ['ignore', 'pipe', 'ignore'] });
    const h = setTimeout(() => p.kill('SIGKILL'), 30_000);
    p.stdout.on('data', (c: Buffer) => ra.push(c));
    p.on('close', (ma) => { clearTimeout(h); resolve(ma === 0); });
    p.on('error', () => { clearTimeout(h); resolve(false); });
  });
  if (!ok || !ra.length) return { ok: false, loi: 'Không trích được khung.' };
  return { ok: true, url: `data:image/jpeg;base64,${Buffer.concat(ra).toString('base64')}`, iw, ih, x, y };
}

const TEN_TEP_GOI = /^[\p{L}\p{N} ._()-]{1,80}\.(png|jpg|txt|json|md|srt)$/u;

/** Ghi các tệp của gói vào `<mục>/goi-dang-bai/` (ghi đè gói cũ cùng tên). Tên tệp đã kiểm (không đường dẫn). */
export async function ghiGoiDangBai(goc: string, mucId: string, tep: unknown): Promise<{ ok: boolean; loi?: string; thuMuc?: string; tep?: string[] }> {
  const thuMuc = duongDanMuc(goc, mucId);
  if (!thuMuc || !fs.existsSync(thuMuc)) return { ok: false, loi: 'Không tìm thấy mục thư viện.' };
  if (!Array.isArray(tep) || !tep.length || tep.length > 30) return { ok: false, loi: 'Danh sách tệp không hợp lệ.' };
  const ds: Array<{ ten: string; du: Buffer }> = [];
  let tongCo = 0;
  for (const x of tep as Array<{ ten?: unknown; du?: unknown }>) {
    const ten = typeof x?.ten === 'string' ? x.ten.normalize('NFC') : '';
    if (!TEN_TEP_GOI.test(ten)) return { ok: false, loi: `Tên tệp không hợp lệ: ${String(x?.ten).slice(0, 60)}` };
    const du = typeof x.du === 'string' ? Buffer.from(x.du, 'utf8') : x.du instanceof Uint8Array ? Buffer.from(x.du) : null;
    if (!du) return { ok: false, loi: `Thiếu nội dung tệp ${ten}.` };
    tongCo += du.length;
    ds.push({ ten, du });
  }
  if (tongCo > 80 * 1024 * 1024) return { ok: false, loi: 'Gói lớn quá 80 MB.' };
  const dich = path.join(thuMuc, THU_MUC_GOI);
  await fsp.mkdir(dich, { recursive: true });
  for (const x of ds) {
    const p = path.join(dich, x.ten);
    await fsp.writeFile(`${p}.tam`, x.du);
    await fsp.rename(`${p}.tam`, p);
  }
  return { ok: true, thuMuc: dich, tep: ds.map((x) => x.ten) };
}
