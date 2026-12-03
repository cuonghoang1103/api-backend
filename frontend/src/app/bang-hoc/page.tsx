import type { Metadata } from 'next';
import BangHoc from '@/components/bang-hoc/BangHoc';

// Khu riêng của từng người — không cho máy tìm kiếm đánh chỉ mục.
export const metadata: Metadata = {
  title: 'Bảng học',
  description: 'Hôm nay học gì, lộ trình kỹ sư phần mềm + AI theo nhánh, Academy chuyên ngành hẹp và tiếng Anh.',
  robots: { index: false, follow: false },
};

export default function Page() {
  return <BangHoc />;
}
