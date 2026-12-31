import { NextRequest, NextResponse } from 'next/server';
import { SHOP_ENABLED, CART_ENABLED, COMMERCE_ENABLED } from '@/lib/featureFlags';
import { DUONG_KHONG_CO, coCookiePhien, kiemKhoa, slugTrangKhoa } from '@/lib/khoaTonTai';
import { diaChiCodeLab, ipChuyenTiep, kiemCodeLab } from '@/lib/codelabTonTai';
import { cauHoiCho, kiemTrang } from '@/lib/trangTonTai';
import { chuyenPhongThi } from '@/lib/phongThi/duongCu';
import { getServerApiBaseUrl } from '@/lib/server-api';

/**
 * Edge middleware — runs before any admin or learn route.
 *
 * Auth model:
 * - Backend issues a JWT (`backend_token`) and sets it as an httpOnly
 *   cookie during login. We can't verify the JWT signature in Edge
 *   runtime (no `jsonwebtoken`/`jose` available without a custom build),
 *   so we rely on the backend's `admin_role` companion cookie.
 * - `admin_role` is set to "1" for admins, "0" otherwise, and is
 *   httpOnly so JS can't tamper with it. Edge runtime reads it from
 *   the raw cookie header just fine.
 * - The /api/auth/admin-check route still does the real verification
 *   server-side — we only use it as a *secondary* check in case the
 *   cookie was somehow stale. The cookie is the primary gate so the
 *   middleware doesn't have to do an internal fetch (which used to
 *   fail intermittently and bounce users back to /login).
 *
 * Routes:
 * - /admin/* → admin only (admin_role=1)
 * - /creator/* → admin only (Content Studio, Phase 3+)
 * - /learn/* → any authenticated user (just needs backend_token)
 * - /my-courses → backend_token or a NextAuth session cookie
 */
// Commerce routes that are redirected to the homepage while their feature
// flag is off (see lib/featureFlags.ts). Nothing is deleted — flip the flag
// back on and these pages serve normally again. Redirecting (vs 404) also
// keeps Google from indexing disabled shop/checkout URLs.
function commerceRedirect(request: NextRequest, pathname: string): NextResponse | null {
  const disabled =
    (!SHOP_ENABLED && (pathname === '/shop' || pathname.startsWith('/shop/'))) ||
    (!CART_ENABLED && (pathname === '/cart' || pathname === '/checkout' || pathname === '/my-orders')) ||
    (!COMMERCE_ENABLED &&
      (pathname === '/huong-dan-mua-hang' ||
        pathname === '/chinh-sach-thanh-toan' ||
        pathname === '/chinh-sach-giao-hang' ||
        pathname === '/chinh-sach-doi-tra'));
  return disabled ? NextResponse.redirect(new URL('/', request.url)) : null;
}

