import type { Metadata } from 'next';
import { Suspense } from 'react';
import { permanentRedirect } from 'next/navigation';
import TrangMonThi from '@/components/phongThi/TrangMonThi';
import { duongCu } from '@/lib/phongThi/duongCu';

export const metadata: Metadata = {
  title: 'Phòng thi',
  description: 'Đề cuối kỳ, thực hành và kiểm tra theo môn FPTU: thi có đồng hồ, luyện từng câu, xem tiến bộ theo chương.',
  alternates: { canonical: 'https://cuongthai.com/exam' },
};

export const dynamic = 'force-dynamic';

export default function ExamPortalPage({ searchParams }: { searchParams: Record<string, string | string[] | undefined> }) {
  // Liên kết cũ /exam?course=JPD113&kind=READING ⇒ trang môn.
  const moi = duongCu(searchParams);
  if (moi) permanentRedirect(moi);
  return <Suspense fallback={null}><TrangMonThi /></Suspense>;
}
