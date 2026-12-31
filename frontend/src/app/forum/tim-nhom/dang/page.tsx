import type { Metadata } from 'next';
import { Suspense } from 'react';
import SoanBai from '@/components/dien-dan/SoanBai';

export const metadata: Metadata = { title: 'Đăng bài tìm nhóm', robots: { index: false } };
export default function Page() { return <Suspense><SoanBai /></Suspense>; }
