/**
 * /language/linh-vat — trang TRÌNH DIỄN Gấu CT (linh vật mới của CT Language, 29/11/2026). Chưa gắn vào menu nào:
 * dùng để duyệt hình, biểu cảm, dáng, skin trước khi đưa gấu vào màn chào / kết quả / chuỗi ngày.
 */
import type { Metadata } from 'next';
import TrinhDien from './TrinhDien';

export const metadata: Metadata = {
  title: 'Gấu CT — linh vật CT Language',
  robots: { index: false, follow: false },
};

export default function TrangLinhVat() {
  return <TrinhDien />;
}
