import type { Metadata } from 'next';
import { layMon } from '../_mayChu';

// Per-track metadata: route-specific SEO + Open Graph tags (same data, same
// request as the server-rendered page — see ../_mayChu.ts). The critical field is `og:url`/`canonical`: Facebook
// Messenger uses og:url as the link's click destination, and without a
// per-page value it inherited the root layout's homepage URL — so every
// shared /code-lab/<track> link previewed and opened as "/". Pointing og:url
// at the actual track fixes Messenger/Facebook link sharing.
const SITE_URL = 'https://cuongthai.com';

export async function generateMetadata(
  { params }: { params: Promise<{ trackSlug: string }> },
): Promise<Metadata> {
  const { trackSlug } = await params;
  const url = `${SITE_URL}/code-lab/${trackSlug}`;

  // Generic fallback — used if the track lookup fails. og:url stays correct
  // regardless, which is the part that fixes the shared-link bug.
  let title = 'Code Lab — CuongThai';
  let description =
    'Learn to code through graded problem tracks, worked examples and solutions on CuongThai Code Lab.';

  const { mon, trangThai } = await layMon(trackSlug);
  // Môn không có: khách nhận 404 thật từ middleware; dòng này lo lượt còn lại (đã đăng nhập, điều hướng trong app).
  // Lỗi tạm ('khong-ro') thì KHÔNG noindex — một nhịp backend khởi động lại không được gỡ trang thật khỏi Google.
  if (trangThai === 'khong-co') return { title: 'Track not found — Code Lab', robots: { index: false, follow: false } };
  if (mon) {
    title = `${mon.name} — Code Lab`;
    // Strip the internal verified marker (⟦ctv⟧) from public SEO copy.
    if (mon.description) description = String(mon.description).replace(/^\s*⟦ctv⟧\s*/, '').trim() || description;
  }

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { url, title, description, type: 'website' },
    twitter: { card: 'summary_large_image', title, description },
  };
}

export default function TrackLayout({ children }: { children: React.ReactNode }) {
  return children;
}
