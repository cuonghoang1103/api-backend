/**
 * Chạy bộ bám vật TS (src/shared/bamVat.ts) trên một khúc video — thay `theoDoiVung(…, 'bam')` (Vision) cho "Bám theo vật"
 * của mặt nạ từ 21/12. Trả đúng dạng mẫu của theoDoiVung để bamMatNa dùng lại: { t, r: [x y w h] chuẩn 0..1, c }.
 * Giải mã: ffmpeg → rgb24, 15 khung/s, cạnh dài 512 (như Vision trước đây). Đọc theo luồng ⇒ RAM ≈ vài khung.
 */
import { spawn, type ChildProcess } from 'node:child_process';
import { BoBamVat, NGUONG_DO } from '../shared/bamVat';
import { TEN_VIEC_HUY } from '../shared/huyMuc';
import { chayFfmpeg, layFfmpeg } from './doVideo';
import { cauDung, theoMuc } from './huyTheoMuc';

export const FPS_BAM = 15;
/** Ngưỡng độ tin nơi gọi dùng để đếm "mất dấu" (khớp với NGUONG_DO của bộ bám). */
export const NGUONG_TIN_BAM = NGUONG_DO;

async function* docKhung(p: ChildProcess, co: number): AsyncGenerator<Buffer> {
  let du: Buffer[] = [];
  let dai = 0;
  for await (const c of p.stdout as AsyncIterable<Buffer>) {
    du.push(c);
    dai += c.length;
    while (dai >= co) {
      const gop = du.length === 1 ? du[0] : Buffer.concat(du, dai);
      yield gop.subarray(0, co);
      const con = gop.subarray(co);
      du = con.length ? [Buffer.from(con)] : [];
      dai = con.length;
    }
  }
}

/** Kích thước khung phân tích (cạnh dài 512, chẵn) từ cỡ hiển thị của nguồn. */
export function coPhanTich(rN: number, cN: number): { w: number; h: number } {
  const s = 512 / Math.max(rN, cN);
  return { w: Math.max(16, Math.round((rN * s) / 2) * 2), h: Math.max(16, Math.round((cN * s) / 2) * 2) };
}

/** Cỡ HIỂN THỊ (đã tính xoay metadata — ffmpeg tự xoay khi giải mã) từ log `ffmpeg -i`. */
export function coHienThi(log: string): { rN: number; cN: number } {
  const k = /Stream #\d+:\d+[^\n]*Video:[^\n]*?\b(\d{2,5})x(\d{2,5})\b/.exec(log);
  const rot = /rotation of (-?\d+)/.exec(log) ?? /rotate\s*:\s*(-?\d+)/.exec(log);
  let rN = k ? Number(k[1]) : 1920;
  let cN = k ? Number(k[2]) : 1080;
  if (rot && Math.abs(Number(rot[1])) % 180 === 90) [rN, cN] = [cN, rN];
  return { rN, cN };
}

export async function bamVungTS(
  tep: string, a: number, b: number, vung: [number, number, number, number],
): Promise<{ ok: boolean; loi?: string; mau?: Array<{ t: number; r: [number, number, number, number] | null; c?: number }> }> {
  const ff = await layFfmpeg();
  if (!ff) return { ok: false, loi: 'Không có ffmpeg.' };
  const { rN, cN } = coHienThi((await chayFfmpeg(['-hide_banner', '-nostdin', '-i', tep], 20_000)).loi);
  const dai = Math.max(0.1, Math.min(600, b - a));
  const { w, h } = coPhanTich(rN, cN);
  const p = theoMuc(spawn(ff, ['-hide_banner', '-nostdin', '-v', 'error', '-ss', String(Math.max(0, a)), '-t', String(dai), '-i', tep,
    '-vf', `fps=${FPS_BAM},scale=${w}:${h}:flags=area`, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { stdio: ['ignore', 'pipe', 'pipe'] }));
  let loiFf = '';
  p.stderr?.on('data', (c: Buffer) => { loiFf = (loiFf + c.toString()).slice(-1000); });
  const xong = new Promise<number | null>((res) => { p.on('close', (m) => res(m)); p.on('error', () => res(-1)); });
  const [vx, vy, vw, vh] = vung;
  const mau: Array<{ t: number; r: [number, number, number, number] | null; c?: number }> = [];
  let bo: BoBamVat | null = null;
  let i = 0;
  try {
    for await (const k of docKhung(p, w * h * 3)) {
      const t = a + i / FPS_BAM;
      if (!bo) {
        bo = new BoBamVat(k, w, h, { x: vx * w, y: vy * h, w: vw * w, h: vh * h });
        const v = bo.viTri;
        mau.push({ t, r: [(v.cx - (vw * w) / 2) / w, (v.cy - (vh * h) / 2) / h, vw, vh], c: 1 });
      } else {
        const m = bo.buoc(k);
        mau.push({ t, r: [(m.cx - (vw * w) / 2) / w, (m.cy - (vh * h) / 2) / h, vw, vh], c: m.doDuoc ? Math.max(m.tin, NGUONG_DO) : m.tin * 0.5 });
      }
      i += 1;
    }
  } catch (e) {
    try { p.kill('SIGTERM'); } catch { /* đã chết */ }
    return { ok: false, loi: e instanceof Error ? e.message : String(e) };
  }
  const ma = await xong;
  const dung = cauDung(TEN_VIEC_HUY.bamTheo);
  if (dung) return { ok: false, loi: dung };
  if (ma !== 0 && !mau.length) return { ok: false, loi: `Không giải mã được video để bám (${loiFf.trim().split('\n').pop() ?? ma}).` };
  return { ok: true, mau };
}
