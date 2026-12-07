/**
 * Home ("/") — the public landing / front door.
 *
 * The Feed that used to live here now lives at /feed. This is a server component
 * (so the marketing copy is SSR'd for SEO) that renders the client RiveLanding
 * shell; the personalized greeting + animations hydrate on the client.
 */
import type { Metadata } from 'next';
import RiveLanding from '@/components/home/landing/RiveLanding';
import { layDuLieuTrangChu } from '@/components/home/landing/v2/layDuLieuTrangChu';

// ISR: bản công khai (không cookie) dựng lại tối đa mỗi 5 phút — số liệu + thẻ khoá của trang chủ v2 có sẵn trong HTML.
// Lúc `next build` backend không chạy ⇒ dữ liệu rỗng, trình duyệt tự gọi lại phần thiếu (xem `layDuLieuTrangChu.ts`).
export const revalidate = 300;

export const metadata: Metadata = {
  title: 'CuongThai — Interactive learning & career platform',
  description:
    'Practice interviews graded by AI, learn English, Japanese and Chinese with an AI tutor, build your CV, play games, and more — all in one place.',
  alternates: { canonical: 'https://cuongthai.com/' }, // UX-D: trang chủ tự canonical
  openGraph: {
    title: 'CuongThai — Interactive learning & career platform',
    description:
      'Interviews graded by AI, language learning, CV builder, games and more. Sign up and start today.',
    type: 'website',
    // UX-D: openGraph của trang đè cả khối của layout gốc ⇒ phải khai lại site_name/locale/url (ảnh vẫn là ảnh gốc).
    siteName: 'CuongThai',
    locale: 'vi_VN',
    url: 'https://cuongthai.com/',
  },
};

export default async function HomePage() {
  const duLieu = await layDuLieuTrangChu();
  return <RiveLanding duLieu={duLieu} />;
}
