import type { Metadata } from 'next';
import localFont from 'next/font/local';

export const metadata: Metadata = {
  title: 'Tiếng Nhật できる日本語 — Bài 0–15',
  description: 'Học tiếng Nhật từ con số 0 theo giáo trình Dekiru Nihongo (JPD113/JPD123): kana, hội thoại, từ vựng, ngữ pháp, chữ Hán, nghe, nói — có gia sư AI.',
  alternates: { canonical: 'https://cuongthai.com/language/ja/dekiru' },
};

/**
 * Phông của trang tổng quan "ga tàu" (ga/). Bản cắt chỉ giữ chữ trang này dùng (~60 KB mỗi tệp, gốc ~3,5 MB),
 * sinh bởi scripts/phong-ga-nhat.sh. Khai ở layout (không ở component) để biến phông chỉ có trong khoá này, và để
 * app desktop — nạp thẳng page.tsx, không qua layout — không phải hiểu next/font (nó lùi về phông hệ thống).
 * Nạp trước đúng bản 900 (tên ga to nhất màn hình); còn lại tải sau, chữ hiện ngay bằng phông hệ thống (swap).
 */
const tron900 = localFont({ src: './ga/phong/mplus-tron-900.woff2', weight: '900', variable: '--phong-ga-dam', display: 'swap', adjustFontFallback: false });
const tron700 = localFont({ src: './ga/phong/mplus-tron-700.woff2', weight: '700', variable: '--phong-ga', display: 'swap', preload: false, adjustFontFallback: false });
const led = localFont({ src: './ga/phong/dotgothic16.woff2', weight: '400', variable: '--phong-ga-led', display: 'swap', preload: false, adjustFontFallback: false });

export default function DekiruLayout({ children }: { children: React.ReactNode }) {
  return <div className={`${tron900.variable} ${tron700.variable} ${led.variable}`}>{children}</div>;
}