export async function middleware(request: NextRequest) {
 const pathname = request.nextUrl.pathname;

 const commerce = commerceRedirect(request, pathname);
 if (commerce) return commerce;

 // Khoá không tồn tại ⇒ 404 thật (lib/khoaTonTai.ts giải thích vì sao phải làm ở đây).
 const slugKhoa = slugTrangKhoa(pathname);
 if (slugKhoa !== null) {
  const khongCo = !coCookiePhien(request.headers.get('cookie') ?? '') && (await kiemKhoa(slugKhoa, getServerApiBaseUrl())) === 'khong-co';
  return khongCo ? NextResponse.rewrite(new URL(DUONG_KHONG_CO, request.url)) : NextResponse.next();
 }

 // Code Lab (24/12/2026): môn/bài không có ⇒ 404 thật; bài có thật mà sai môn ⇒ 308 về đúng địa chỉ. Đã đăng nhập thì để trang
 // tự hỏi bằng phiên của họ (bài nháp của admin trả 404 cho khách). Backend lỗi tạm ⇒ cho qua.
 const codeLab = diaChiCodeLab(pathname);
 if (codeLab) {
  if (coCookiePhien(request.headers.get('cookie') ?? '')) return NextResponse.next();
  const { trangThai, monDung } = await kiemCodeLab(codeLab, getServerApiBaseUrl(), ipChuyenTiep(request.headers));
  if (trangThai === 'khong-co') return NextResponse.rewrite(new URL(DUONG_KHONG_CO, request.url));
  if (!monDung) return NextResponse.next();
  const dung = new URL(request.url); // giữ ?bai=, ?ref=…
  dung.pathname = `/code-lab/${encodeURIComponent(monDung)}/${encodeURIComponent(codeLab.bai!)}`;
  return NextResponse.redirect(dung, 308);
 }

 // Mọi trang chi tiết công khai khác (WEB-59, 24/12/2026): lib/trangTonTai.ts có bảng tuyến + lý do những tuyến được miễn.
 const hoi = cauHoiCho(pathname);
 if (hoi) {
  if (coCookiePhien(request.headers.get('cookie') ?? '')) return NextResponse.next();
  const kq = await kiemTrang(hoi, getServerApiBaseUrl(), `http://127.0.0.1:${process.env.PORT || 3000}`, ipChuyenTiep(request.headers));
  return kq === 'khong-co' ? NextResponse.rewrite(new URL(DUONG_KHONG_CO, request.url)) : NextResponse.next();
 }

 // Phòng thi gộp (23/12/2026): đường cũ trả 308 thật. permanentRedirect() trong page.tsx chỉ ra 200 kèm thẻ meta vì trang đã bắt đầu chảy.
 if (pathname === '/exam' || pathname.startsWith('/exam/mo-phong')) {
  const moi = chuyenPhongThi(pathname, request.nextUrl.searchParams);
  return moi ? NextResponse.redirect(new URL(moi, request.url), 308) : NextResponse.next();
 }

 if (pathname.startsWith('/admin')) {
 return handleAdminRoute(request, pathname);
 }
 if (pathname.startsWith('/creator')) {
 // Content Studio is admin-only. Reuses the exact same
 // cookie gate as /admin/* — no extra config needed.
 return handleAdminRoute(request, pathname);
 }
 if (pathname.startsWith('/learn')) {
 return handleLearnRoute(request, pathname);
 }

 /*
  * Phòng học video cùng AI — chỉ cần đăng nhập, y như /learn.
  *
  * ⚠️ CHỐT PHẢI Ở ĐÂY, KHÔNG PHẢI TRONG `page.tsx`. Trang đó có gọi
  * `redirect()` ở máy chủ, nhưng nó là trang `force-dynamic` có `<Suspense>`
  * nên Next đã bắt đầu CHẢY response trước khi tới lệnh đó — không đặt được
  * mã 307 nữa, và Next lùi về `<meta http-equiv="refresh" content="1;url=…">`.
  * Đo thật trên production 20/09/2026: HTTP 200, KHÔNG có header `Location`,
  * người chưa đăng nhập nhìn trang trống TRỌN MỘT GIÂY rồi mới nhảy.
  *
  * Middleware chạy ở edge, TRƯỚC khi có byte nào được dựng, nên nó trả được
  * 307 thật. `redirect()` trong `page.tsx` vẫn giữ làm lưới đỡ.
  */
 if (pathname.startsWith('/phong-video')) {
 return handleLearnRoute(request, pathname);
 }
 // Khoá của tôi (22/12/2026): chuyển hướng TRƯỚC khi vẽ, thay vì để trang hiện khung rồi client mới đẩy đi.
 // Chỉ xét CÓ cookie hay không: JWT hết hạn mà cookie còn thì client tự làm mới (lib/hetPhien.ts) — không đẩy oan;
 // người đăng nhập Google/GitHub/Apple có thể mới chỉ có cookie phiên NextAuth.
 if (pathname === '/my-courses' && !readCookie(request, 'backend_token') && !coPhienNextAuth(request)) {
  const url = new URL('/login', request.url);
  url.searchParams.set('callbackUrl', pathname);
  return NextResponse.redirect(url);
 }
 // CT Work — cần đăng nhập, TRỪ trang lời mời: người chưa có tài khoản phải
 // xem được "ai mời mình vào đâu" trước khi đăng ký (trang đó tự mời đăng nhập).
 // Và TRỪ link chia sẻ chỉ đọc /work/share/* (giảng viên, khách hàng không có tài khoản).
 if ((pathname === '/work' || pathname.startsWith('/work/')) && !pathname.startsWith('/work/invite/') && !pathname.startsWith('/work/share/')
    // CTW đợt 6b: khảo sát công khai + link khách xác nhận prototype (không tài khoản — chỉ tin token).
    && !pathname.startsWith('/work/survey/') && !pathname.startsWith('/work/mockup-review/')
    // CTW đợt 7b: điền form công khai (không tài khoản — chỉ tin token; form nội bộ tự mời đăng nhập).
    && !pathname.startsWith('/work/form/')) {
 // UX-D: ảnh xem trước (/…/opengraph-image, /…/twitter-image) và bot xem trước link (Messenger, Zalo, Slack…)
 // KHÔNG bị đẩy sang /login — nếu bị đẩy, ô xem trước hiện ảnh trang đăng nhập/ảnh chung của site. Không lộ gì:
 // ảnh/metadata ở đây chỉ có tên workspace + "Sign in to view"; HTML là vỏ client, dữ liệu vẫn cần đăng nhập.
 if (/\/(opengraph-image|twitter-image)(-[\w-]+)?$/.test(pathname) || isLinkPreviewBot(request)) return NextResponse.next();
 return handleLearnRoute(request, pathname);
 }
 return NextResponse.next();
}

