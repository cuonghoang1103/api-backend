import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import XemThuTheHoSo from './XemThuTheHoSo';

/**
 * Trang xem thử thẻ hồ sơ + nhãn vai trò (nhánh tam/the-ho-so-fuexam, 20/12/2026) — chỉ để chụp ảnh nghiệm thu.
 * Production: 404, trừ khi máy chủ chạy với env XEM_THU_UI=1 (đọc lúc chạy, không nướng vào bản build).
 */
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Xem thử thẻ hồ sơ', robots: { index: false, follow: false } };

export default function Page() {
  if (process.env.NODE_ENV === 'production' && process.env.XEM_THU_UI !== '1') notFound();
  return (
    <Suspense fallback={null}>
      <XemThuTheHoSo />
    </Suspense>
  );
}
