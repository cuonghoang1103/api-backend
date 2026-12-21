import type { Metadata } from 'next';
import KhongTimThay from '@/components/common/KhongTimThay';

/** Trang 404 của cả web (22/12/2026) — Next tự đặt mã 404 + noindex khi đường dẫn không khớp trang nào. */
export const metadata: Metadata = {
  title: { absolute: 'Page not found · Không tìm thấy trang | CuongThai' },
  description: 'This page does not exist or has moved.',
};

export default function NotFound() {
  return <KhongTimThay />;
}
