import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Tự kiểm tra nói tiếng Anh A2, B1, B2',
  description: 'Ba bài tự kiểm tra nói tiếng Anh: khởi động, tả hoặc kể, tình huống, nêu ý kiến. Có bài mẫu, cụm nên dùng, lỗi hay gặp và bảng tự chấm.',
  alternates: { canonical: 'https://cuongthai.com/language/en/kiem-tra-noi' },
  // Chưa mở lối vào (29/12/2026): mở rồi thì bỏ dòng này.
  robots: { index: false },
};

export default function KiemTraNoiLayout({ children }: { children: React.ReactNode }) {
  return children;
}
