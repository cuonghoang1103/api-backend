import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'JP · Tiếng Nhật từ con số 0, N5',
  description: 'Học tiếng Nhật từ con số 0 theo cấp N5 của JLPT: bảng chữ, hội thoại, từ vựng, ngữ pháp, chữ Hán, nghe, nói — chấm phát âm và luyện nói với gia sư AI CuongMini.',
  alternates: { canonical: 'https://cuongthai.com/language/ja/jp' },
};

export default function JpLayout({ children }: { children: React.ReactNode }) {
  return children;
}
