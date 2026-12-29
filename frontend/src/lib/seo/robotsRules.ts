import type { MetadataRoute } from 'next'

/** Đường KHÔNG cho bò — dùng CHUNG cho mọi nhóm user-agent (xem robotsRules). */
export const ROBOTS_DISALLOW = [
  '/admin/',         // admin dashboard
  '/api/',           // internal API
  '/dashboard',      // user-only dashboard
  '/profile',        // user-only profile
  '/my-courses',     // user-only
  '/my-orders',      // user-only
  '/wallet',         // ví điểm — số dư riêng của từng người
  '/llm-key',        // key API riêng — không bao giờ để lập chỉ mục
  '/messages',       // private messaging
  '/cart',           // session-bound cart
  '/checkout',       // checkout flow
  '/payment/',       // payment callbacks
  '/oauth-callback', // OAuth flow
  '/auth/',          // auth flows
  '/login',          // login form
  '/register',       // register form
  '/forgot-password',
  '/reset-password',
  '/verify-',
  '/offline',        // PWA offline page
]

/**
 * Robot gom dữ liệu bị từ chối cả trang web (29/12/2026). Lời nhờ nằm ở đây, hàng rào thật nằm ở `map $robot_bi_chan`
 * trong nginx/nginx.conf; hai danh sách phải giống nhau. Không thêm máy tìm kiếm hay khung xem trước link vào đây.
 */
export const ROBOT_BI_CHAN = [
  'Amazonbot', 'meta-externalagent', 'Bytespider', 'GPTBot', 'ClaudeBot', 'CCBot',
  'AhrefsBot', 'SemrushBot', 'MJ12bot', 'DotBot', 'DataForSeoBot', 'PetalBot',
]

/**
 * Googlebot chỉ nghe nhóm RIÊNG của nó và bỏ qua hẳn nhóm `*` — nên danh sách cấm phải có mặt đủ ở cả hai. Trước
 * 22/12/2026 nhóm Googlebot chỉ cấm /admin/ + /api/, tức mọi trang riêng tư còn lại đều mở với Google.
 *
 * /shop chỉ được mời bò khi cửa hàng bật (lib/featureFlags.ts); tắt thì trang đó chuyển về trang chủ.
 */
export function robotsRules(shopEnabled: boolean): NonNullable<MetadataRoute.Robots['rules']> {
  return [
    { userAgent: '*', allow: '/', disallow: ROBOTS_DISALLOW },
    { userAgent: ROBOT_BI_CHAN, disallow: '/' },
    { userAgent: 'Googlebot', allow: shopEnabled ? ['/', '/shop/'] : ['/'], disallow: ROBOTS_DISALLOW },
  ]
}
