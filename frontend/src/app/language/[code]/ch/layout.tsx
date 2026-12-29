import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { NenVoGiaoDien } from '@/components/language/vo/NenVoGiaoDien';

export const metadata: Metadata = {
  title: 'CH — Tiếng Trung từ con số 0, HSK 1',
  description: 'Học tiếng Trung phổ thông từ con số 0 theo chuẩn HSK: pinyin, thanh điệu, hội thoại, từ vựng, ngữ pháp, chữ Hán (xem nét, tập viết), nghe, nói — chấm phát âm và luyện nói với gia sư AI CuongMini.',
  alternates: { canonical: 'https://cuongthai.com/language/zh/ch' },
};

/**
 * Phông của giao diện "tủ trăm chữ" (tu/), giấy phép OFL ở tu/phong/, cắt đúng chữ đang dùng bằng scripts/phong-tu-chu.sh.
 * Không nạp trước: người dùng giao diện cũ không phải tải. Chữ chưa có trong tệp thì trình duyệt lấy phông của máy.
 */
const han = localFont({ src: './tu/phong/tong-han.woff2', weight: '400 900', variable: '--phong-han', display: 'swap', preload: false, adjustFontFallback: false });
const bien = localFont({ src: './tu/phong/ma-shan.woff2', weight: '400', variable: '--phong-bien', display: 'swap', preload: false, adjustFontFallback: false });

export default function ChLayout({ children }: { children: React.ReactNode }) {
  return <div className={`${han.variable} ${bien.variable}`}><NenVoGiaoDien khoa="trung">{children}</NenVoGiaoDien></div>;
}
