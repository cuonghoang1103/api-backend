import type { Metadata } from 'next';
import { Suspense } from 'react';
import { cookies } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import TrangMotDe from '@/components/phongThi/TrangMotDe';
import TrangMotMon from '@/components/phongThi/TrangMotMon';

export const dynamic = 'force-dynamic';

/** Một đường dẫn cho hai trang: /exam/1577 là một đề (liên kết cũ), /exam/FER202 hay /exam/docker là trang môn. */
const laSo = (x: string) => /^\d+$/.test(x);

export function generateMetadata({ params }: { params: { examId: string } }): Metadata {
  if (laSo(params.examId)) return { title: 'Đề thi', robots: { index: false, follow: false } };
  const ma = decodeURIComponent(params.examId);
  return { title: `${ma}, phòng thi`, description: `Đề cuối kỳ, thực hành và kiểm tra môn ${ma}: thi có đồng hồ, luyện theo chương, xem tiến bộ.`, alternates: { canonical: `https://cuongthai.com/exam/${encodeURIComponent(ma)}` } };
}

export default function ExamRoomPage({ params }: { params: { examId: string } }) {
  if (!laSo(params.examId)) {
    const ma = decodeURIComponent(params.examId);
    if (!/^[A-Za-z][A-Za-z0-9-]{1,79}$/.test(ma)) notFound();
    return <Suspense fallback={null}><TrangMotMon key={ma} ma={ma} /></Suspense>;
  }
  if (!cookies().get('backend_token')?.value) redirect(`/login?callbackUrl=${encodeURIComponent(`/exam/${params.examId}`)}`);
  return <TrangMotDe id={Number(params.examId)} />;
}
