import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Quay vlog và dạy khoá bằng tiếng Anh',
  description: '12 ngày cho người đã nói được câu ngắn: mở và kết video, giới thiệu kênh, kể một ngày, giảng một khái niệm, làm mẫu trên màn hình, đọc lỗi, trả lời người học, giao bài. Ngày nào cũng có một đoạn quay được.',
  alternates: { canonical: 'https://cuongthai.com/language/en/vlog' },
};

export default function VlogLayout({ children }: { children: React.ReactNode }) {
  return children;
}
