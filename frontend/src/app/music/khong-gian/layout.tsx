import type { Metadata } from 'next';

// Sau cổng quyền trang nhạc ⇒ không cho máy tìm kiếm đánh chỉ mục.
export const metadata: Metadata = {
  title: 'Không gian',
  description: 'Cảnh động, tiếng nền và đồng hồ để học và thư giãn.',
  alternates: { canonical: 'https://cuongthai.com/music/khong-gian' },
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: React.ReactNode }) { return children; }
