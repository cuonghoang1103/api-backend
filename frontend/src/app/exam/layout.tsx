import localFont from 'next/font/local';

/**
 * Phông của phòng thi (chủ web chọn 23/12/2026): Newsreader có chân cho tiêu đề và CHỮ ĐỀ, Commissioner không chân cho giao diện. Cả hai giấy phép OFL.
 * Tệp đã cắt còn chữ Latinh, dấu tiếng Việt và vài ký hiệu, tổng 111 KB; nguồn là bản biến thiên của Google Fonts, ghim trục opsz, FLAR, VOLM, slnt.
 * Biến phông chỉ có trong /exam. App máy tính không qua layout này: xem desktop/src/renderer/features/exam/phong-chu.css.
 * Thi cuối khoá dùng chung khung thi thì lùi về Be Vietnam Pro qua giá trị dự phòng của biến.
 */
const doc = localFont({ src: './phong-chu/newsreader.woff2', weight: '380 560', variable: '--phong-doc', display: 'swap', adjustFontFallback: 'Times New Roman' });
const tieuDe = localFont({ src: './phong-chu/newsreader-tieu-de.woff2', weight: '400', variable: '--phong-tieu-de', display: 'swap', adjustFontFallback: 'Times New Roman' });
const giaoDien = localFont({ src: './phong-chu/commissioner.woff2', weight: '340 600', variable: '--phong-giao-dien', display: 'swap', adjustFontFallback: 'Arial' });

export default function PhongThiLayout({ children }: { children: React.ReactNode }) {
  return <div className={`${doc.variable} ${tieuDe.variable} ${giaoDien.variable}`} style={{ display: 'contents' }}>{children}</div>;
}
