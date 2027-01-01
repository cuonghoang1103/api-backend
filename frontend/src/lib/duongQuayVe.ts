/**
 * Đường quay về sau đăng nhập (`?callbackUrl=` / `?redirect=` / `?next=`) — chỉ nhận đường NỘI BỘ, trả null nếu không an toàn.
 *
 * Kiểm bằng regex `^/(?!/)` là chưa đủ: trình duyệt coi `\` như `/`, nên `/\evil.com` vẫn nhảy ra ngoài; `/.//evil.com`
 * sau khi chuẩn hoá thành `//evil.com`. Vì vậy chuẩn hoá bằng URL rồi mới xét.
 */
const GOC = 'https://noi-bo.invalid';

export function duongNoiBo(tho: string | null | undefined): string | null {
  if (!tho || !tho.startsWith('/') || tho.length > 2000) return null;
  // eslint-disable-next-line no-control-regex
  if (/[\\\u0000-\u0020]/.test(tho)) return null;
  let u: URL;
  try { u = new URL(tho, GOC); } catch { return null; }
  if (u.origin !== GOC || u.pathname.startsWith('//')) return null;
  // Quay về chính trang đăng nhập / vòng OAuth là vòng lặp.
  if (/^\/(login|register|oauth-callback)(\/|$)/.test(u.pathname)) return null;
  return u.pathname + u.search + u.hash;
}

/** Đọc từ query của trang đăng nhập / đăng ký: ưu tiên `callbackUrl`, rồi `redirect` và `next`. */
export function duongQuayVe(q: { get(k: string): string | null }): string | null {
  return duongNoiBo(q.get('callbackUrl')) ?? duongNoiBo(q.get('redirect')) ?? duongNoiBo(q.get('next'));
}

/** Gắn đường quay về vào một trang trong vòng đăng nhập: `kemQuayVe('/register', '/my-courses')`. */
export function kemQuayVe(trang: string, ve: string | null, ten: 'callbackUrl' | 'redirect' = 'callbackUrl'): string {
  return ve ? `${trang}?${ten}=${encodeURIComponent(ve)}` : trang;
}
