import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Day timeline',
  description: 'Your day hour by hour: tasks, study blocks and plans. Lịch trong ngày theo từng giờ.',
};

export default function LichLayout({ children }: { children: React.ReactNode }) {
  return children;
}
