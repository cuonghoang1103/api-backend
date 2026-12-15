/**
 * Tự zoom theo con trỏ (I6b) — phía main: đọc rãnh con trỏ của bản quay (`<mục>/quay/con-tro.json`, ghi bởi
 * main/quay.ts) + độ trễ khởi động rãnh hình (`quay.json`), đổi sang toạ độ + giây của video chính. Phần sinh zoom là
 * hàm thuần `shared/tuZoom.ts` (renderer áp qua lớp lệnh `tuZoomTheoConTro`).
 */
import fsp from 'node:fs/promises';
import path from 'node:path';
import { chuanHoaBanGhi, TEP_CON_TRO, TEP_QUAY, THU_MUC_QUAY_GOC } from '../shared/quay';
import { conTroSangVideo } from '../shared/tuZoom';
import { duongDanMuc } from './thuVien';

const TRAN_TEP = 40 * 1024 * 1024;

export async function docConTro(goc: string, mucId: string): Promise<{ ok: boolean; loi?: string; mau?: Array<[number, number, number]> }> {
  const thuMuc = duongDanMuc(goc, mucId);
  if (!thuMuc) return { ok: false, loi: 'Không tìm thấy mục thư viện.' };
  const tep = path.join(thuMuc, THU_MUC_QUAY_GOC, TEP_CON_TRO);
  const st = await fsp.stat(tep).catch(() => null);
  if (!st?.isFile()) return { ok: false, loi: 'Mục này không có rãnh con trỏ — chỉ bản quay màn hình bằng hộp Quay của app mới có (quay/con-tro.json).' };
  if (st.size > TRAN_TEP) return { ok: false, loi: 'Rãnh con trỏ quá lớn.' };
  let r: unknown;
  try { r = JSON.parse(await fsp.readFile(tep, 'utf8')); } catch { return { ok: false, loi: 'con-tro.json hỏng (không đọc được JSON).' }; }
  // Mẫu con trỏ tính giây từ mốc bắt đầu chung; video chính bắt đầu khi rãnh hình thật sự chạy (trễ `lech` ms).
  let lech = 0;
  try {
    const bg = chuanHoaBanGhi(JSON.parse(await fsp.readFile(path.join(thuMuc, THU_MUC_QUAY_GOC, TEP_QUAY), 'utf8')));
    lech = (bg?.ranh.manHinh?.lech ?? 0) / 1000;
  } catch { /* không có quay.json ⇒ coi như không trễ */ }
  const v = conTroSangVideo(r, lech);
  return 'loi' in v ? { ok: false, loi: v.loi } : { ok: true, mau: v.mau };
}
