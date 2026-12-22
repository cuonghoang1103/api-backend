import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { NenVoGiaoDien } from '@/components/language/vo/NenVoGiaoDien';

export const metadata: Metadata = {
  title: 'IELTS nền tảng — Tiếng Anh',
  description: 'Học IELTS từ con số 0 trong 15 ngày: ngữ pháp, từ vựng, nghe, đọc, viết, nói, có gia sư AI giải thích từng trang.',
  alternates: { canonical: 'https://cuongthai.com/language/en/ielts' },
};

/**
 * Phông của giao diện "bàn đĩa than" (dia/): Archivo (biến thiên độ đậm + bề ngang) và Patrick Hand, giấy phép OFL ở dia/phong/.
 * Bản cắt Latin + tiếng Việt, sinh bởi scripts/phong-dia-than.sh. Không nạp trước: người dùng giao diện cũ không phải tải.
 */
const archivo = localFont({ src: './dia/phong/archivo.woff2', weight: '100 900', variable: '--phong-dia', display: 'swap', preload: false, adjustFontFallback: false, declarations: [{ prop: 'font-stretch', value: '62% 125%' }] });
const tay = localFont({ src: './dia/phong/patrick-hand.woff2', weight: '400', variable: '--phong-tay', display: 'swap', preload: false, adjustFontFallback: false });

export default function IeltsLayout({ children }: { children: React.ReactNode }) {
  return <div className={`${archivo.variable} ${tay.variable}`}><NenVoGiaoDien khoa="anh">{children}</NenVoGiaoDien></div>;
}
