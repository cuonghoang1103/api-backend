import type { Metadata } from 'next';
import './phong-van.css';

const DESC =
  'Luyện thuật toán phỏng vấn kiểu LeetCode: danh sách đề theo dạng (hash map, hai con trỏ, cửa sổ trượt, cây, đồ thị, quy hoạch động…), lộ trình theo dạng, bài mỗi ngày, chuỗi ngày và máy chấm chạy trong trình duyệt.';

export const metadata: Metadata = {
  title: 'Luyện phỏng vấn — Code Lab',
  description: DESC,
  alternates: { canonical: 'https://cuongthai.com/code-lab/phong-van' },
  openGraph: {
    url: 'https://cuongthai.com/code-lab/phong-van',
    title: 'Luyện phỏng vấn — Code Lab · CuongThai',
    description: DESC,
    type: 'website',
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
