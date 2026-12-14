/**
 * Đọc kho tài nguyên CT Studio trên máy (CHỈ ĐỌC — app không bao giờ ghi vào thư mục kho).
 *
 * Đọc lười: chỉ khi renderer mở panel cần kho; giữ bộ đệm theo mtime + cỡ của kho.json, nên kho đang được dựng/ghi
 * lại thì lần hỏi sau tự nạp bản mới. JSON hỏng (đang ghi dở) ⇒ trả lời nhắn, giữ bản đọc được gần nhất.
 */
import fsp from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { laDuongKho, locMucKho, type MucKho, type TrangThaiKho } from '../shared/kho';

/** Thư mục kho: `CTLT_KHO` (để thử) hoặc `~/Documents/ct-studio-kho`. */
export function thuMucKho(): string {
  return process.env.CTLT_KHO || path.join(os.homedir(), 'Documents', 'ct-studio-kho');
}

let demKho: { khoa: string; muc: MucKho[] } | null = null;

export async function docKho(): Promise<TrangThaiKho> {
  const thuMuc = thuMucKho();
  const tep = path.join(thuMuc, 'kho.json');
  let st;
  try { st = await fsp.stat(tep); } catch {
    return { coKho: false, thuMuc, loi: null, muc: [] };
  }
  const khoa = `${st.mtimeMs}:${st.size}`;
  if (demKho?.khoa === khoa) return { coKho: true, thuMuc, loi: null, muc: demKho.muc };
  try {
    const muc = locMucKho(JSON.parse(await fsp.readFile(tep, 'utf8')));
    demKho = { khoa, muc };
    return { coKho: true, thuMuc, loi: null, muc };
  } catch {
    return { coKho: true, thuMuc, loi: 'Kho đang được cập nhật (kho.json chưa đọc được) — thử lại sau ít phút.', muc: demKho?.muc ?? [] };
  }
}

/** Đường dẫn tuyệt đối của một tệp trong kho; null nếu tên không hợp lệ / ra ngoài kho / không tồn tại. */
export async function tepTrongKho(rel: unknown): Promise<string | null> {
  if (!laDuongKho(rel)) return null;
  const goc = path.resolve(thuMucKho());
  const p = path.resolve(goc, rel);
  if (!p.startsWith(goc + path.sep)) return null;
  try {
    // Chặn liên kết tượng trưng trỏ ra ngoài kho.
    const that = await fsp.realpath(p);
    const gocThat = await fsp.realpath(goc);
    if (!that.startsWith(gocThat + path.sep)) return null;
    return (await fsp.stat(that)).isFile() ? that : null;
  } catch { return null; }
}
