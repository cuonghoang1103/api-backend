/**
 * "Tự dựng một lệnh": GỌI công cụ dung-video có sẵn trên máy (dung.sh — chuẩn hoá, cắt lặng, làm sạch tiếng,
 * phụ đề Whisper, intro/outro/watermark, xuất ngang + dọc). App chỉ gọi và đọc kết quả, không sửa công cụ.
 * Kết quả nằm cạnh clip: `<thư mục clip>/<tên>_xong/`.
 */
import { spawn, type ChildProcess } from 'node:child_process';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

export interface TuyChonTuDung {
  khung: 'ca-hai' | 'doc' | 'ngang';
  tieuDe?: string;
  nhac?: string | null;
  giuLang?: boolean;
  nhanh?: boolean;
  ngonNgu?: 'vi' | 'en';
  khongPhuDe?: boolean;
}

export interface TepTuDung { ten: string; duongDan: string; kieu: 'video' | 'phu-de' | 'anh' | 'chu' | 'khac' }

/** Nơi đặt công cụ: biến môi trường CTLT_DUNG_SH, mặc định ~/Documents/thuong-hieu/cong-cu/dung-video/dung.sh. */
export function viTriDungSh(): string {
  return process.env.CTLT_DUNG_SH || path.join(os.homedir(), 'Documents', 'thuong-hieu', 'cong-cu', 'dung-video', 'dung.sh');
}

export function trangThaiTuDung(): { co: boolean; daCai: boolean; viTri: string; loi?: string } {
  const p = viTriDungSh();
  if (!fs.existsSync(p)) return { co: false, daCai: false, viTri: p, loi: 'Chưa có công cụ dung-video trên máy này.' };
  const venv = path.join(path.dirname(p), '.venv', 'bin', 'python');
  if (!fs.existsSync(venv)) return { co: true, daCai: false, viTri: p, loi: `Công cụ chưa cài môi trường — chạy: bash ${path.join(path.dirname(p), 'cai-dat.sh')}` };
  return { co: true, daCai: true, viTri: p };
}

const dangChay = new Map<string, ChildProcess>();

export function huyTuDung(id: string): void {
  dangChay.get(id)?.kill('SIGTERM');
}

export async function chayTuDung(
  id: string, clip: string, tc: TuyChonTuDung, bao: (dong: string) => void,
): Promise<{ ok: boolean; loi?: string; thuMuc?: string; tep?: TepTuDung[] }> {
  const tt = trangThaiTuDung();
  if (!tt.daCai) return { ok: false, loi: tt.loi };
  if (dangChay.has(id)) return { ok: false, loi: 'Mục này đang tự dựng.' };
  const args = [tt.viTri, clip];
  if (tc.khung === 'doc') args.push('--doc');
  if (tc.khung === 'ngang') args.push('--ngang');
  if (tc.tieuDe?.trim()) args.push('--tieu-de', tc.tieuDe.trim().slice(0, 120));
  if (tc.nhac && fs.existsSync(tc.nhac)) args.push('--nhac', tc.nhac);
  if (tc.giuLang) args.push('--giu-lang');
  if (tc.nhanh) args.push('--model', 'small');
  if (tc.ngonNgu === 'vi') args.push('--ngon-ngu', 'vi');
  if (tc.khongPhuDe) args.push('--khong-phu-de');
  const p = spawn('/bin/bash', args, { stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, PATH: `/opt/homebrew/bin:/usr/local/bin:${process.env.PATH ?? ''}` } });
  dangChay.set(id, p);
  let loi = '';
  const doc = (c: Buffer, laLoi: boolean) => {
    for (const d of c.toString().split(/\r?\n/)) {
      const x = d.trim();
      if (!x) continue;
      if (laLoi) loi = `${loi}\n${x}`.slice(-2000);
      bao(x.slice(0, 300));
    }
  };
  p.stdout.on('data', (c: Buffer) => doc(c, false));
  p.stderr.on('data', (c: Buffer) => doc(c, true));
  const ma = await new Promise<number | null>((res) => { p.on('close', res); p.on('error', () => res(-1)); });
  dangChay.delete(id);
  if (ma !== 0) return { ok: false, loi: ma === null ? 'Đã huỷ.' : (loi.split('\n').filter(Boolean).slice(-2).join(' | ') || `Công cụ thoát mã ${ma}.`) };
  const ten = path.basename(clip, path.extname(clip));
  const thuMuc = path.join(path.dirname(clip), `${ten}_xong`);
  let ds: string[] = [];
  try { ds = await fsp.readdir(thuMuc); } catch { return { ok: false, loi: 'Không thấy thư mục kết quả.' }; }
  const kieu = (t: string): TepTuDung['kieu'] => (/\.(mp4|mov)$/i.test(t) ? 'video' : /\.srt$/i.test(t) ? 'phu-de' : /\.(jpe?g|png)$/i.test(t) ? 'anh' : /\.txt$/i.test(t) ? 'chu' : 'khac');
  const tep = ds.filter((t) => !t.startsWith('.')).sort().map((t) => ({ ten: t, duongDan: path.join(thuMuc, t), kieu: kieu(t) }));
  return { ok: true, thuMuc, tep };
}
