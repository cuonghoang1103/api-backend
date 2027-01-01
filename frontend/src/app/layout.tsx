import { Suspense } from 'react';
import PageViewTracker from '@/components/analytics/PageViewTracker';
import '@/app/globals.css'
// Chủ đề 4 mùa (lựa chọn thêm) — chỉ có luật khi <html data-mua=…>; không chọn gì thì không khớp luật nào.
import '@/app/chu-de-mua.css'
// CT Design v1 tokens + opt-in overrides (active only when <html class="ui-v2">).
import '@/app/ui-v2.css'
// ui-v3 (21/12/2026): Be Vietnam Pro + hiệu ứng/khung chờ/focus/toast + khung trái /feed. Tệp riêng để dễ gộp và dễ
// lùi — bỏ dòng này là về đúng v2. Phải nạp SAU ui-v2.css (đè biến font của v2).
import '@/styles/ui-v3.css'
// Tám màu nghĩa của lệnh, log, mã trong bài học (máy chủ gắn lớp sẵn).
import '@/app/mau-lenh.css'
import type { Metadata, Viewport } from 'next'
// Self-hosted fonts via @fontsource (npm) instead of next/font/google.
// The Google-Fonts build-time fetch (fonts.gstatic.com) was flaky from
// the VPS and repeatedly failed the deploy ("Failed to fetch Poppins from
// Google Fonts"). @fontsource ships the woff2 in node_modules, so the
// build is fully offline. We import the per-WEIGHT css (not the
// per-subset one): each weight file declares every subset with its own
// `unicode-range`, so the browser still downloads only latin+vietnamese
// on demand AND Vietnamese renders correctly. (The per-subset files omit
// unicode-range, which would make same-weight faces override each other
// and drop Vietnamese glyphs.) Families 'Inter'/'Poppins'/'JetBrains
// Mono' are wired to --font-* in globals.css :root.
import '@fontsource/inter/300.css'
import '@fontsource/inter/400.css'
import '@fontsource/inter/500.css'
import '@fontsource/inter/600.css'
import '@fontsource/inter/700.css'
import '@fontsource/be-vietnam-pro/400.css'
import '@fontsource/be-vietnam-pro/500.css'
import '@fontsource/be-vietnam-pro/600.css'
import '@fontsource/be-vietnam-pro/700.css'
import '@fontsource/poppins/400.css'
import '@fontsource/poppins/500.css'
import '@fontsource/poppins/600.css'
import '@fontsource/poppins/700.css'
// Nunito: chữ tròn, thân thiện — CHỈ dùng trong My Language (class `font-round`)
// cho tiêu đề và các con số lớn (XP, streak). Không đặt làm font mặc định:
// đổi typography toàn site vì một module là cái giá quá đắt.
import '@fontsource/nunito/700.css'
import '@fontsource/nunito/800.css'
import '@fontsource/jetbrains-mono/400.css'
import '@fontsource/jetbrains-mono/500.css'
// Fraunces: chữ CÓ CHÂN tương phản cao — CHỈ dùng cho tiêu đề lớn của trang chủ
// "/" (class `font-editorial`, xem `.landing-root` trong globals.css). Không đặt
// làm font tiêu đề mặc định: đổi typography toàn site vì một trang là cái giá
// quá đắt — cùng lý do với Nunito ở trên.
// Lấy bản `opsz.css` chứ không phải `index.css`: nó mang thêm trục OPTICAL SIZE
// (9→144). Chữ có chân thật sự sẽ tăng độ tương phản nét thanh/nét đậm khi cỡ
// chữ lớn lên — đó chính là thứ làm tiêu đề 68px trông "sang" thay vì trông như
// chữ thân bài bị phóng to. Trình duyệt tự nội suy theo `font-size`
// (`font-optical-sizing: auto` là mặc định), tiêu đề h1 ghim tay ở 110.
// File có subset `vietnamese` riêng kèm unicode-range nên tiếng Việt vẫn đúng dấu.
import '@fontsource-variable/fraunces/opsz.css'
import dynamic from 'next/dynamic'
import SiteNav from '@/components/layout/nav/SiteNav'
import CartDrawer from '@/components/shop/CartDrawer'
import { CART_ENABLED } from '@/lib/featureFlags'
import AuthProvider from '@/components/providers/AuthProvider'
import ToasterProvider from '@/components/providers/ToasterProvider'
import TanStackQueryProvider from '@/components/providers/TanStackQueryProvider'
import ServiceWorkerRegister from '@/components/providers/ServiceWorkerRegister'
import AppBootSplash from '@/components/ui/AppBootSplash'
import AuthBoot from '@/components/providers/AuthBoot'
import GacHoiDanhGia from '@/components/gopY/GacHoiDanhGia'
import BaoHoatDong from '@/components/providers/BaoHoatDong'
import MusicAudioController from '@/components/music/MusicAudioController'
import ChoTiengNen from '@/components/tieng-nen/ChoTiengNen'
import MusicHistoryRecorder from '@/components/music/MusicHistoryRecorder'
import NenNgheNhac from '@/components/music/NenNgheNhac'
import KhungYouTube from '@/components/music/KhungYouTube'
import LocaleWrapper from '@/components/providers/LocaleWrapper'
import ClientOnly from '@/components/providers/ClientOnly'
import { ThemeProvider } from '@/context/ThemeContext'
import { THEME_BOOT_SCRIPT } from '@/context/themeLogic'
import { DEFAULT_HTML_LANG, LOCALE_BOOT_SCRIPT } from '@/context/localeBoot'
import { CHU_DE_MUA_BOOT_SCRIPT } from '@/lib/chuDeMua/logic'
import { UI_V2_BOOT_SCRIPT } from '@/lib/uiV2'
import { BOOT_SPLASH_SCRIPT } from '@/lib/bootSplash'
import ChuDeMuaHost from '@/components/chuDeMua/ChuDeMuaHost'
import ChuyenTrangMuot from '@/components/providers/ChuyenTrangMuot'
// Chân trang chung kiểu NVIDIA (21/12/2026) — tự chọn trang để hiện, chỉ dưới html.ui-v2.
import ChanTrangWeb from '@/components/layout/chanTrang/ChanTrangWeb'

