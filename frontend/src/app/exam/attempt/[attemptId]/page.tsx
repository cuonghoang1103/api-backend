import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import ExamReviewClient from './ExamReviewClient';

export const metadata: Metadata = { title: 'Kết quả thi — Exam result', robots: { index: false, follow: false } };

export const dynamic = 'force-dynamic';

export default function ExamAttemptPage({ params }: { params: { attemptId: string } }) {
  const token = cookies().get('backend_token')?.value;
  if (!token) {
    redirect(`/login?callbackUrl=${encodeURIComponent(`/exam/attempt/${params.attemptId}`)}`);
  }
  return <ExamReviewClient attemptId={Number(params.attemptId)} />;
}
