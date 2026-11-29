import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Kho đề IELTS Speaking + Writing — bài mẫu band 7 & 8',
  description: 'Kho đề IELTS Academic: thẻ Speaking Part 2 kèm Part 1 & 3, đề Writing Task 1 và Task 2, mỗi đề có bài mẫu band 7 và band 8 và phân tích theo 4 tiêu chí.',
  alternates: { canonical: 'https://cuongthai.com/language/en/ielts/kho-de' },
};

export default function KhoDeLayout({ children }: { children: React.ReactNode }) {
  return children;
}
