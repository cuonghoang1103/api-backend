/**
 * Đo âm thanh bằng máy (dùng cho test + báo cáo kiểm âm): tạo tệp thử có BEEP + CHỚP TRẮNG cùng mốc, rồi đọc bản xuất
 * ra PCM / độ sáng khung để tìm mốc beep, mốc chớp, mức từng tần số, LUFS, true peak, định dạng luồng tiếng.
 * Mỗi loại tiếng một tần số riêng để tách được trong bản trộn: giọng 1000 Hz · nhạc 220 Hz · SFX 2500 Hz · B-roll 3500 Hz.
 */
import { spawnSync } from 'node:child_process';
import path from 'node:path';

export const TAN = { giong: 1000, nhac: 220, sfx: 2500, broll: 3500 } as const;

/** ffmpeg đi kèm app (ffmpeg-static); test không phụ thuộc ffmpeg của máy. */
export function tepFfmpeg(): string {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const p = require('ffmpeg-static') as string | null;
  if (!p) throw new Error('Thiếu ffmpeg-static.');
  return p;
}

export function chayFf(args: string[], nhiPhan = false): { ma: number | null; out: Buffer; err: string } {
  const r = spawnSync(tepFfmpeg(), ['-hide_banner', '-nostdin', ...args], { maxBuffer: 1 << 30, encoding: nhiPhan ? 'buffer' : undefined });
  return { ma: r.status, out: Buffer.isBuffer(r.stdout) ? r.stdout : Buffer.from(String(r.stdout ?? '')), err: String(r.stderr ?? '') };
}

const x264 = ['-c:v', 'libx264', '-preset', 'ultrafast', '-pix_fmt', 'yuv420p', '-g', '15'];

/**
 * Video thử `dai` giây 320×180/30 fps: nền đen, CHỚP TRẮNG 2 khung ở mỗi giây chẵn (1, 2, 3…) và BEEP 60 ms cùng mốc.
 * Tiếng cố ý 44,1 kHz MONO (như bản lồng tiếng thật) để bản xuất phải đổi sang 48 kHz stereo.
 */
export function taoVideoBeep(tep: string, dai: number, tan: number = TAN.giong, bien = 0.6): void {
  const r = chayFf(['-y', '-v', 'error',
    '-f', 'lavfi', '-i', `color=c=black:s=320x180:r=30:d=${dai},drawbox=x=0:y=0:w=iw:h=ih:color=white:t=fill:enable='gte(t,0.9)*lt(mod(t,1),0.06)'`,
    '-f', 'lavfi', '-i', `aevalsrc='${bien}*sin(2*PI*${tan}*t)*gte(t,0.9)*lt(mod(t,1),0.06)':s=44100:d=${dai}`,
    ...x264, '-c:a', 'aac', '-b:a', '128k', '-ac', '1', '-shortest', tep]);
  if (r.ma !== 0) throw new Error(`taoVideoBeep: ${r.err}`);
}

/** Video thử có tiếng LIÊN TỤC trong các khoảng `noi` (giây) — đóng vai "đang có lời" để thử ducking. */
export function taoVideoNoi(tep: string, dai: number, noi: Array<[number, number]>, tan: number = TAN.giong, bien = 0.5): void {
  const bat = noi.map(([a, b]) => `between(t,${a},${b})`).join('+') || '0';
  const r = chayFf(['-y', '-v', 'error',
    '-f', 'lavfi', '-i', `color=c=black:s=320x180:r=30:d=${dai}`,
    '-f', 'lavfi', '-i', `aevalsrc='${bien}*sin(2*PI*${tan}*t)*(${bat})':s=44100:d=${dai}`,
    ...x264, '-c:a', 'aac', '-b:a', '128k', '-ac', '1', '-shortest', tep]);
  if (r.ma !== 0) throw new Error(`taoVideoNoi: ${r.err}`);
}

