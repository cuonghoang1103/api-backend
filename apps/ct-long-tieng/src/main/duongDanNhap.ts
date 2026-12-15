/**
 * L4 (16/12/2026) — kiểm ĐƯỜNG DẪN tệp mà Trợ lý / Claude Code đưa vào (`thao_tac {hanhDong: "nhap_anh", duongDan}`), thay cho
 * hộp chọn tệp của người dùng. Đường dẫn đến từ mô hình (có thể bị lời trong video dụ) ⇒ chỉ nhận:
 *  - đường dẫn TUYỆT ĐỐI (hoặc `~/…` = thư mục nhà), không ký tự điều khiển, ≤ 1024 ký tự;
 *  - không đi qua thư mục / tệp ẨN (đoạn bắt đầu bằng ".": ~/.ssh, ~/.config, ~/.claude…) — kể cả sau khi giải symlink;
 *  - là TỆP thường có thật.
 * Đuôi + nội dung thật (PNG/JPG/WebP/SVG/Lottie/.glb) + cỡ do `chepAnhVaoMuc` (trinhDung.ts) kiểm tiếp.
 */
import fsp from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

/** Phần thuần (không đụng đĩa): chuẩn hoá + chặn đường dẫn xấu. */
export function kiemDuongDanTho(v: unknown, nha: string = os.homedir()): { p: string } | { loi: string } {
  if (typeof v !== 'string' || !v.trim()) return { loi: 'Thiếu đường dẫn tệp.' };
  let s = v.trim();
  if (s.length > 1024 || /[\u0000-\u001f]/.test(s)) return { loi: 'Đường dẫn không hợp lệ.' };
  if (s.startsWith('file://')) { try { s = decodeURIComponent(new URL(s).pathname); } catch { return { loi: 'Đường dẫn không hợp lệ.' }; } }
  if (s === '~' || s.startsWith('~/')) s = path.join(nha, s.slice(1));
  if (!path.isAbsolute(s)) return { loi: 'Cần đường dẫn TUYỆT ĐỐI (vd /Users/ten/Desktop/logo.png hoặc ~/Desktop/logo.png) — hỏi người dùng tệp nằm ở đâu.' };
  const p = path.normalize(s);
  if (laAn(p)) return { loi: 'Không nhập tệp trong thư mục / tệp ẩn (tên bắt đầu bằng dấu chấm).' };
  return { p };
}

const laAn = (p: string): boolean => p.split(/[\\/]+/).some((d) => d.startsWith('.') && d !== '.' && d !== '..');

/** Kiểm đủ: phần thuần + giải symlink (đích cũng không được ẩn) + phải là tệp thường. */
export async function kiemDuongDanNhap(v: unknown, nha: string = os.homedir()): Promise<{ p: string } | { loi: string }> {
  const k = kiemDuongDanTho(v, nha);
  if ('loi' in k) return k;
  let that: string;
  try { that = await fsp.realpath(k.p); } catch { return { loi: `Không thấy tệp "${k.p}".` }; }
  if (laAn(that)) return { loi: 'Không nhập tệp trong thư mục / tệp ẩn (tên bắt đầu bằng dấu chấm).' };
  const st = await fsp.stat(that).catch(() => null);
  if (!st?.isFile()) return { loi: `"${k.p}" không phải tệp.` };
  return { p: that };
}