// Font families are self-hosted via the @fontsource CSS imports above
// and exposed as --font-inter / --font-poppins / --font-jetbrains-mono
// in globals.css :root (consumed by tailwind fontFamily + globals).

const GlobalMusicPlayer = dynamic(
  () => import('@/components/music/GlobalMusicPlayer'),
  { ssr: false }
)

// Phase 3: Listen Together realtime bridge. Renders nothing; reuses the
// existing socket. Mounted once here so sync survives route changes.
const ListenTogetherSync = dynamic(
  () => import('@/components/music/ListenTogetherSync'),
  { ssr: false }
)

// Đối kháng (05/10/2026): thẻ lời mời chơi cờ/bài hiện ở MỌI trang (nghe `dk:loi-moi`).
const LoiMoiDoiKhang = dynamic(
  () => import('@/components/doiKhang/LoiMoiDoiKhang'),
  { ssr: false }
)

const FloatingAIAssistant = dynamic(
  () => import('@/components/chat/FloatingAIAssistant'),
  { ssr: false }
)

const SoundInitializer = dynamic(
  () => import('@/components/providers/SoundInitializer'),
  { ssr: false }
)

// Âm thanh giao diện (bấm nút, công tắc, hộp thoại, toast) — lib/amThanhUi.ts.
const AmThanhUiHost = dynamic(
  () => import('@/components/providers/AmThanhUiHost'),
  { ssr: false }
)

const ProExpiryReminder = dynamic(
  () => import('@/components/pro/ProExpiryReminder'),
  { ssr: false }
)

const NhacWeb = dynamic(() => import('@/components/phatTrien/NhacWeb'), { ssr: false })
const LangReviewReminder = dynamic(
  () => import('@/components/language/LangReviewReminder'),
  { ssr: false }
)

// Ghi nhanh (Alt+Shift+N / sự kiện 'ghi-nhanh:mo') — chỉ bộ nghe phím nhỏ;
// ô nổi thật được tải lười khi mở lần đầu. Khách thì không làm gì.
const QuickCaptureHost = dynamic(
  () => import('@/components/notes/QuickCaptureHost'),
  { ssr: false }
)

const PWAInstallPrompt = dynamic(
  () => import('@/components/providers/PWAInstallPrompt'),
  { ssr: false }
)

