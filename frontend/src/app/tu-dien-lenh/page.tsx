import type { Metadata } from 'next';
import TrangTuDien from '@/components/tu-dien-lenh/TrangTuDien';
import { layChiMuc, SITE_URL } from './_lay';

/**
 * ⌨️ /tu-dien-lenh — Từ điển lệnh terminal (30/11/2026). SSR chỉ mục (crawler thấy đủ danh sách lệnh), tìm/lọc ở client.
 * `force-dynamic`: backend không chạy lúc `npm run build`.
 */
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Từ điển lệnh — Linux, macOS, Windows, git, docker, kubectl… có ví dụ | CuongThai',
  description: 'Tra hơn 700 lệnh terminal kỹ sư dùng mỗi ngày: Linux/bash, macOS, PowerShell, cmd, git, docker, kubectl, npm, ssh, systemd, mạng, database, cloud, bảo mật. Giải thích tiếng Việt, ví dụ bấm là chép, output mẫu, lỗi hay gặp.',
  alternates: { canonical: `${SITE_URL}/tu-dien-lenh` },
  openGraph: { title: 'Từ điển lệnh | CuongThai', description: 'Lệnh terminal hằng ngày giải thích bằng tiếng Việt, có ví dụ và lỗi hay gặp.', url: `${SITE_URL}/tu-dien-lenh`, type: 'website' },
};

export default async function Page() {
  const chiMuc = await layChiMuc();
  return <TrangTuDien chiMuc={chiMuc} />;
}
