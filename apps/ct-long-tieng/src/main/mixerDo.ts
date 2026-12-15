/**
 * J5 — ĐO ÂM của mixer bằng ffmpeg `ebur128` (phía main): độ to tích hợp, LRA, đỉnh thật / đỉnh mẫu, và độ to tức thời theo
 * thời gian của một tệp tiếng. Dùng cho:
 *   • bản xuất: từng kênh tách ra sau dải kênh (`lenhXuat › tachKenh`) + bản trộn cuối ⇒ ghi `do-am.json` trong thư mục mục;
 *   • công cụ `do_am`: dựng riêng phần tiếng của dự án (không dựng hình) rồi đo từng kênh (`trinhDung.ts › doAmDuAn`).
 */
import fsp from 'node:fs/promises';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { docDongEbur128, docTongEbur128 } from '../shared/soatBanXuat';
import { layFfmpeg } from './doVideo';
import type { DoKenh, KetQuaDoAm, TenKenhDo } from '../shared/mixerDo';

export type { DoKenh, KetQuaDoAm, TenKenhDo } from '../shared/mixerDo';

export const TEP_DO_AM = 'do-am.json';

const tron = (x: number | null, n = 1): number | null => (x === null || !Number.isFinite(x) ? null : Math.round(x * 10 ** n) / 10 ** n);

function chay(ff: string, args: string[], hetGio: number): Promise<{ ma: number | null; err: string }> {
  return new Promise((resolve) => {
    const p = spawn(ff, args, { windowsHide: true, stdio: ['ignore', 'ignore', 'pipe'] });
    let err = '';
    p.stderr.on('data', (b: Buffer) => { err += b.toString(); if (err.length > 64 * 1024 * 1024) err = err.slice(-32 * 1024 * 1024); });
    const h = setTimeout(() => p.kill('SIGKILL'), hetGio);
    p.on('close', (ma) => { clearTimeout(h); resolve({ ma, err }); });
    p.on('error', () => { clearTimeout(h); resolve({ ma: -1, err }); });
  });
}

/** Đo một tệp tiếng / video (luồng tiếng đầu tiên). `buoc` > 0 ⇒ kèm chuỗi độ to tức thời mỗi `buoc` giây. */
export async function doTepAm(tep: string, buoc = 0): Promise<DoKenh | null> {
  const ff = await layFfmpeg();
  if (!ff) return null;
  const r = await chay(ff, ['-hide_banner', '-nostats', '-nostdin', '-i', tep, '-map', '0:a:0', '-af', 'ebur128=peak=true+sample:framelog=info', '-f', 'null', '-'], 10 * 60_000);
  if (r.ma !== 0) return null;
  const tong = docTongEbur128(r.err);
  let mMax = -Infinity;
  const o: Array<number | null> = [];
  for (const dong of r.err.split('\n')) {
    const k = docDongEbur128(dong);
    if (!k) continue;
    if (k.m > mMax) mMax = k.m;
    if (buoc > 0) { const i = Math.floor((k.t - 0.05) / buoc); const v = k.m > -70 ? Math.round(k.m * 10) / 10 : null; if (i >= 0 && (o[i] === undefined || o[i] === null || (v !== null && v > (o[i] as number)))) o[i] = v; }
  }
  // ebur128 báo I = −70 khi cả tệp dưới cổng ⇒ coi như im.
  return {
    lufs: tong.I !== null && tong.I > -70 ? tron(tong.I) : null, lra: tron(tong.lra), dinhThat: tron(tong.tp), dinh: tron(tong.sp), mMax: tron(mMax),
    ...(buoc > 0 ? { theoGiay: Array.from(o, (v) => v ?? null), buoc } : {}),
  };
}

/** Đo các tệp kênh đã tách (tệp không tồn tại = kênh không có tiếng ⇒ bỏ qua). */
export async function doCacKenh(tep: Partial<Record<TenKenhDo, string>>, mucTieu: number | null, buoc = 0): Promise<KetQuaDoAm> {
  const kenh: KetQuaDoAm['kenh'] = {};
  for (const id of ['giong', 'nhac', 'sfx', 'master'] as const) {
    const p = tep[id];
    if (!p || !(await fsp.stat(p).then((s) => s.size > 100, () => false))) continue;
    const d = await doTepAm(p, buoc);
    if (d) kenh[id] = d;
  }
  return { kenh, mucTieu, luc: new Date().toISOString() };
}

/** Ghi kết quả đo của bản xuất vào `<mục>/do-am.json` (giữ 20 bản gần nhất, mới nhất ở đầu). */
export async function ghiDoAm(thuMuc: string, kq: KetQuaDoAm): Promise<void> {
  const p = path.join(thuMuc, TEP_DO_AM);
  let cu: KetQuaDoAm[] = [];
  try { const x = JSON.parse(await fsp.readFile(p, 'utf8')) as unknown; if (Array.isArray(x)) cu = x as KetQuaDoAm[]; } catch { /* chưa có */ }
  await fsp.writeFile(p, JSON.stringify([kq, ...cu].slice(0, 20), null, 1), 'utf8').catch(() => undefined);
}
export async function docDoAm(thuMuc: string): Promise<KetQuaDoAm | null> {
  try { const x = JSON.parse(await fsp.readFile(path.join(thuMuc, TEP_DO_AM), 'utf8')) as unknown; return Array.isArray(x) && x.length ? x[0] as KetQuaDoAm : null; } catch { return null; }
}
