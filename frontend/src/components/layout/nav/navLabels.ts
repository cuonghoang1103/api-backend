/**
 * The SMALL half of the navigation copy — what the always-mounted bar needs.
 * The full tree (icons + descriptions) is `navTree.ts` and only loads in lazy
 * chunks. Keep this file free of icon imports.
 */
export type MenuId = 'learn' | 'practice' | 'tools' | 'community' | 'about';
export type Locale = 'en' | 'vi';

export const MENU_ORDER: MenuId[] = ['about', 'learn', 'practice', 'tools', 'community'];

export const MENU_LABEL: Record<MenuId, { en: string; vi: string }> = {
  learn: { en: 'Learn', vi: 'Học' },
  practice: { en: 'Practice', vi: 'Luyện tập' },
  tools: { en: 'AI & Tools', vi: 'AI & Công cụ' },
  community: { en: 'Community', vi: 'Cộng đồng' },
  about: { en: 'About', vi: 'Giới thiệu' },
};

/**
 * One hue per menu. The icon tiles of a menu share it, so colour tells you
 * which part of the site an item belongs to — in the panel, the mobile sheet
 * and the ⌘K results alike.
 */
export const MENU_HUE: Record<MenuId, string> = {
  // 21/12/2026: cùng bảng màu `TONE` của navTree (≥ 3:1 trên nền trắng) — trước là neon 500 (#f59e0b, #06b6d4…) chỉ
  // ~2:1 trên nền sáng. Màu icon từng mục do `tone` của section quyết; đây là màu nhóm (chấm ở ngăn menu điện thoại).
  learn: '#6D4AFF',
  practice: '#2563EB',
  tools: '#0369A1',
  community: '#C2410C',
  about: '#0F766E',
};

const UI = {
  en: {
    home: 'CuongThai home',
    search: 'Search',
    searchHint: 'Search pages',
    login: 'Log in',
    signup: 'Sign up',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    mainNav: 'Main',
    back: 'Go back',
    notifications: 'Notifications',
    messages: 'Messenger',
    cart: 'Cart',
    account: 'Account',
    theme: { dark: 'Switch to dark theme', light: 'Switch to light theme' },
    themeShort: { dark: 'Dark', light: 'Light' },
    season: 'Seasons and holidays', seasonShort: 'Theme',
    language: 'Tiếng Việt',
    languageShort: 'VI',
    languageAria: 'Chuyển sang tiếng Việt',
    pro: 'Pro member',
    getPro: 'Upgrade to Pro',
    changePassword: 'Change password',
    logout: 'Log out',
    loggedOut: 'Logged out',
    needHelp: 'Questions about a course or working together?',
    contactPage: 'Contact page',
    paletteTitle: 'Go to…',
    palettePlaceholder: 'Search pages, courses and articles…',
    paletteEmpty: 'Nothing matches that. Browse everything instead:',
    paletteLoading: 'Searching courses and articles…',
    paletteError: 'Could not search courses and articles right now. Browse them here:',
    paletteKinds: { khoaHoc: 'Courses', monAcademy: 'Academy subjects', loTrinh: 'Roadmaps', baiViet: 'Articles' },
    paletteAllCourses: 'All courses',
    paletteAllArticles: 'All articles',
    paletteSearchPeople: 'Search people for',
    paletteAccount: 'Your account',
    paletteHint: 'to open · Esc to close',
    menuTitle: 'Menu',
    signedOutHint: 'Sign in to save your progress.',
  },
  vi: {
    home: 'Trang chủ CuongThai',
    search: 'Tìm kiếm',
    searchHint: 'Tìm trang',
    login: 'Đăng nhập',
    signup: 'Đăng ký',
    openMenu: 'Mở menu',
    closeMenu: 'Đóng menu',
    mainNav: 'Điều hướng chính',
    back: 'Quay lại',
    notifications: 'Thông báo',
    messages: 'Tin nhắn',
    cart: 'Giỏ hàng',
    account: 'Tài khoản',
    theme: { dark: 'Chuyển sang giao diện tối', light: 'Chuyển sang giao diện sáng' },
    themeShort: { dark: 'Tối', light: 'Sáng' },
    season: 'Chủ đề mùa và lễ', seasonShort: 'Chủ đề',
    language: 'English',
    languageShort: 'EN',
    languageAria: 'Switch to English',
    pro: 'Thành viên Pro',
    getPro: 'Nâng cấp Pro',
    changePassword: 'Đổi mật khẩu',
    logout: 'Đăng xuất',
    loggedOut: 'Đã đăng xuất',
    needHelp: 'Cần tư vấn khoá học hoặc muốn hợp tác?',
    contactPage: 'Trang liên hệ',
    paletteTitle: 'Đi tới…',
    palettePlaceholder: 'Tìm trang, khoá học, bài viết…',
    paletteEmpty: 'Không có kết quả nào khớp. Xem toàn bộ ở đây:',
    paletteLoading: 'Đang tìm khoá học và bài viết…',
    paletteError: 'Chưa tìm được khoá học và bài viết lúc này. Xem toàn bộ ở đây:',
    paletteKinds: { khoaHoc: 'Khoá học', monAcademy: 'Môn Academy', loTrinh: 'Lộ trình', baiViet: 'Bài viết' },
    paletteAllCourses: 'Tất cả khoá học',
    paletteAllArticles: 'Tất cả bài viết',
    paletteSearchPeople: 'Tìm người tên',
    paletteAccount: 'Tài khoản của bạn',
    paletteHint: 'để mở · Esc để đóng',
    menuTitle: 'Menu',
    signedOutHint: 'Đăng nhập để lưu tiến độ học.',
  },
} as const;

