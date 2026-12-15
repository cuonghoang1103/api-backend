/**
 * Đợt G1 — phần trên máy của "một câu → video": đọc / ghi bản đề xuất dựng cạnh dự án (`de-xuat-dung.json` trong
 * thư mục mục thư viện) và liệt kê video trong một thư mục cảnh quay để nhập vào thư viện.
 */
import fsp from 'node:fs/promises';
import path from 'node:path';
import { chuanHoaDeXuat, TEP_DE_XUAT, type DeXuatDung } from '../shared/deXuat';
import { duongDanMuc } from './thuVien';

const DUOI_VIDEO = /\.(mp4|mov|m4v|webm|mkv)$/i;

export async function docDeXuat(goc: string, mucId: string): Promise<DeXuatDung | null> {
  const thuMuc = duongDanMuc(goc, mucId);
  if (!thuMuc) return null;
  try { return chuanHoaDeXuat(JSON.parse(await fsp.readFile(path.join(thuMuc, TEP_DE_XUAT), 'utf8'))); } catch { return null; }
}

/** Ghi bản đề xuất (đã chuẩn hoá lại ở đây — renderer không được tin); `null` = xoá. */
export async function ghiDeXuat(goc: string, mucId: string, v: unknown): Promise<{ ok: boolean; loi?: string }> {
  const thuMuc = duongDanMuc(goc, mucId);
  if (!thuMuc) return { ok: false, loi: 'Mã mục không hợp lệ.' };
  const tep = path.join(thuMuc, TEP_DE_XUAT);
  try {
    if (v === null) { await fsp.rm(tep, { force: true }); return { ok: true }; }
    const d = chuanHoaDeXuat(v);
    if (!d) return { ok: false, loi: 'Bản đề xuất không có đoạn nào hợp lệ.' };
    await fsp.writeFile(`${tep}.part`, JSON.stringify(d, null, 1), 'utf8');
    await fsp.rename(`${tep}.part`, tep);
    return { ok: true };
  } catch (e) { return { ok: false, loi: (e as Error).message }; }
}

/**
 * Tệp video cần nhập từ `duong`: một thư mục cảnh quay (chỉ tệp video ngay trong thư mục, không đệ quy, xếp theo tên,
 * tối đa 30) hoặc một tệp video. Trả đường dẫn tuyệt đối; việc chép vào thư viện do `nhapVideo` làm.
 */
export async function tepCanhQuay(duong: unknown): Promise<{ ok: boolean; loi?: string; tep: string[] }> {
  if (typeof duong !== 'string' || !path.isAbsolute(duong) || duong.length > 1000) return { ok: false, loi: 'Cần đường dẫn tuyệt đối tới thư mục cảnh quay hoặc tệp video.', tep: [] };
  const st = await fsp.stat(duong).catch(() => null);
  if (!st) return { ok: false, loi: 'Không thấy thư mục / tệp này.', tep: [] };
  if (st.isFile()) return DUOI_VIDEO.test(duong) ? { ok: true, tep: [duong] } : { ok: false, loi: 'Chỉ nhận mp4, mov, m4v, webm, mkv.', tep: [] };
  if (!st.isDirectory()) return { ok: false, loi: 'Không phải thư mục.', tep: [] };
  const ten = (await fsp.readdir(duong, { withFileTypes: true })).filter((x) => x.isFile() && !x.name.startsWith('.') && DUOI_VIDEO.test(x.name)).map((x) => x.name).sort((a, b) => a.localeCompare(b, 'vi', { numeric: true }));
  if (!ten.length) return { ok: false, loi: 'Thư mục không có tệp video (mp4, mov, m4v, webm, mkv).', tep: [] };
  return { ok: true, tep: ten.slice(0, 30).map((t) => path.join(duong, t)), ...(ten.length > 30 ? { loi: `Thư mục có ${ten.length} video — chỉ nhập 30 tệp đầu.` } : {}) };
}
