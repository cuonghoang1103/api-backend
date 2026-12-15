/**
 * Xuất CHỈ TIẾNG (I6b) — phía main. Dùng chung phiên xuất của trình dựng (`trinhDung.ts`: xuatMo ⇒ xuatChay, huỷ, tiến
 * độ `onTienDoXuat`) và CÙNG chuỗi trộn tiếng của bản xuất video (`dungLenhXuat` + `chiTieng`); chỉ khác phần ra:
 * `<Tên> [âm thanh].m4a|mp3|wav` cạnh video gốc. Không có hình ⇒ không vẽ ảnh phủ, không chuyển cảnh GL, không tách người.
 */
import { execFile, spawn, type ChildProcess } from 'node:child_process';
import fsp from 'node:fs/promises';
import path from 'node:path';
import type { KetQuaThaoTac, TienDoXuat } from '../shared/ipc';
import { docTienDo, dungLenhXuat, type AmPhuXuat, type ClipXuat, type ThamSoXuat } from '../shared/lenhXuat';
import { DINH_DANG_TIENG, dinhDangTuBoMaHoa, type DinhDangTieng } from '../shared/xuatTieng';
import { layFfmpeg } from './doVideo';

let coSan: Promise<DinhDangTieng[]> | null = null;
/** Định dạng chỉ tiếng ffmpeg trên máy này xuất được (mp3 cần libmp3lame). */
export function dinhDangTiengCo(): Promise<DinhDangTieng[]> {
  coSan ??= layFfmpeg().then((ff) => new Promise((resolve) => {
    if (!ff) { resolve([]); return; }
    execFile(ff, ['-hide_banner', '-encoders'], { timeout: 15_000, windowsHide: true, maxBuffer: 8 * 1024 * 1024 }, (_e, out) => resolve(dinhDangTuBoMaHoa(String(out))));
  }));
  return coSan;
}

/** Phần phiên xuất mà bản chỉ tiếng cần (phiên thật nằm ở trinhDung.ts). */
export interface PhienTieng {
  chiTieng?: DinhDangTieng;
  nhan?: string;
  proc: ChildProcess | null;
  huy: boolean;
  ra: string | null;
}

export async function chayXuatTieng(o: {
  p: PhienTieng; ma: string; bao: (t: TienDoXuat) => void; don: () => Promise<void>;
  thuMuc: string; base: string; tong: number;
  clip: ClipXuat[]; amPhu: AmPhuXuat[]; coTieng: boolean; xuLyAm: ThamSoXuat['xuLyAm']; ghiNguon: string | null;
}): Promise<KetQuaThaoTac> {
  const { p, ma, bao, tong } = o;
  const dd = p.chiTieng!;
  if (!(await dinhDangTiengCo()).includes(dd)) { await o.don(); return { ok: false, loi: `ffmpeg trên máy này không xuất được ${DINH_DANG_TIENG[dd].ten}.` }; }
  const ff = await layFfmpeg();
  if (!ff) { await o.don(); return { ok: false, loi: 'Máy này không có ffmpeg.' }; }
  const co = new Set(await fsp.readdir(o.thuMuc));
  const nhan = p.nhan ?? 'âm thanh';
  const duoi = DINH_DANG_TIENG[dd].duoi;
  let ten = `${o.base} [${nhan}].${duoi}`;
  for (let i = 2; co.has(ten) || co.has(`${ten}.part`); i += 1) ten = `${o.base} [${nhan} ${i}].${duoi}`;
  const ra = path.join(o.thuMuc, ten);
  let args: string[];
  try {
    args = dungLenhXuat({
      clip: o.clip, amPhu: o.amPhu, rong: 2, cao: 2, fps: 30, coTieng: o.coTieng, dsPhu: null, phuDeMem: [], maHoa: 'libx264', chatLuong: '1080p',
      ra: `${ra}.part`, xuLyAm: o.xuLyAm, chiTieng: dd,
    });
  } catch (e) { await o.don(); return { ok: false, loi: (e as Error).message }; }
  p.ra = ra;
  bao({ phien: ma, giai: 'ma-hoa', phanTram: 0, daLam: 0, tong, maHoa: DINH_DANG_TIENG[dd].boMaHoa });
  const proc = spawn(ff, args, { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
  p.proc = proc;
  let loi = '';
  let du = '';
  let daLam = 0;
  proc.stdout.on('data', (c: Buffer) => {
    du += c.toString();
    const dong = du.split('\n');
    du = dong.pop() ?? '';
    for (const x of dong) {
      const t = docTienDo(x);
      if (t !== null) { daLam = Math.min(tong, t); bao({ phien: ma, giai: 'ma-hoa', phanTram: Math.min(99, Math.round((daLam / tong) * 99)), daLam, tong, maHoa: DINH_DANG_TIENG[dd].boMaHoa }); }
    }
  });
  proc.stderr.on('data', (c: Buffer) => { loi = (loi + c.toString()).slice(-4000); });
  proc.on('close', (code) => {
    p.proc = null;
    void (async () => {
      if (p.huy) { bao({ phien: ma, giai: 'huy', phanTram: 0, daLam: 0, tong }); await o.don(); return; }
      if (code !== 0) { bao({ phien: ma, giai: 'loi', phanTram: 0, daLam, tong, loi: `ffmpeg lỗi (mã ${code}): ${loi.trim().split('\n').slice(-3).join(' | ')}` }); await o.don(); return; }
      try {
        await fsp.rename(`${ra}.part`, ra);
        if (o.ghiNguon) await fsp.writeFile(ra.replace(/\.[a-z0-9]+$/i, ' — ghi nguồn.txt'), o.ghiNguon, 'utf8').catch(() => undefined);
        p.ra = null;
        bao({ phien: ma, giai: 'xong', phanTram: 100, daLam: tong, tong, tep: ten, ...(o.ghiNguon ? { ghiNguon: o.ghiNguon } : {}) });
      } catch (e) { bao({ phien: ma, giai: 'loi', phanTram: 0, daLam, tong, loi: (e as Error).message }); }
      await o.don();
    })();
  });
  proc.on('error', (e) => { p.proc = null; bao({ phien: ma, giai: 'loi', phanTram: 0, daLam, tong, loi: e.message }); void o.don(); });
  return { ok: true };
}