export type UiCopy = (typeof UI)['en'];
export function uiCopy(locale: string): UiCopy {
  return (locale === 'vi' ? UI.vi : UI.en) as UiCopy;
}

/** Public contact points — same set as the old top bar and the About page. */
export const CONTACT = {
  phone: '+84399360938',
  zalo: 'https://zalo.me/0399360938',
  email: 'cuongthaihnhe176322@gmail.com',
  facebook: 'https://www.facebook.com/CuongHoangswit/',
} as const;

/** Global ⌘K palette: these pages own ⌘K themselves, so the global one steps aside. */
export const PAGES_WITH_OWN_CMD_K = ['/notes', '/work', '/admin', '/ai-templates', '/hub', '/dashboard/cyber-tasks'];
export function pageOwnsCmdK(pathname: string | null): boolean {
  if (!pathname) return false;
  if (/^\/courses\/[^/]+\/learn/.test(pathname)) return true;
  return PAGES_WITH_OWN_CMD_K.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

/** Event other components can fire to open the palette (e.g. a search button). */
export const OPEN_PALETTE_EVENT = 'ct:open-palette';

/**
 * Which top-level menu "owns" a path — drives the underline on the bar without
 * loading the full tree. Keep in step with `navTree.ts` (`navTree.test.ts`
 * checks every tree href resolves to its own menu here).
 */
export const MENU_PREFIXES: Record<MenuId, string[]> = {
  learn: ['/academy', '/courses', '/roadmap', '/hoc-tap', '/bang-hoc', '/exam', '/books', '/tu-dien-lenh', '/bo-cong-cu', '/kham-pha', '/my-courses', '/certificates'],
  practice: ['/code-lab', '/algorithms', '/simulation', '/maker-lab', '/interview', '/cv', '/language'],
  // `/language/app` (trang chủ app CT Language) nằm ở "Gói & cửa hàng" của menu AI & Công cụ dù là trang con của
  // `/language` (Luyện tập) — tiền tố dài hơn thắng.
  tools: ['/chat', '/voice-mini', '/ai-templates', '/ai-code', '/cli', '/llm-key', '/kiem-tra-key', '/work', '/notes', '/finance', '/music', '/games', '/toc-do-mang', '/pro', '/shop', '/download', '/language/app', '/ct-work', '/ct-courses'],
  community: ['/feed', '/tech-trends', '/forum', '/friends', '/messages', '/gop-y', '/projects', '/repos', '/exp-hub', '/hub'],
  about: ['/about'],
};
export function menuForPath(pathname: string | null): MenuId | null {
  if (!pathname) return null;
  pathname = pathname.replace(/^\/vi(?=\/courses\/)/, ''); // địa chỉ tiếng Việt của bài giáo trình (lib/diaChiNgonNgu.ts)
  // Tiền tố khớp DÀI NHẤT thắng (vd `/language/app` ⇒ tools, `/language` ⇒ practice).
  let best: { id: MenuId; len: number } | null = null;
  for (const id of MENU_ORDER) {
    for (const p of MENU_PREFIXES[id]) {
      if ((pathname === p || pathname.startsWith(`${p}/`)) && (!best || p.length > best.len)) best = { id, len: p.length };
    }
  }
  return best?.id ?? null;
}
