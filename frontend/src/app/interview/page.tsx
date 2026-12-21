import type { Metadata } from 'next';
import InterviewHomeClient from './InterviewHomeClient';

// Title/description come from ./layout.tsx; only the canonical is page-specific.
export const metadata: Metadata = { alternates: { canonical: 'https://cuongthai.com/interview' } };

export default function InterviewPage() {
  return <InterviewHomeClient />;
}
