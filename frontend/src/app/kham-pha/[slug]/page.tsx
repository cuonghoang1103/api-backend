import type { Metadata } from 'next';
import { cache } from 'react';
import { getServerApiBaseUrl } from '@/lib/server-api';
import { OG_SITE } from '@/lib/og/pickImage';
import type { ChiTietKP } from '@/lib/khamPha';
import { biaVe } from '@/lib/khamPhaBia';
import KhamPhaXem from '@/components/kham-pha/KhamPhaXem';

/**
 * /kham-pha/<slug> — trang xem một video "Khám phá cùng CuongMini" (SSR tiêu đề, mô tả, chương, JSON-LD).
 *
 * Không có video ⇒ KHÔNG `notFound()` (Next 14 + force-dynamic + root `loading.tsx` đã stream ⇒ vẫn ra 200, xem
 * `tech-trends/[slug]/page.tsx`) — trang tự hiện "Không tìm thấy" và metadata gắn noindex.
 * `cache()` gộp hai lần gọi (metadata + trang) thành một lời gọi backend mỗi request.
 */
export const dynamic = 'force-dynamic';

const SITE_URL = 'https://cuongthai.com';

const layChiTiet = cache(async (slug: string): Promise<ChiTietKP | null | 'loi'> => {
  if (!/^[a-z0-9-]{1,120}$/.test(slug)) return null;
  try {
    const res = await fetch(`${getServerApiBaseUrl()}/api/v1/kham-pha/${encodeURIComponent(slug)}`, {
      headers: { accept: 'application/json' },
      cache: 'no-store',
      signal: AbortSignal.timeout(3000),
    });
    // Chỉ 404 đúng nghĩa mới là "không có". Máy chủ dữ liệu lỗi tạm mà báo 404 / noindex thì Google gỡ trang thật (WEB-59).
    if (!res.ok) return res.status === 404 ? null : 'loi';
    const json = await res.json();
    return (json?.data as ChiTietKP) ?? null;
  } catch {
    return 'loi';
  }
});

/** Ảnh bìa (bản chép của `anhBiaCua` ở lib/khamPha — không import tệp đó từ trang máy chủ vì nó kéo theo axios client). */
const anhBiaCua = (v: { slug: string; anhBia?: string; youtubeId?: string }) =>
  v.anhBia ?? (biaVe(v.slug) ? `${SITE_URL}/images/kham-pha/${v.slug}-chia-se.jpg` : v.youtubeId ? `https://i.ytimg.com/vi/${v.youtubeId}/hqdefault.jpg` : undefined);

/** "PT13M30S" cho JSON-LD. */
const isoThoiLuong = (g: number) => `PT${Math.floor(g / 60)}M${g % 60}S`;

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const ct = await layChiTiet(params.slug);
  if (ct === 'loi') return { title: 'Khám phá' };
  if (!ct) return { title: 'Không tìm thấy video | Khám phá', robots: { index: false, follow: false } };
  const v = ct.video;
  const url = `${SITE_URL}/kham-pha/${v.slug}`;
  const bia = anhBiaCua(v);
  const anh = bia && /\.(png|jpe?g)(\?|$)/i.test(bia) ? [bia] : ['/opengraph-image'];
  return {
    title: `${v.tieuDe} | Khám phá`,
    description: v.moTa.slice(0, 200),
    keywords: v.the,
    alternates: { canonical: url },
    openGraph: { title: v.tieuDe, description: v.moTa.slice(0, 200), url, type: v.trangThai === 'co-video' ? 'video.other' : 'website', images: anh, ...OG_SITE },
    twitter: { card: 'summary_large_image', title: v.tieuDe, description: v.moTa.slice(0, 200), images: anh },
  };
}

export default async function KhamPhaXemPage({ params }: { params: { slug: string } }) {
  const kq = await layChiTiet(params.slug);
  const ct = kq === 'loi' ? null : kq; // trang client tự gọi lại
  const v = ct?.video;
  /* JSON-LD VideoObject CHỈ khi video đã có thật — khai một video chưa tồn tại cho máy tìm kiếm là sai sự thật. */
  const jsonLd = v && v.trangThai === 'co-video' && (v.videoUrl || v.youtubeId) ? {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: v.tieuDe,
    description: v.moTa,
    ...(v.videoUrl ? { contentUrl: v.videoUrl } : { embedUrl: `https://www.youtube.com/embed/${v.youtubeId}` }),
    ...(anhBiaCua(v) ? { thumbnailUrl: [anhBiaCua(v)] } : {}),
    ...(v.ngayRa ? { uploadDate: v.ngayRa } : {}),
    duration: isoThoiLuong(v.thoiLuong),
    inLanguage: 'vi',
    publisher: { '@type': 'Organization', name: 'CuongThai', url: SITE_URL },
    hasPart: v.chuong.map((c, i) => ({
      '@type': 'Clip', name: c.ten, startOffset: c.t, endOffset: v.chuong[i + 1]?.t ?? v.thoiLuong, url: `${SITE_URL}/kham-pha/${v.slug}?t=${c.t}`,
    })),
  } : null;
  return (
    <>
      {jsonLd && (
        // eslint-disable-next-line react/no-danger -- JSON.stringify của dữ liệu tĩnh trong repo; `<` đã thoát.
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      )}
      <KhamPhaXem duLieuDau={ct} slug={params.slug} />
    </>
  );
}
