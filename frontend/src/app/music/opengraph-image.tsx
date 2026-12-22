import { siteImage } from '@/lib/og/siteCards';

// UX-D: ảnh xem trước riêng (Âm nhạc) — tiêu đề thật của trang thay vì ảnh chung của cả site.
export const runtime = 'nodejs';
export const alt = 'Âm nhạc · CuongThai';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function Image() {
  return siteImage({ kind: 'Âm nhạc', title: 'Trang nhạc', subtitle: 'Dành cho thành viên CuongThai.', meta: [], accent: ['#ec4899', '#06b6d4'] });
}
