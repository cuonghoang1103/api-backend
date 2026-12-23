import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import PhongThi from '@/components/phongThi/PhongThi';

export const metadata: Metadata = { title: 'Phòng thi', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

export default function PhongPage({ params }: { params: { attemptId: string } }) {
  if (!/^\d+$/.test(params.attemptId)) notFound();
  if (!cookies().get('backend_token')?.value) redirect(`/login?callbackUrl=${encodeURIComponent(`/exam/phong/${params.attemptId}`)}`);
  return <PhongThi key={params.attemptId} luot={Number(params.attemptId)} />;
}
