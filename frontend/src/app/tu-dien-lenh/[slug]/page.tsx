import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import TrangLenh from '@/components/tu-dien-lenh/TrangLenh';
import { TEN_HDH } from '@/lib/tuDienLenh';
import { layLenh, SITE_URL } from '../_lay';

/**
 * ⌨️ /tu-dien-lenh/<slug> — trang một lệnh (SSR đủ nội dung + JSON-LD cho SEO). Backend trả 404 ⇒ notFound();
 * backend lỗi tạm ⇒ trang client tự gọi lại API.
 */
export const dynamic = 'force-dynamic';

interface Props { params: { slug: string } }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const d = await layLenh(params.slug);
  if (!d || d === 'khong-co') return { title: 'Từ điển lệnh | CuongThai' };
  const l = d.lenh;
  const url = `${SITE_URL}/tu-dien-lenh/${l.slug}`;
  const hdh = l.hdh.map((h) => TEN_HDH[h]).join(', ');
  return {
    title: `${l.ten} — ${l.tomTat.replace(/`/g, '').slice(0, 70)} | Từ điển lệnh`,
    description: `${l.tomTat.replace(/`/g, '')} Cú pháp, ${l.viDu.length} ví dụ, tuỳ chọn hay dùng, lỗi hay gặp (${hdh}).`.slice(0, 300),
    alternates: { canonical: url },
    openGraph: { title: `${l.ten} | Từ điển lệnh CuongThai`, description: l.tomTat.replace(/`/g, ''), url, type: 'article' },
  };
}

export default async function Page({ params }: Props) {
  const d = await layLenh(params.slug);
  if (d === 'khong-co') notFound();
  const l = d?.lenh;
  const jsonLd = l ? {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: `${l.ten} — ${l.tomTat.replace(/`/g, '')}`,
    description: l.moTa.replace(/`/g, ''),
    inLanguage: 'vi',
    url: `${SITE_URL}/tu-dien-lenh/${l.slug}`,
    proficiencyLevel: l.muc === 'co-ban' ? 'Beginner' : 'Expert',
    isPartOf: { '@type': 'WebPage', name: 'Từ điển lệnh', url: `${SITE_URL}/tu-dien-lenh` },
    publisher: { '@type': 'Organization', name: 'CuongThai', url: SITE_URL },
  } : null;
  return (
    <>
      {jsonLd ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} /> : null}
      <TrangLenh duLieu={d ?? null} />
    </>
  );
}
