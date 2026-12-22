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

const ngonCua = (): 'vi' | 'en' => (cookies().get('locale')?.value === 'vi' ? 'vi' : 'en'); // cùng mặc định với LocaleContext

async function lay(slug: string, bai: string, ngon: 'vi' | 'en'): Promise<{ d: GiaoTrinhBai | null; ma: number }> {
  try {
    const r = await fetch(`${getServerApiBaseUrl()}/api/v1/courses/${encodeURIComponent(slug)}/bai/${encodeURIComponent(bai)}/giao-trinh?lang=${ngon}`, { headers: { accept: 'application/json' }, next: { revalidate: 300 } });
    return { d: r.ok ? ((await r.json())?.data ?? null) : null, ma: r.status };
  } catch { return { d: null, ma: 0 }; }
}
const chuThuan = (h: string | undefined) => (h ?? '').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').slice(0, 200);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const ngon = ngonCua();
  const { d } = await lay(params.slug, params.bai, ngon);
  if (!d) return { title: ngon === 'en' ? 'Lesson | CuongThai' : 'Bài học | CuongThai', robots: { index: false, follow: false } };
  return { title: `${d.so ? `${d.so} ` : ''}${d.ten} · ${d.khoa.ten} | CuongThai`, description: chuThuan(d.moDau) || undefined, robots: { index: false, follow: true } };
}

export default async function Trang({ params }: Props) {
  const ngon = ngonCua();
  const { d, ma } = await lay(params.slug, params.bai, ngon);
  if (ma === 404 && !coCookiePhien(cookies().toString())) notFound();
  return <TrangGiaoTrinhClient slug={params.slug} bai={params.bai} banDau={d} ngonBanDau={ngon} />;
}
