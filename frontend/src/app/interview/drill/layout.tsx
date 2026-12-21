import type { Metadata } from 'next';

export const metadata: Metadata = { alternates: { canonical: 'https://cuongthai.com/interview/drill' } };

export default function InterviewDrillLayout({ children }: { children: React.ReactNode }) {
  return children;
}