// Facebook-style comment modal. Store-driven, mounted once so it's
// available on every surface (feed, profile, saved). Opens whenever
// a PostCard's "Bình luận" button (or a ?comment=N deep-link) fires.
const PostCommentModal = dynamic(
  () => import('@/components/social/PostCommentModal'),
  { ssr: false }
)

// Realtime admin-announcement robot popup (2026-07-09). Store-driven,
// mounted once so an admin announcement flies in on EVERY page — even
// where the FloatingAIAssistant idle bubble is hidden (mobile/admin).
const AnnouncementBotPopup = dynamic(
  () => import('@/components/social/AnnouncementBotPopup'),
  { ssr: false }
)
// Hộp nhập mã xác thực 2 lớp (step-up admin) — interceptor trong lib/api.ts
// mở nó khi backend trả 403 MFA_REQUIRED. Mount ở GỐC vì quyền admin còn dùng
// ngoài /admin (xoá bài người khác trên feed, hàng đợi hỗ trợ /messages…).
const MfaStepUpDialog = dynamic(
  () => import('@/components/admin/MfaStepUpDialog'),
  { ssr: false }
)

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'https://cuongthai.com'),
  title: {
    default: 'CuongThai — Cuong Hoang, Software Engineer',
    template: '%s | CuongThai',
  },
  description:
    'CuongThai, trang cá nhân của Cuong Hoang: ghi chép lập trình mình soạn cùng AI, Code Lab để luyện tay, phòng thi cho sinh viên FPTU, và những sản phẩm mình đang dựng: CT Work, CT Language.',
  keywords: [
    'CuongThai',
    'Cuong Hoang',
    'portfolio',
    'Software Engineer',
    'Node.js',
    'DevOps',
    'Vietnam developer',
    'Next.js',
    'Spring Boot',
  ],
  authors: [{ name: 'Cuong Hoang', url: 'https://cuongthai.com' }],
  creator: 'Cuong Hoang',
  publisher: 'CuongThai',
  applicationName: 'CuongThai',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'CuongThai',
  },
  icons: {
    // PNG multi-resolution set (from /favicon_io): 16x16 is the
    // browser tab favicon, 32x32 is the high-DPI tab/bookmark icon,
    // apple-touch-icon is the iOS home-screen icon (180x180 is the
    // iOS recommendation). android-chrome-* are PWA install icons
    // declared in /public/manifest.json.
    //
    // Note: we no longer ship a SVG variant — the original SVG was a
    // generic 'C' gradient placeholder from a code-generation tool
    // (commit 7690cdc). Replaced with the actual brand mark
    // (sleeping-cat with laptop + Zzz).
    icon: [
      { url: '/favicon.ico', sizes: '16x16 32x32', type: 'image/x-icon' },
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/android-chrome-192x192.png', sizes: '192x192', type: 'image/png' },
    ],
    apple: '/apple-touch-icon.png',
  },
  // Open Graph (Facebook, LinkedIn, Discord, …) — used when someone
  // shares the homepage on social. The og:image MUST be a 1200x630
  // PNG/JPG. Served by ./opengraph-image.tsx, which returns the pixel
  // card og-bia-pixel.jpg (12/12/2026 — same art as the fanpage cover). Per-page OG overrides go
  // in each page's metadata export.
  openGraph: {
    type: 'website',
    locale: 'vi_VN',
    alternateLocale: 'en_US',
    // No hardcoded `url` here. og:url is INHERITED by every page, and Facebook
    // Messenger uses og:url as a shared link's click destination — a fixed
    // homepage value made every deep link (e.g. /code-lab/lab211) preview AND
    // open as "/". With og:url absent, Facebook uses the actual URL it scraped,
    // so each page shares correctly. Pages that want an explicit og:url/canonical
    // set it in their own metadata (e.g. code-lab/[trackSlug]/layout.tsx).
    siteName: 'CuongThai',
    title: 'CuongThai — Cuong Hoang, Software Engineer',
    description:
      'CuongThai, trang cá nhân của Cuong Hoang: ghi chép lập trình mình soạn cùng AI, Code Lab để luyện tay, phòng thi cho sinh viên FPTU, và những sản phẩm mình đang dựng: CT Work, CT Language.',
    images: [
      {
        url: '/opengraph-image',
        width: 1200,
        height: 630,
        alt: 'CuongThai — Cuong Hoang, Software Engineer',
        type: 'image/jpeg',
      },
    ],
  },
  // Twitter card — large_image shows the branded image we generate
  // in ./twitter-image.tsx. Same renderer as the OG card so both
  // previews look identical.
  twitter: {
    card: 'summary_large_image',
    title: 'CuongThai — Cuong Hoang, Software Engineer',
    description:
      'CuongThai, trang cá nhân của Cuong Hoang: ghi chép lập trình mình soạn cùng AI, Code Lab để luyện tay, phòng thi cho sinh viên FPTU, và những sản phẩm mình đang dựng: CT Work, CT Language.',
    creator: '@cuonghoang1103',
    images: ['/twitter-image'],
  },
  // Robots: opt in to indexing by default. Pages that should NOT
  // be indexed (admin, auth, etc.) override this with their own
  // `robots: { index: false }` in their page-level metadata.
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  // No site-wide canonical. A hardcoded homepage canonical was INHERITED by
  // every page, telling search engines each deep page was a duplicate of "/".
  // Per-page canonicals live in each route's own metadata (blog, courses,
  // code-lab/[trackSlug]/layout.tsx, …); the homepage is self-canonical.
  // Google Search Console verification. Set the meta token from
  // Search Console via NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION (baked
  // at build time). When unset, no tag is emitted. Registering the
  // site + submitting sitemap.xml in Search Console is what actually
  // gets "cuongthai" to show up when searched — the code side is ready.
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,
  },
}

