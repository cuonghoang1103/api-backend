/**
 * Khoá có tồn tại (với khách) không — hỏi ở MÁY CHỦ để trả đúng mã 404 (22/12/2026). Dùng ở middleware và ở page.tsx.
 *
 * Vì sao phải ở middleware: `app/loading.tsx` bọc mọi trang trong Suspense ⇒ Next đã gửi mã 200 trước khi trang gọi được
 * `notFound()` (đo thật nhiều lần, xem chú thích ở app/blog/[slug]). Middleware chạy trước byte đầu tiên; viết lại sang một
 * đường KHÔNG có trang nào thì Next dựng `not-found.tsx` với mã 404 thật.
 *
 * ⚠️ Chỉ kết luận "không có" khi backend trả ĐÚNG 404. 5xx, 429, quá giờ, mất mạng ⇒ 'khong-ro' ⇒ trang chạy như thường:
 * một nhịp backend khởi động lại không được làm Google gỡ khoá thật khỏi chỉ mục.
 */
export type TrangThaiKhoa = 'co' | 'khong-co' | 'khong-ro';

/** Đường cố ý không khớp trang nào. Đừng tạo route dưới tên này. */
export const DUONG_KHONG_CO = '/khong-tim-thay/khoa-hoc';

export function trangThaiTuMa(status: number): TrangThaiKhoa {
  if (status === 404) return 'khong-co';
  return status >= 200 && status < 300 ? 'co' : 'khong-ro';
}

/** `/courses/<slug>` ⇒ slug; mọi đường khác (danh sách, /learn, ảnh OG…) ⇒ null. */
export function slugTrangKhoa(pathname: string): string | null {
  const m = /^\/courses\/([^/]+)\/?$/.exec(pathname);
  if (!m) return null;
  try { return decodeURIComponent(m[1]!); } catch { return null; }
}

/** Có dấu hiệu đăng nhập ⇒ KHÔNG chốt 404 ở máy chủ: khoá nháp/riêng admin trả 404 cho khách nhưng chủ khoá vẫn xem được. */
export function coCookiePhien(cookie: string): boolean {
  return /(?:^|;\s*)(?:backend_token|(?:__Secure-)?(?:authjs|next-auth)\.session-token(?:\.\d+)?)=[^;\s]/.test(cookie);
}

// Khoá đã xác nhận CÓ thì 5 phút sau mới hỏi lại (gói `?gon=1` nặng). 'khong-co' không nhớ: khoá vừa đăng phải mở được ngay.
const NHO_MS = 5 * 60_000;
const daThay = new Map<string, number>();

export async function kiemKhoa(slug: string, goc: string, goi: typeof fetch = fetch, bayGio = Date.now()): Promise<TrangThaiKhoa> {
  if ((daThay.get(slug) ?? 0) > bayGio) return 'co';
  try {
    const r = await goi(`${goc}/api/v1/courses/${encodeURIComponent(slug)}?gon=1`, {
      headers: { accept: 'application/json' }, cache: 'no-store', signal: AbortSignal.timeout(2500),
    });
    void r.body?.cancel().catch(() => {});
    const kq = trangThaiTuMa(r.status);
    if (kq === 'co') {
      if (daThay.size > 1000) daThay.clear();
      daThay.set(slug, bayGio + NHO_MS);
    }
    return kq;
  } catch {
    return 'khong-ro';
  }
}
