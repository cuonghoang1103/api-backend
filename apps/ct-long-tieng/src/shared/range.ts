/**
 * Phân tích header HTTP `Range` cho giao thức `ctlt-media` — hàm thuần, có test.
 *
 * Vì sao tự làm: `net.fetch(file://…)` của Electron 33 cắt đúng số byte theo Range nhưng trả **status 200** và KHÔNG
 * có `Content-Range` / `Content-Length` / `Accept-Ranges` ⇒ Chromium coi nguồn là luồng không tua được
 * (`video.seekable` = [0,0]) ⇒ kéo thanh tiến trình, ±10 s… đều bật về 0 (lỗi 14/12/2026, xem docs/so-loi.md).
 *
 * Chỉ hỗ trợ MỘT khoảng (thẻ <video> không bao giờ xin nhiều khoảng).
 */
export type KhoangByte = { dau: number; cuoi: number };

/**
 * - `null`        ⇒ không có Range (hoặc dạng lạ không phải `bytes=`) ⇒ trả cả tệp (200).
 * - `'khong-hop'` ⇒ khoảng nằm ngoài tệp ⇒ 416.
 * - `{dau,cuoi}`  ⇒ 206, `cuoi` là byte CUỐI (bao gồm).
 */
export function phanTichRange(header: string | null | undefined, kichThuoc: number): KhoangByte | 'khong-hop' | null {
  if (!header) return null;
  const m = /^\s*bytes\s*=\s*(\d*)\s*-\s*(\d*)\s*(,.*)?$/i.exec(header);
  if (!m) return null;
  const [, a, b] = m;
  if (a === '' && b === '') return null;
  if (kichThuoc <= 0) return 'khong-hop';
  if (a === '') {
    // bytes=-500 ⇒ 500 byte cuối.
    const n = Number(b);
    if (n <= 0) return 'khong-hop';
    return { dau: Math.max(0, kichThuoc - n), cuoi: kichThuoc - 1 };
  }
  const dau = Number(a);
  if (dau >= kichThuoc) return 'khong-hop';
  const cuoi = b === '' ? kichThuoc - 1 : Math.min(Number(b), kichThuoc - 1);
  if (cuoi < dau) return 'khong-hop';
  return { dau, cuoi };
}
