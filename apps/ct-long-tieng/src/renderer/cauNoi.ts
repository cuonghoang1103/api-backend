/**
 * LỚP CẦU NATIVE DUY NHẤT của renderer (H6 — chuẩn bị bản iPad/Safari).
 *
 * Renderer KHÔNG được chạm Electron/Node: mọi việc cần máy (tệp, ffmpeg, Whisper, kho, mạng, Keychain…) đi qua
 * `window.ctlt` — hợp đồng có kiểu `CtltApi` ở `shared/ipc.ts`. Bản Mac: preload (`contextBridge`) cài nó.
 * Bản iPad/web sau này chỉ cần cài một `CtltApi` khác lên `window.ctlt` (WKWebView message handler / fetch tới
 * máy chủ) trước khi nạp renderer — không sửa giao diện.
 *
 * Chỗ còn gắn với nền tảng, phải đổi khi sang iPad (giữ gọn ở đây):
 * - `ctlt-media://` — giao thức tệp của main (206 + Content-Range để tua). iPad: đổi `GIAO_THUC_MEDIA` sang
 *   scheme của WKURLSchemeHandler; URL do main trả về (`url`, `anhNho`, `nghiThu`…) là chuỗi mờ, tự theo.
 * - Kéo tệp từ Finder: đường dẫn thật lấy bằng `webUtils.getPathForFile` trong PRELOAD (không ở renderer).
 * - `localStorage` (cài đặt giao diện, số đo "Nghe như bản xuất") — có sẵn trên Safari, giữ nguyên.
 *
 * `cauNoi.test.ts` quét toàn bộ renderer để giữ các luật này.
 */
import type { CtltApi } from '../shared/ipc';

export const GIAO_THUC_MEDIA = 'ctlt-media://';

/** Cầu native; thiếu (mở renderer trong trình duyệt thường) ⇒ báo rõ thay vì "cannot read properties of undefined". */
export function cau(): CtltApi {
  const c = (globalThis as { ctlt?: CtltApi }).ctlt;
  if (!c) throw new Error('Không có cầu native (window.ctlt) — renderer phải chạy trong app CT Studio.');
  return c;
}

/** URL phát được của một tệp trong kho CT Studio (đường dẫn tương đối, mỗi đoạn được mã hoá). */
export const urlKho = (rel: string): string => `${GIAO_THUC_MEDIA}kho/${rel.split('/').map(encodeURIComponent).join('/')}`;
