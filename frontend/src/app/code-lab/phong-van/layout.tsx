import type { Metadata } from 'next';
import './phong-van.css';

// Siêu dữ liệu tĩnh, không biết khách chọn tiếng nào ⇒ viết cả hai.
const DESC =
  'Practice interview algorithms the LeetCode way: problems by pattern (hash map, two pointers, sliding window, trees, graphs, dynamic programming…), a path through the patterns, a daily problem, streaks, and a grader that runs in your browser. Luyện thuật toán phỏng vấn theo dạng bài.';

export const metadata: Metadata = {
  title: 'Interview practice · Luyện phỏng vấn — Code Lab',
  description: DESC,
  alternates: { canonical: 'https://cuongthai.com/code-lab/phong-van' },
  openGraph: {
    url: 'https://cuongthai.com/code-lab/phong-van',
    title: 'Interview practice · Luyện phỏng vấn — Code Lab · CuongThai',
    description: DESC,
    type: 'website',
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
