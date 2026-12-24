import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { getServerApiBaseUrl } from '@/lib/server-api';
import ProjectPageClient from './ProjectPageClient';
import { OG_SITE, ogImageOr } from '@/lib/og/pickImage'; // UX-D

// SEO / social-share metadata rendered SERVER-side; the interactive project
// page stays client-side and fetches its own data as before. `force-dynamic`
// keeps generateMetadata out of the build (backend isn't up during build).
export const dynamic = 'force-dynamic';

const CACHE_TTL_SECONDS = 300;

interface PageProps {
  params: { slug: string };
}

const KHONG_CO = Symbol('khong co');
// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function getProject(slug: string): Promise<any | typeof KHONG_CO | null> {
  try {
    const res = await fetch(
      `${getServerApiBaseUrl()}/api/v1/projects/${encodeURIComponent(slug)}`,
      {
        headers: { cookie: headers().get('cookie') ?? '', accept: 'application/json' },
        next: { revalidate: CACHE_TTL_SECONDS },
      },
    );
    // Đúng 404 mới là không có dự án; lỗi khác thì để trang tự tải lại ở trình duyệt.
    if (!res.ok) return res.status === 404 ? KHONG_CO : null;
    const json = await res.json();
    return json?.data ?? null;
  } catch {
    return null;
  }
}

const toText = (s?: string, n = 200) =>
  (s ?? '')
    .replace(/<[^>]*>/g, '')
    .replace(/[#*`>_~]+/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, n);

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const project = await getProject(params.slug);
  if (!project || project === KHONG_CO) return { title: 'Dự án | CuongThai' };

  const rawTitle: string = project.title || project.name || 'Dự án';
  const title = `${rawTitle} | Dự án | CuongThai`;
  const description =
    toText(project.shortDescription || project.summary || project.description) ||
    'Dự án trên CuongThai.';
  const image: string | undefined =
    project.thumbnailUrl || project.thumbnail || project.coverImage || project.image || undefined;
  const url = `https://cuongthai.com/projects/${params.slug}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: rawTitle,
      description,
      url,
      type: 'article',
      images: ogImageOr(image, url), // UX-D: không có ảnh PNG/JPEG ⇒ ảnh động opengraph-image.tsx
      ...OG_SITE,
    },
    twitter: {
      card: 'summary_large_image', // UX-D: luôn ảnh lớn — opengraph-image.tsx cùng thư mục có tiêu đề thật
      title: rawTitle,
      description,
      images: ogImageOr(image, url),
    },
  };
}

export default async function ProjectDetailPage({ params }: PageProps) {
  const project = await getProject(params.slug);
  if (project === KHONG_CO) notFound(); // middleware đã trả 404 thật; đây là lớp thứ hai khi middleware chưa hỏi kịp

  const jsonLd = project
    ? {
        '@context': 'https://schema.org',
        '@type': 'CreativeWork',
        name: project.title || project.name,
        description: toText(project.shortDescription || project.summary || project.description),
        image:
          project.thumbnailUrl || project.thumbnail || project.coverImage || project.image || undefined,
        url: `https://cuongthai.com/projects/${params.slug}`,
        dateCreated: project.createdAt || undefined,
        dateModified: project.updatedAt || undefined,
      }
    : null;

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
        />
      )}
      <ProjectPageClient />
    </>
  );
}
