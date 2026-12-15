/**
 * K6 — "Làm cho viral": phần trên máy.
 *  - Mỗi phiên bản (TikTok / Reels / Shorts) là một MỤC THƯ VIỆN CON: dùng lại `nhanBanMuc` của EX hằng ngày (clone APFS
 *    video + phụ đề + mốc từ, tức thì, không tốn chỗ) — bản dựng gốc của người dùng không bao giờ bị đè. Kèm chép
 *    `tai-nguyen/` (ảnh logo / Lottie / bản đồ sâu của lớp) để lớp phủ sẵn có của dự án gốc vẫn vẽ được ở mục con.
 *  - `viral.json` trong thư mục mục GỐC: danh sách mục con + điểm + hook + chữ đăng + kết quả soát (chuẩn hoá ở đây).
 */
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { THU_MUC_TAI_NGUYEN } from '../shared/duAn';
import { chuanHoaBoViral, laMaMuc, ngayMucGoc, TEP_VIRAL, type BoViral } from '../shared/viral';
import { nhanBanMuc } from './hangDem';
import { duongDanMuc } from './thuVien';

/** Chép đệ quy (clone APFS khi được) — không đè tệp đã có. */
async function chepThuMuc(nguon: string, dich: string): Promise<void> {
  await fsp.mkdir(dich, { recursive: true });
  for (const t of await fsp.readdir(nguon, { withFileTypes: true })) {
    const a = path.join(nguon, t.name);
    const b = path.join(dich, t.name);
    if (t.isDirectory()) await chepThuMuc(a, b);
    else if (t.isFile() && !fs.existsSync(b)) await fsp.copyFile(a, b, fs.constants.COPYFILE_FICLONE);
  }
}

/**
 * Mục con cho một phiên bản: `dungLai` (mục con của lần trước, còn tồn tại) ⇒ dùng lại; không thì nhân bản mục gốc với
 * hậu tố (vd "Viral TikTok"). Trả mã mục con.
 */
export async function taoMucViral(goc: string, mucId: string, hauTo: unknown, dungLai: unknown): Promise<{ ok: boolean; loi?: string; mucId?: string; moi?: boolean }> {
  const thuMuc = duongDanMuc(goc, mucId);
  if (!thuMuc) return { ok: false, loi: 'Mã mục không hợp lệ.' };
  if (typeof hauTo !== 'string' || !/^[\p{L}\p{N} ]{1,24}$/u.test(hauTo)) return { ok: false, loi: 'Hậu tố không hợp lệ.' };
  // Tài nguyên dự án + phụ đề / mốc từ của mục gốc (mục lồng tiếng đặt tên phụ đề theo TIÊU ĐỀ, không theo video ⇒
  // nhanBanMuc bỏ sót; mốc từ có thể vừa được Whisper tạo sau lần trước). Không đè tệp mục con đã có.
  const chepNot = async (p: string): Promise<void> => {
    const tn = path.join(thuMuc, THU_MUC_TAI_NGUYEN);
    if (fs.existsSync(tn)) await chepThuMuc(tn, path.join(p, THU_MUC_TAI_NGUYEN));
    for (const t of await fsp.readdir(thuMuc)) {
      if (/\.(srt|tu\.json)$/i.test(t) && !fs.existsSync(path.join(p, t))) await fsp.copyFile(path.join(thuMuc, t), path.join(p, t), fs.constants.COPYFILE_FICLONE);
    }
  };
  try {
    if (laMaMuc(dungLai) && dungLai !== mucId) {
      const p = duongDanMuc(goc, dungLai);
      if (p && fs.existsSync(p)) { await chepNot(p); return { ok: true, mucId: dungLai, moi: false }; }
    }
    const id = await nhanBanMuc(goc, mucId, hauTo, ngayMucGoc(mucId));
    const p = duongDanMuc(goc, id);
    if (p) await chepNot(p);
    return { ok: true, mucId: id, moi: true };
  } catch (e) { return { ok: false, loi: (e as Error).message }; }
}

export async function docViral(goc: string, mucId: string): Promise<BoViral | null> {
  const thuMuc = duongDanMuc(goc, mucId);
  if (!thuMuc) return null;
  try { return chuanHoaBoViral(JSON.parse(await fsp.readFile(path.join(thuMuc, TEP_VIRAL), 'utf8'))); } catch { return null; }
}

/** Ghi bộ biến thể (chuẩn hoá lại — renderer không được tin); `null` = xoá tệp (mục con giữ nguyên trong thư viện). */
export async function ghiViral(goc: string, mucId: string, v: unknown): Promise<{ ok: boolean; loi?: string }> {
  const thuMuc = duongDanMuc(goc, mucId);
  if (!thuMuc) return { ok: false, loi: 'Mã mục không hợp lệ.' };
  const tep = path.join(thuMuc, TEP_VIRAL);
  try {
    if (v === null) { await fsp.rm(tep, { force: true }); return { ok: true }; }
    const d = chuanHoaBoViral(v);
    if (!d) return { ok: false, loi: 'Bộ biến thể không hợp lệ.' };
    await fsp.writeFile(`${tep}.part`, JSON.stringify(d, null, 1), 'utf8');
    await fsp.rename(`${tep}.part`, tep);
    return { ok: true };
  } catch (e) { return { ok: false, loi: (e as Error).message }; }
}
