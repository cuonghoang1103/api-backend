import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import { OG_SITE, ogImageOr } from '@/lib/og/pickImage';
import { getServerApiBaseUrl } from '@/lib/server-api';
import { coCookiePhien } from '@/lib/khoaTonTai';
import { catCau, duongGiaoTrinh, duocLapChiMuc } from '@/lib/seo/giaoTrinhSeo';
import type { GiaoTrinhBai } from '@/components/courses/giao-trinh/kieu';
import TrangGiaoTrinhClient from './TrangGiaoTrinhClient';

// Trang riêng của một bài kiểu giáo trình (mục 4b). Máy chủ vẽ bản CÔNG KHAI (không cookie) nên có chữ ngay; client tải lại
// bằng phiên của người xem để mở phần mô phỏng, lệnh. Bài nào cho Google: lib/seo/giaoTrinhSeo.ts.
export const dynamic = 'force-dynamic';

interface Props { params: { slug: string; bai: string } }
const SITE = 'https://cuongthai.com';

const ngonCua = (): 'vi' | 'en' => (cookies().get('locale')?.value === 'vi' ? 'vi' : 'en'); // cùng mặc định với LocaleContext

async function lay(slug: string, bai: string, ngon: 'vi' | 'en'): Promise<{ d: GiaoTrinhBai | null; ma: number }> {
  try {
    const r = await fetch(`${getServerApiBaseUrl()}/api/v1/courses/${encodeURIComponent(slug)}/bai/${encodeURIComponent(bai)}/giao-trinh?lang=${ngon}`, { headers: { accept: 'application/json' }, next: { revalidate: 300 } });
    return { d: r.ok ? ((await r.json())?.data ?? null) : null, ma: r.status };
  } catch { return { d: null, ma: 0 }; }
}

/** Mỗi bài MỘT địa chỉ chính: theo slug, dù mở bằng số. */
const diaChi = (d: GiaoTrinhBai) => `${SITE}${duongGiaoTrinh(d.khoa.slug, d.slug ?? String(d.id))}`;
/** Tên đủ khi còn gọn; dài thì chỉ vế trước dấu hai chấm (như h1 của trang), trừ khi vế đó quá chung ("Lab", "Build it") mà trùng tiêu đề bài khác. */
const tenBai = (d: GiaoTrinhBai) => { const du = d.tenPhu ? `${d.ten}: ${d.tenPhu}` : d.ten; return du.length <= 65 ? du : d.ten.length >= 20 ? d.ten : catCau(du, 70); };
const moTa = (d: GiaoTrinhBai) => catCau(d.moDau) || catCau(d.namDuoc?.join(' ')) || catCau(d.moTa) || `${tenBai(d)} · ${d.khoa.ten}`;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const ngon = ngonCua();
  const { d, ma } = await lay(params.slug, params.bai, ngon);
  // Layout /courses đặt canonical = /courses cho cả cây ⇒ trang này PHẢI tự khai, kể cả lúc lỗi.
  const tam = { title: ngon === 'en' ? 'Lesson' : 'Bài học', alternates: { canonical: `${SITE}${duongGiaoTrinh(params.slug, decodeURIComponent(params.bai))}` } };
  // Chỉ 404 đúng nghĩa mới noindex; backend lỗi tạm mà noindex thì Google gỡ bài thật.
  if (!d) return ma === 404 ? { ...tam, robots: { index: false, follow: false } } : tam;
  const title = `${tenBai(d)} · ${d.khoa.ten} | CuongThai`;
  const description = moTa(d);
  const url = diaChi(d);
  const images = ogImageOr(d.hinh?.url, `${SITE}/courses/${d.khoa.slug}`);
  return {
    title: { absolute: title }, description,
    alternates: { canonical: url },
    robots: {
      index: !!d.seo && duocLapChiMuc({ khoa: d.khoa.slug, slug: d.slug, dangSoan: d.dangSoan || !d.coNoiDung, ...d.seo }),
      follow: true,
    },
    openGraph: { title, description, url, type: 'article', ...OG_SITE, images },
    twitter: { card: 'summary_large_image', title, description, images },
  };
}

/** schema.org — chỉ những gì đang hiện trên trang. */
const duLieu = (d: GiaoTrinhBai) => ({
  '@context': 'https://schema.org', '@type': 'LearningResource',
  name: d.ten, description: moTa(d), url: diaChi(d), inLanguage: d.ngonNgu, learningResourceType: 'Lesson',
  ...(d.namDuoc?.length ? { teaches: d.namDuoc.map((x) => catCau(x, 300)) } : {}),
  isPartOf: { '@type': 'Course', name: d.khoa.ten, url: `${SITE}/courses/${d.khoa.slug}`, provider: { '@type': 'Organization', name: 'CuongThai', sameAs: SITE } },
  provider: { '@type': 'Organization', name: 'CuongThai', url: SITE },
});

export default async function Trang({ params }: Props) {
  const ngon = ngonCua();
  const { d, ma } = await lay(params.slug, params.bai, ngon);
  if (ma === 404 && !coCookiePhien(cookies().toString())) notFound();
  return (
    <>
      {d?.coNoiDung && !d.dangSoan && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(duLieu(d)).replace(/</g, '\\u003c') }} />}
      <TrangGiaoTrinhClient slug={params.slug} bai={params.bai} banDau={d} ngonBanDau={ngon} />
    </>
  );
}