/** Tiếng sin liên tục (nhạc nền giả / SFX giả), wav 44,1 kHz stereo. */
export function taoAm(tep: string, dai: number, tan: number, bien = 0.5): void {
  const r = chayFf(['-y', '-v', 'error', '-f', 'lavfi', '-i', `aevalsrc='${bien}*sin(2*PI*${tan}*t)':s=44100:d=${dai}`, '-ac', '2', tep]);
  if (r.ma !== 0) throw new Error(`taoAm: ${r.err}`);
}

export interface Pcm { mau: Float32Array; tanSo: number }

/** Giải mã luồng tiếng đầu tiên ra mono float ở `tanSo` Hz (trộn mọi kênh, hoặc chỉ kênh `kenh`: 0 = trái, 1 = phải). */
export function docPcm(tep: string, tanSo = 48000, kenh?: 0 | 1): Pcm {
  const mot = kenh === undefined ? ['-ac', '1'] : ['-af', `pan=mono|c0=c${kenh}`];
  const r = chayFf(['-v', 'error', '-i', tep, '-map', '0:a:0', ...mot, '-ar', String(tanSo), '-f', 'f32le', '-'], true);
  if (r.ma !== 0) throw new Error(`docPcm: ${r.err}`);
  return { mau: new Float32Array(r.out.buffer, r.out.byteOffset, Math.floor(r.out.byteLength / 4)), tanSo };
}

/**
 * Biên độ (đỉnh, tuyến tính) của thành phần `tan` Hz trong [tu, tu+dai): trung bình RMS của các khúc 20 ms (không phụ
 * thuộc pha, nên tiếng lặp lại / qua atempo vẫn đo đúng).
 */
export function mucTan(p: Pcm, tan: number, tu: number, dai: number): number {
  const khuc = 0.02;
  if (dai <= khuc * 1.5) return mucKhuc(p, tan, tu, dai);
  let s = 0;
  let n = 0;
  for (let t = tu; t + khuc <= tu + dai + 1e-9; t += khuc) { const x = mucKhuc(p, tan, t, khuc); s += x * x; n += 1; }
  return n ? Math.sqrt(s / n) : 0;
}

/** Goertzel một cửa sổ. */
function mucKhuc(p: Pcm, tan: number, tu: number, dai: number): number {
  const i0 = Math.max(0, Math.round(tu * p.tanSo));
  const n = Math.min(p.mau.length - i0, Math.round(dai * p.tanSo));
  if (n <= 8) return 0;
  const w = (2 * Math.PI * tan) / p.tanSo;
  const c = 2 * Math.cos(w);
  let s1 = 0;
  let s2 = 0;
  for (let i = 0; i < n; i += 1) { const s0 = p.mau[i0 + i] + c * s1 - s2; s2 = s1; s1 = s0; }
  return (2 * Math.sqrt(Math.max(0, s1 * s1 + s2 * s2 - c * s1 * s2))) / n;
}

export const dB = (x: number) => (x > 0 ? 20 * Math.log10(x) : -120);

/** Mốc BẮT ĐẦU (giây) của từng lần thành phần `tan` Hz nổi lên trên `nguong` (cửa sổ 10 ms, bước 1 ms; hai lần cách nhau < 40 ms tính là một). */
export function mocBeep(p: Pcm, tan: number, nguong = 0.05): number[] {
  const ra: number[] = [];
  const buoc = 0.001;
  const cua = 0.01;
  let dang = false;
  let cuoi = -1;
  const tong = p.mau.length / p.tanSo;
  for (let t = 0; t + cua <= tong; t += buoc) {
    const co = mucTan(p, tan, t, cua) >= nguong;
    // Cửa sổ 10 ms vượt nửa biên độ khi beep đã vào được ~nửa cửa sổ ⇒ mốc thật ≈ t + 5 ms.
    if (co && !dang && (cuoi < 0 || t - cuoi > 0.04)) ra.push(Math.round((t + cua / 2) * 1000) / 1000);
    if (co) cuoi = t;
    dang = co;
  }
  return ra;
}

