import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import { getServerApiBaseUrl } from '@/lib/server-api';
import { coCookiePhien } from '@/lib/khoaTonTai';
import type { GiaoTrinhBai } from '@/components/courses/giao-trinh/kieu';
import TrangGiaoTrinhClient from './TrangGiaoTrinhClient';

// Trang riêng của một bài kiểu giáo trình (mục 4b). Máy chủ vẽ bản CÔNG KHAI (không cookie) nên có chữ ngay; client tải lại
// bằng phiên của người xem để mở phần mô phỏng, lệnh.
export const dynamic = 'force-dynamic';

interface Props { params: { slug: string; bai: string } }

async function lay(slug: string, bai: string): Promise<{ d: GiaoTrinhBai | null; ma: number }> {
  try {
    const r = await fetch(`${getServerApiBaseUrl()}/api/v1/courses/${encodeURIComponent(slug)}/bai/${encodeURIComponent(bai)}/giao-trinh`, { headers: { accept: 'application/json' }, next: { revalidate: 300 } });
    return { d: r.ok ? ((await r.json())?.data ?? null) : null, ma: r.status };
  } catch { return { d: null, ma: 0 }; }
}
const chuThuan = (h: string | undefined) => (h ?? '').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').slice(0, 200);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { d } = await lay(params.slug, params.bai);
  if (!d) return { title: 'Bài học | CuongThai', robots: { index: false, follow: false } };
  return { title: `${d.so ? `${d.so} ` : ''}${d.ten} · ${d.khoa.ten} | CuongThai`, description: chuThuan(d.moDau) || undefined, robots: { index: false, follow: true } };
}

export default async function Trang({ params }: Props) {
  const { d, ma } = await lay(params.slug, params.bai);
  if (ma === 404 && !coCookiePhien(cookies().toString())) notFound();
  return <TrangGiaoTrinhClient slug={params.slug} bai={params.bai} banDau={d} />;
}