/** Bot dựng ô xem trước link (UX-D) — chỉ để KHÔNG chuyển hướng sang /login; giả UA cũng chỉ thấy vỏ trang + tên workspace. */
const LINK_PREVIEW_BOT = /facebookexternalhit|facebookcatalog|Facebot|meta-externalagent|Zalo|Twitterbot|Slackbot|Discordbot|TelegramBot|LinkedInBot|WhatsApp|SkypeUriPreview|Microsoft Teams|Googlebot|bingbot|Applebot|redditbot|Embedly|Iframely|vkShare|Pinterest/i;
function isLinkPreviewBot(request: NextRequest): boolean {
  return LINK_PREVIEW_BOT.test(request.headers.get('user-agent') ?? '');
}

function readCookie(request: NextRequest, name: string): string {
  // In Next.js 14 Edge runtime, request.cookies.get() can return
  // undefined for httpOnly cookies in some hosting environments
  // (notably `output: 'standalone'` when behind a reverse proxy).
  // Parsing the raw cookie header is the bullet-proof path.
  const header = request.headers.get('cookie') ?? '';
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const m = header.match(new RegExp(`(?:^|;\\s*)${escaped}=([^;]*)`));
  return m?.[1] ?? '';
}

/** Cookie phiên NextAuth/Auth.js, kể cả bản `__Secure-` và bản bị chia khúc (`.0`, `.1`). */
function coPhienNextAuth(request: NextRequest): boolean {
  return /(?:^|;\s*)(?:__Secure-)?(?:authjs|next-auth)\.session-token(?:\.\d+)?=[^;\s]/.test(request.headers.get('cookie') ?? '');
}

function redirectToLogin(request: NextRequest, pathname: string, errorCode: string) {
  const url = new URL('/login', request.url);
  url.searchParams.set('redirect', pathname);
  url.searchParams.set('error', errorCode);
  return NextResponse.redirect(url);
}

async function handleAdminRoute(
  request: NextRequest,
  pathname: string,
): Promise<NextResponse> {
  const backendToken = readCookie(request, 'backend_token');
  const adminRole = readCookie(request, 'admin_role');

  if (!backendToken) {
    return redirectToLogin(request, pathname, 'login_required');
  }

  // Fast path: trust the admin_role cookie. It's set by the backend
  // proxy route at the same time as backend_token, and the backend
  // also rotates it on logout (sets maxAge=0).
  if (adminRole === '1') {
    return NextResponse.next();
  }

  // Slow path: cookie says not-admin OR is missing. Ask the backend
  // to double-check — could happen after a role upgrade where the
  // cookie is stale. We give this a short timeout so the middleware
  // doesn't hold the request.
  if (adminRole === '0') {
    // Backend already told us this user is not admin. Don't even
    // bother calling it again.
    return redirectToLogin(request, pathname, 'not_admin');
  }

  try {
    const host = request.headers.get('host') ?? 'cuongthai.com';
    const protocol = request.headers.get('x-forwarded-proto') ?? 'https';
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 1500);
    const res = await fetch(`${protocol}://${host}/api/auth/admin-check`, {
      method: 'GET',
      headers: { Cookie: `backend_token=${backendToken}` },
      cache: 'no-store',
      signal: ctrl.signal,
    });
    clearTimeout(timer);

    if (res.ok) {
      const data = await res.json().catch(() => null);
      const roles: string[] = data?.data?.roles || [];
      const isAdmin = roles.some(
        (r: string) => (r || '').replace('ROLE_', '').toUpperCase() === 'ADMIN',
      );
      if (isAdmin) return NextResponse.next();
      return redirectToLogin(request, pathname, 'not_admin');
    }
  } catch {
    // Network blip or timeout — fall through to login. Better to
    // ask for a fresh login than to silently grant access.
  }

  return redirectToLogin(request, pathname, 'login_required');
}

