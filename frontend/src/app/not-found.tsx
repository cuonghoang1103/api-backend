import type { Metadata } from 'next';
import KhongTimThay from '@/components/common/KhongTimThay';

/** Trang 404 của cả web (22/12/2026) — Next tự đặt mã 404 + noindex khi đường dẫn không khớp trang nào. */
export const metadata: Metadata = {
  // null = bỏ thẻ `index, follow` thừa kế từ layout gốc. Next tự gắn đúng một thẻ `noindex` cho mọi trang 404 (WEB-59).
  robots: null,
  title: { absolute: 'Page not found · Không tìm thấy trang | CuongThai' },
  description: 'This page does not exist or has moved.',
};

export default function NotFound() {
  return <KhongTimThay />;
}
