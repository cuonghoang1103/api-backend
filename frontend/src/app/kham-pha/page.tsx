import type { Metadata } from 'next';
import { getServerApiBaseUrl } from '@/lib/server-api';
import { OG_SITE } from '@/lib/og/pickImage';
import type { DanhSachKP } from '@/lib/khamPha';
import KhamPhaTrangChu, { type TabThuVien } from '@/components/kham-pha/KhamPhaTrangChu';

/**
 * /kham-pha — "Khám phá cùng CuongMini": video khám phá 10–15 phút (máy tính, Internet, AI, vũ trụ, đại dương…).
 *
 * SSR danh sách để máy tìm kiếm thấy đủ tiêu đề + mô tả; lọc/tìm/thư viện chạy ở client (`KhamPhaTrangChu`).
 * `force-dynamic`: backend không chạy lúc `next build`. Máy chủ lỗi ⇒ `duLieuDau = null`, client tự tải lại.
 */
export const dynamic = 'force-dynamic';

const SITE_URL = 'https://cuongthai.com';
const MO_TA = 'Phim hoạt hình CuongMini và video khám phá do CuongThai tự làm: máy tính hoạt động thế nào, Internet đi qua đáy đại dương, chip làm từ cát, AI, toán học, vũ trụ, đại dương, lịch sử công nghệ — kể bằng hình, đúng kiến thức, kèm khoá học để học sâu hơn.';

export const metadata: Metadata = {
  title: 'Khám phá cùng CuongMini — video khám phá công nghệ & khoa học',
  description: MO_TA,
  alternates: { canonical: `${SITE_URL}/kham-pha` },
  openGraph: {
    title: 'Khám phá cùng CuongMini',
    description: MO_TA,
    url: `${SITE_URL}/kham-pha`,
    type: 'website',
    images: ['/opengraph-image'],
    ...OG_SITE,
  },
  twitter: { card: 'summary_large_image', title: 'Khám phá cùng CuongMini', description: MO_TA, images: ['/opengraph-image'] },
};

async function layDanhSach(): Promise<DanhSachKP | null> {
  try {
    const res = await fetch(`${getServerApiBaseUrl()}/api/v1/kham-pha`, {
      headers: { accept: 'application/json' },
      cache: 'no-store',
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) return null;
    const json = await res.json();
    return (json?.data as DanhSachKP) ?? null;
  } catch {
    return null;
  }
}

const mot = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? '';

export default async function KhamPhaPage({ searchParams }: { searchParams: { [k: string]: string | string[] | undefined } }) {
  const duLieu = await layDanhSach();
  const tab = mot(searchParams.tab);
  return (
    <KhamPhaTrangChu
      duLieuDau={duLieu}
      dmDau={mot(searchParams.dm).slice(0, 40)}
      qDau={mot(searchParams.q).slice(0, 120)}
      tabDau={(['lich-su', 'da-thich', 'xem-sau'].includes(tab) ? tab : '') as TabThuVien}
    />
  );
}