async function handleLearnRoute(
  request: NextRequest,
  pathname: string,
): Promise<NextResponse> {
  const backendToken = readCookie(request, 'backend_token');
  if (!backendToken) {
    const url = new URL('/login', request.url);
    url.searchParams.set('callbackUrl', pathname);
    url.searchParams.set('error', 'login_required');
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
 matcher: [
   // ⚠️ PHẢI có mẫu `([^/.]+)`: Next 14 nối `(.json)?` vào sau source, `/courses/:slug` trần thành mẫu chỉ khớp `X.json` ⇒ không bao giờ chạy (prod 22/12).
   // Trang khoá: chỉ lượt tải TRANG (không phải điều hướng/prefetch trong app — những lượt đó trang tự xử lý).
   { source: '/courses/:slug([^/.]+)', missing: [{ type: 'header', key: 'rsc' }] },
   { source: '/code-lab/:mon([^/.]+)', missing: [{ type: 'header', key: 'rsc' }] },
   { source: '/code-lab/:mon([^/.]+)/:bai([^/.]+)', missing: [{ type: 'header', key: 'rsc' }] },
   // Trang chi tiết công khai (lib/trangTonTai.ts). Next đọc matcher lúc dựng nên phải viết chữ thẳng, không sinh từ bảng được.
   { source: '/:muc(blog|tech-trends|projects|games|voice|exp-hub|kham-pha|maker-lab|roadmap|repos|forum|tu-dien-lenh|exam|books|language)/:ma([^/.]+)', missing: [{ type: 'header', key: 'rsc' }] },
   // Địa chỉ bài viết có dấu chấm (`/blog/x.php`): mẫu `[^/.]+` ở trên bỏ qua ⇒ từng trả 200. Chỉ hai mục này vì public/ có tệp thật dưới games/, books/.
   { source: '/:muc(blog|tech-trends)/:ma((?!rss\\.xml)[^/]*\\.[^/]*)', missing: [{ type: 'header', key: 'rsc' }] },
   { source: '/:muc(repos/tag|forum/tim-nhom|code-lab/su-co|tu-dien-lenh/nhom|academy/courses)/:ma([^/.]+)', missing: [{ type: 'header', key: 'rsc' }] },
   { source: '/language/:tieng([^/.]+)/:phan([^/.]+)/:ma([^/.]+)*', missing: [{ type: 'header', key: 'rsc' }] },
   { source: '/courses/:slug([^/.]+)/:trang(learn|gop-y)', missing: [{ type: 'header', key: 'rsc' }] },
   { source: '/academy/courses/:slug([^/.]+)/learn', missing: [{ type: 'header', key: 'rsc' }] },
   { source: '/courses/:slug([^/.]+)/giao-trinh/:bai([^/.]+)', missing: [{ type: 'header', key: 'rsc' }] },
   { source: '/vi/courses/:slug([^/.]+)/giao-trinh/:bai([^/.]+)', missing: [{ type: 'header', key: 'rsc' }] },
   { source: '/ai-templates/:loai([^/.]+)/:nhom([^/.]+)/:ten([^/.]+)', missing: [{ type: 'header', key: 'rsc' }] },
   '/admin/:path*', '/admin', '/creator/:path*', '/creator', '/learn/:path*',
   '/phong-video/:path*',
   '/my-courses',
   '/exam', '/exam/mo-phong', '/exam/mo-phong/:path*',
   '/work', '/work/:path*',
   // Commerce routes — intercepted so they redirect home while disabled.
   '/shop/:path*', '/shop', '/cart', '/checkout', '/my-orders',
   '/huong-dan-mua-hang', '/chinh-sach-thanh-toan', '/chinh-sach-giao-hang', '/chinh-sach-doi-tra',
 ],
};