/** Độ sáng trung bình từng khung hình: [giây, 0..255]. */
export function sangKhung(tep: string): Array<[number, number]> {
  const r = chayFf(['-v', 'info', '-i', tep, '-map', '0:v:0', '-vf', 'scale=2:2,format=gray,showinfo', '-f', 'null', '-'], true);
  return [...r.err.matchAll(/pts_time:\s*([\d.]+)[^\n]*?mean:\[(\d+)/g)].map((m) => [Number(m[1]), Number(m[2])]);
}

/** Mốc (giây) khung ĐẦU của từng lần chớp trắng trong luồng hình. */
export function mocChop(tep: string): number[] {
  const r = chayFf(['-v', 'info', '-i', tep, '-map', '0:v:0', '-vf', 'scale=2:2,format=gray,showinfo', '-f', 'null', '-'], true);
  // showinfo ghi ra stderr: pts_time + mean:[Y …]
  const ra: number[] = [];
  let truoc = false;
  for (const m of r.err.matchAll(/pts_time:\s*([\d.]+)[^\n]*?mean:\[(\d+)/g)) {
    const sang = Number(m[2]) > 128;
    if (sang && !truoc) ra.push(Number(m[1]));
    truoc = sang;
  }
  return ra;
}

export interface DoTo { lufs: number; truePeak: number; lra: number }

/** LUFS tích hợp + true peak (dBTP) + LRA của luồng tiếng đầu tiên (EBU R128). */
export function doDoTo(tep: string): DoTo {
  const r = chayFf(['-i', tep, '-map', '0:a:0', '-af', 'ebur128=peak=true', '-f', 'null', '-']);
  const cuoi = r.err.slice(r.err.lastIndexOf('Summary:'));
  const so = (re: RegExp) => { const m = re.exec(cuoi); return m ? Number(m[1]) : NaN; };
  return { lufs: so(/I:\s*(-?[\d.]+)\s*LUFS/), truePeak: so(/Peak:\s*(-?[\d.]+|-inf)\s*dBFS/), lra: so(/LRA:\s*(-?[\d.]+)\s*LU/) };
}

export interface DinhDang { codec: string; tanSo: number; kenh: string; thoiLuong: number; thoiLuongHinh: number }

/** Codec / tần số lấy mẫu / kênh của luồng tiếng + thời lượng tiếng (đếm mẫu đã giải mã) và hình (đếm khung). */
export function docDinhDang(tep: string): DinhDang {
  const r = chayFf(['-i', tep]);
  const m = /Stream #\d+:\d+[^\n]*Audio:\s*([a-z0-9_]+)[^\n]*?(\d+) Hz,\s*([a-z0-9.() ]+?),/i.exec(r.err);
  const pcm = docPcm(tep, 48000);
  const kh = sangKhung(tep);
  const buoc = kh.length > 1 ? (kh[kh.length - 1][0] - kh[0][0]) / (kh.length - 1) : 0;
  return { codec: m?.[1] ?? '', tanSo: Number(m?.[2] ?? 0), kenh: (m?.[3] ?? '').trim(), thoiLuong: pcm.mau.length / 48000, thoiLuongHinh: kh.length ? kh[kh.length - 1][0] + buoc : 0 };
}

/** Chạy đối số của `dungLenhXuat` bằng ffmpeg đi kèm; ném lỗi kèm stderr nếu hỏng. */
export function chayLenhXuat(args: string[]): void {
  const r = spawnSync(tepFfmpeg(), args, { maxBuffer: 1 << 28 });
  if (r.status !== 0) throw new Error(`ffmpeg xuất hỏng (${r.status}): ${String(r.stderr).slice(-1500)}`);
}

export const trongThuMuc = (thuMuc: string, ten: string) => path.join(thuMuc, ten);
