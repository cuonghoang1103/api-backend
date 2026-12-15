/**
 * Video STOCK của kho CT Studio ⇒ một mục thư viện ẩn (B-roll) để dùng làm VIDEO PHỦ.
 *
 * Video phủ trỏ tới MỤC THƯ VIỆN (`VideoPhu.nguon`), nên mọi đường sẵn có tự chạy: xem trước, proxy 720p cho bản
 * 4K/HEVC (tuLieu), bản xuất đọc tệp gốc (`tepVideoCua`). Bản sao là clone APFS (cùng ổ ⇒ tức thì, không tốn chỗ).
 * Ghi chú `.ctlt.json` mang `khoId` ⇒ lần sau dùng lại đúng mục đó (không nhân bản), thư viện ẩn mục này đi.
 * Kho vẫn CHỈ ĐỌC: tệp được chép RA thư viện của người dùng, không ghi gì vào kho.
 */
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { lamSachTen, tenKhongTrung, tenThuMucViec } from '../shared/tenTep';
import { doTep } from './doVideo';
import { docKho, tepTrongKho } from './khoStudio';
import { TEP_GHI_CHU, type GhiChuApp } from './thuVien';

export interface KetQuaKhoVideo { ok: boolean; loi?: string; mucId?: string; thoiLuong?: number | null; rong?: number | null; cao?: number | null; daCo?: boolean }

/** Mục thư viện đã nhập từ mục kho `id` (còn tệp video) — null nếu chưa có. */
async function mucDaNhap(goc: string, id: string): Promise<{ mucId: string; tep: string } | null> {
  let ds: string[];
  try { ds = await fsp.readdir(goc); } catch { return null; }
  for (const ten of ds) {
    if (ten.startsWith('.')) continue;
    try {
      const g = JSON.parse(await fsp.readFile(path.join(goc, ten, TEP_GHI_CHU), 'utf8')) as GhiChuApp;
      const vi = g.tep?.vi;
      if (g.khoId === id && typeof vi === 'string' && path.basename(vi) === vi && fs.existsSync(path.join(goc, ten, vi))) return { mucId: ten, tep: path.join(goc, ten, vi) };
    } catch { /* không có ghi chú */ }
  }
  return null;
}

export async function khoVideoVaoThuVien(goc: string, id: unknown): Promise<KetQuaKhoVideo> {
  if (typeof id !== 'string' || !id || id.length > 300) return { ok: false, loi: 'Mã mục kho không hợp lệ.' };
  const m = (await docKho()).muc.find((x) => x.id === id);
  if (!m || m.loai !== 'video-stock' || !m.duongDan) return { ok: false, loi: 'Không có video stock này trong kho.' };
  const nguon = await tepTrongKho(m.duongDan);
  if (!nguon) return { ok: false, loi: `“${m.tenVi}” chưa có trên máy (kho đang tải dở hoặc chưa tải) — thử mục khác hoặc tải về trước.` };
  const xong = async (mucId: string, tep: string, daCo: boolean): Promise<KetQuaKhoVideo> => {
    const dt = await doTep(tep);
    if (dt.thoiLuong === null) return { ok: false, loi: 'Không đọc được video stock này.' };
    return { ok: true, mucId, thoiLuong: dt.thoiLuong, rong: dt.rong, cao: dt.cao, daCo };
  };
  const cu = await mucDaNhap(goc, id);
  if (cu) return xong(cu.mucId, cu.tep, true);
  await fsp.mkdir(goc, { recursive: true });
  const tieuDe = `B-roll · ${m.tenVi}`.slice(0, 100);
  const daCo = new Set(await fsp.readdir(goc));
  const mucId = tenKhongTrung(tenThuMucViec(new Date(), tieuDe), (t) => daCo.has(t));
  const thuMuc = path.join(goc, mucId);
  const ten = lamSachTen(path.basename(m.duongDan));
  await fsp.mkdir(thuMuc);
  try {
    await fsp.copyFile(nguon, path.join(thuMuc, `${ten}.part`), fs.constants.COPYFILE_FICLONE);
    await fsp.rename(path.join(thuMuc, `${ten}.part`), path.join(thuMuc, ten));
    const ghi: GhiChuApp = { jobId: '', tieuDe, tep: { vi: ten }, taiLuc: new Date().toISOString(), loai: 'tu-quay', khoId: id };
    await fsp.writeFile(path.join(thuMuc, TEP_GHI_CHU), JSON.stringify(ghi, null, 1), 'utf8');
  } catch (e) {
    await fsp.rm(thuMuc, { recursive: true, force: true }).catch(() => undefined);
    return { ok: false, loi: `Không chép được video stock: ${(e as Error).message}` };
  }
  return xong(mucId, path.join(thuMuc, ten), false);
}
