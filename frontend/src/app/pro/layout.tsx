import type { Metadata } from 'next';

/** Trang /pro là client component nên tiêu đề tab đặt ở đây (trước 22/12/2026 nó mang tiêu đề trang chủ). */
export const metadata: Metadata = {
  title: 'Pro',
  description: 'What CuongThai Pro includes on the web, desktop and mobile apps, and how to activate it.',
  alternates: { canonical: 'https://cuongthai.com/pro' },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
