import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Thi thử JLPT, HSK, HSKK — CT Language',
  description: 'Đề thi thử JLPT N5, N4, N3, HSK 1 đến 5 và HSKK sơ cấp do CuongThai tự soạn, có bấm giờ, bài nghe, chấm điểm và lời giải; bài xếp lớp miễn phí cho người mới.',
};

export default function DeThiLayout({ children }: { children: React.ReactNode }) {
  return children;
}