// Separate `viewport` export (Next.js 14 way — keeps it
// from clashing with the static `metadata` object above).
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  // `cover` lets content extend under the iOS notch / home
  // indicator so we can pad with env(safe-area-inset-*).
  // Desktop browsers ignore viewport-fit, so this is a
  // mobile-only change with no effect on desktop layout.
  viewportFit: 'cover',
  themeColor: '#0a0a14',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // JSON-LD structured data for the homepage. This is a
  // Schema.org/Person + WebSite + Organization triple that
  // gives Google rich-result data for the site owner.
  //
  // - Person: anchors the "author" of the portfolio
  // - WebSite: declares the site's canonical name + search
  //   target (we don't have a search results page yet, so we
  //   point at the homepage as a fallback)
  // - Organization: links the Person to the brand
  //
  // Note: This is the SITE-WIDE block. Page-level JSON-LD
  // (Course, BlogPosting, Product) should be added inside
  // each page component as its own <Script type="ld+json">
  // element, so the data is per-page.
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': 'https://cuongthai.com/#website',
        url: 'https://cuongthai.com',
        name: 'CuongThai',
        // Brand aliases so a search for "cuongthai" / "cuong thai"
        // maps to this site.
        alternateName: ['cuongthai', 'Cuong Thai', 'cuongthai.com'],
        description:
          'CuongThai, trang cá nhân của Cuong Hoang: ghi chép lập trình mình soạn cùng AI, Code Lab để luyện tay, phòng thi cho sinh viên FPTU, và những sản phẩm mình đang dựng: CT Work, CT Language.',
        inLanguage: 'vi-VN',
        publisher: { '@id': 'https://cuongthai.com/#person' },
      },
      {
        '@type': 'Person',
        '@id': 'https://cuongthai.com/#person',
        name: 'Cuong Hoang',
        url: 'https://cuongthai.com',
        jobTitle: 'Full-Stack Developer & AI Engineer',
        knowsAbout: [
          'Next.js',
          'React',
          'TypeScript',
          'Spring Boot',
          'PostgreSQL',
          'Docker',
          'AI / LLM',
        ],
        sameAs: [
          'https://github.com/cuonghoang1103',
          'https://www.facebook.com/hoangnghiacuong',
        ],
      },
      {
        '@type': 'Organization',
        '@id': 'https://cuongthai.com/#org',
        name: 'CuongThai',
        url: 'https://cuongthai.com',
        logo: 'https://cuongthai.com/favicon.png',
        founder: { '@id': 'https://cuongthai.com/#person' },
      },
    ],
  }

  return (
    <html
      lang={DEFAULT_HTML_LANG}
      suppressHydrationWarning
    >
      <body suppressHydrationWarning className="antialiased">
        {/* Page-view reporting. Wrapped in Suspense because it reads search
            params, which opts the whole route into client rendering otherwise. */}
        <Suspense fallback={null}>
          <PageViewTracker />
        </Suspense>
        {/* Boot splash — nằm sẵn trong HTML nhưng CSS ẩn; script bên dưới chỉ bật nó ở trang chủ và khi mở như app (PWA).
            Trang con hiện nội dung ngay — lý do + luật ở lib/bootSplash.ts. AppBootSplash làm mờ và gỡ nó sau hydrate. */}
        <div id="app-splash" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/favicon.png" alt="" width={96} height={96} />
          <div className="app-splash__bar" />
          <div className="app-splash__brand">CuongThai</div>
        </div>
        <script dangerouslySetInnerHTML={{ __html: BOOT_SPLASH_SCRIPT }} />

        {/* No-flash theme boot: runs synchronously BEFORE first paint
            so the html element already carries .dark/.light when the
            CSS variables in globals.css resolve. Without this, SSR
            ships a class-less <html> (= light :root variables) and
            ThemeProvider only applies the stored theme in a useEffect
            — a visible wrong-theme flash on every load. Default is
            'dark' to match ThemeContext's getServerSnapshot(). Từ 18/10/2026
            hiểu cả 'system' (theo prefers-color-scheme) — script nằm ở
            context/themeLogic.ts, có test. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              // + chủ đề mùa (24/10/2026): gắn data-mua trước lần vẽ đầu — Mặc định thì không đụng gì.
              LOCALE_BOOT_SCRIPT + ';' + THEME_BOOT_SCRIPT + CHU_DE_MUA_BOOT_SCRIPT + UI_V2_BOOT_SCRIPT,
          }}
        />
        {/* Site-wide JSON-LD. The next/script wrapper defers it
            so it doesn't block first paint. Pages that need
            per-page structured data (Course, BlogPosting,
            Product) add their own <script type="application/
            ld+json"> inside the page component. */}
        <script
          type="application/ld+json"
          // dangerouslySetInnerHTML is required because Next
          // would otherwise escape the JSON braces and break
          // the parser. The payload is a static const above,
          // so there's no XSS surface.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      <AuthProvider>
        {/* Must be inside AuthProvider so useAuth() works if any future
            callers need it, and inside SessionProvider for consistency. */}
        <AuthBoot />
        <BaoHoatDong />
        {/* Hộp robot hỏi đánh giá 5 sao sau một thời gian dùng (08/11/2026) — giao diện chỉ tải khi đủ điều kiện. */}
        <GacHoiDanhGia />
        <ToasterProvider />
        <TanStackQueryProvider>
       <ThemeProvider>
          <LocaleWrapper>
            <ServiceWorkerRegister />
            <AppBootSplash />
            <ClientOnly>
              <SiteNav />
              {CART_ENABLED && <CartDrawer />}
            </ClientOnly>

            {/* The ☰ drawer (NavigationDock) is gone since 02/11/2026 — every
                destination now lives in SiteNav's mega menus. `.app-main` is
                still the hook globals.css pads for the phone bottom tabs. */}
            <main className="app-main min-h-screen w-full">
              {children}
              {/* Trong <main> (không phải sau nó): phần đệm đáy của .app-main (thanh tab điện thoại, nút robot)
                  nằm DƯỚI chân trang ⇒ chân trang không bị thanh tab che. */}
              {/* Dựng sẵn ở máy chủ (24/12/2026, trước bọc ClientOnly): menu trên chỉ có ở trình duyệt, nên đây là chỗ duy nhất
                  HTML gốc có link thật, nhìn thấy được, tới /courses, /academy… */}
              <ChanTrangWeb />
            </main>

            <ClientOnly>
              <MusicAudioController />
              <MusicHistoryRecorder />
              <NenNgheNhac />
              <KhungYouTube />
              <GlobalMusicPlayer />
              <ListenTogetherSync />
              <ChoTiengNen />
              <LoiMoiDoiKhang />
              <FloatingAIAssistant />
              <ProExpiryReminder />
              <LangReviewReminder />
              <NhacWeb />
              <QuickCaptureHost />
              <SoundInitializer />
              <AmThanhUiHost />
              <PWAInstallPrompt />
              <PostCommentModal />
              <AnnouncementBotPopup />
              <MfaStepUpDialog />
              <ChuDeMuaHost />
              <ChuyenTrangMuot />
            </ClientOnly>
          </LocaleWrapper>
        </ThemeProvider>
        </TanStackQueryProvider>
      </AuthProvider>
      </body>
    </html>
  )
}
