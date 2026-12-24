import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { ChaoKhoa } from './linh-vat-sanh/ChaoKhoa';
import TieuDeTab from './TieuDeTab';

/**
 * Archivo của phòng đĩa than: biển hiệu, tiêu đề của con phố và áo tiếng Anh ở mọi trang luyện (components/language/ao). Không nạp
 * trước: trang nào không dùng tới thì trình duyệt không tải.
 */
const archivo = localFont({ src: './[code]/ielts/dia/phong/archivo.woff2', weight: '100 900', variable: '--phong-dia', display: 'swap', preload: false, adjustFontFallback: false, declarations: [{ prop: 'font-stretch', value: '62% 125%' }] });

export const metadata: Metadata = {
  title: 'My Language',
  alternates: { canonical: 'https://cuongthai.com/language' },
  description:
    'Nền tảng học ngôn ngữ cá nhân — từ vựng, ngữ pháp, nghe, giao tiếp, đọc và Q&A với flashcard SRS, quiz và theo dõi tiến độ.',
  openGraph: {
    title: 'My Language — Học ngôn ngữ',
    description: 'Từ vựng, ngữ pháp, nghe, giao tiếp, đọc, Q&A + flashcard SRS và quiz.',
  },
};

export default function LanguageLayout({ children }: { children: React.ReactNode }) {
  return <div className={archivo.variable}><TieuDeTab />{children}<ChaoKhoa /></div>;
}
