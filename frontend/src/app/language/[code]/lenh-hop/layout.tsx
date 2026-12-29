import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Ra lệnh cho trợ lý máy tính và họp bằng tiếng Anh',
  description: '8 ngày cho người đi làm đã nói được câu ngắn: ra lệnh rõ bằng giọng nói, sửa đúng chỗ, dừng và hỏi tiến độ, gỡ hiểu sai; rồi họp ngắn: báo việc, hỏi lại khi chưa hiểu, từ chối lịch sự, chốt việc và hạn.',
  alternates: { canonical: 'https://cuongthai.com/language/en/lenh-hop' },
};

export default function LenhHopLayout({ children }: { children: React.ReactNode }) {
  return children;
}
