import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import XemThuHieuUngPro from './XemThuHieuUngPro';

/**
 * Trang xem thử ba phương án khung + tên (23/12/2026), để chủ web chọn và để đo độ mượt.
 *   ?nen=sang|toi · ?ds=50&kieu=aurora (danh sách bình luận để đo)
 * Production: 404, trừ khi máy chủ chạy với env XEM_THU_UI=1.
 */
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Xem thử hiệu ứng Pro', robots: { index: false, follow: false } };

export default function Page() {
  if (process.env.NODE_ENV === 'production' && process.env.XEM_THU_UI !== '1') notFound();
  return <Suspense fallback={null}><XemThuHieuUngPro /></Suspense>;
}
