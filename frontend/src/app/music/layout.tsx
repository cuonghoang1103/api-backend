import type { Metadata } from 'next';
import './nhac.css';

// Metadata-only layout (SEO audit 2026-07-05). The page itself is a client
// component and cannot export metadata; this server layout gives the route
// its own <title> (root template appends " | CuongThai") + description
// without touching any rendering or logic.
export const metadata: Metadata = {
  title: 'Nhạc',
  alternates: { canonical: 'https://cuongthai.com/music' },
  description:
    'Nghe nhạc trên CuongThai — thư viện chung, playlist, bài đã thích, lời bài hát, remix, nghe cùng nhau; dán link YouTube để mở đúng bài.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
