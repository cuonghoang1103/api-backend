import type { Metadata } from 'next';
import { cache } from 'react';
import { notFound } from 'next/navigation';
import { getServerApiBaseUrl } from '@/lib/server-api';
import type { Snippet } from '@/types/exp-hub';
import { ChiTietSnippet } from './ChiTietSnippet';

/**
 * EXP_Hub — snippet/project detail page (SSR).
 *
 * The main /exp-hub view is a client app that ships an empty shell to
 * crawlers. This route server-renders one entry (by slug) into the initial
 * HTML so each snippet/project has a shareable permalink with real content,
 * a canonical URL, an OpenGraph card, JSON-LD, and server-highlighted code.
 */
export const dynamic = 'force-dynamic';

const SITE_URL = 'https://cuongthai.com';

interface PageProps { params: { slug: string }; searchParams?: { ref?: string; reflabel?: string } }

const getSnippet = cache(async (slug: string): Promise<Snippet | null | 'loi'> => {
  try {
    const res = await fetch(
      `${getServerApiBaseUrl()}/api/v1/snippets/slug/${encodeURIComponent(slug)}`,
      { headers: { accept: 'application/json' }, cache: 'no-store' },
    );
    // Chỉ 404 đúng nghĩa mới là "không có". Máy chủ dữ liệu lỗi tạm mà báo 404 / noindex thì Google gỡ trang thật (WEB-59).
    if (!res.ok) return res.status === 404 ? null : 'loi';
    const json = await res.json();
    return (json?.data as Snippet) ?? null;
  } catch {
    return 'loi';
  }
});

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const s = await getSnippet(params.slug);
  if (!s || s === 'loi') return { title: 'EXP_Hub | CuongThai' };
  const title = `${s.title} | EXP_Hub | CuongThai`;
  const description = (s.description || `${s.title} — lệnh, cài đặt & ghi chú tham khảo.`).slice(0, 200);
  const url = `${SITE_URL}/exp-hub/${params.slug}`;
  return {
    title,
    description,
    keywords: s.tags?.length ? s.tags.map((t) => t.name) : undefined,
    alternates: { canonical: url },
    openGraph: { title, description, url, type: 'article' },
    twitter: { card: 'summary', title, description },
  };
}

export default async function ExpHubSnippetPage({ params, searchParams }: PageProps) {
  // "Back to course" — set when an Academy/Courses lesson links here with
  // ?ref=<internal path>&reflabel=<name>. Only internal paths are honoured.
  const s = await getSnippet(params.slug);
  if (s === 'loi') throw new Error('Máy chủ dữ liệu chưa trả lời, thử lại sau ít giây');
  if (!s) notFound();
  return (
    <ChiTietSnippet s={s} slug={params.slug}
      backRef={searchParams?.ref || ''} backLabel={searchParams?.reflabel || 'khóa học'} />
  );
}
