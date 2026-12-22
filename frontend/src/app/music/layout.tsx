import type { Metadata } from 'next';
import CongTrangNhac from '@/components/music/CongTrangNhac';
import './nhac.css';

// Metadata-only layout (SEO audit 2026-07-05). The page itself is a client
// component and cannot export metadata; this server layout gives the route
// its own <title> (root template appends " | CuongThai") + description
// without touching any rendering or logic.
export const metadata: Metadata = {
  title: 'Nhạc',
  alternates: { canonical: 'https://cuongthai.com/music' },
  description: 'Trang nhạc của CuongThai, dành cho thành viên.',
  // Trang sau cổng quyền ⇒ không cho máy tìm kiếm lập chỉ mục (đã bỏ khỏi sitemap).
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <CongTrangNhac>{children}</CongTrangNhac>;
}
