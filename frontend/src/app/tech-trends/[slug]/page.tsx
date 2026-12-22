import { anhTuyetDoi } from '@/lib/anhTuyetDoi';
import type { Metadata } from 'next';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { cache } from 'react';
import { getServerApiBaseUrl } from '@/lib/server-api';
import { sanitizeHtml } from '@/lib/sanitizeHtml';
import type { PublicTechTrendArticle, RelatedTechTrendArticle } from '@/lib/api';
import ArticleActions from './ArticleActions';
import ReaderAiTools from './ReaderAiTools';
import ReadingProgress from './ReadingProgress';
import KhoiVideoHauTruong from '@/components/video/KhoiVideoHauTruong';
import { VIDEO_THEO_BAI_VIET } from '@/components/video/hauTruong';
import ArticleComments from './ArticleComments';
import LamMoiTheoNgonNgu from '@/components/appsite/LamMoiTheoNgonNgu';
import { CHU_BAI_VIET, EMOJI_LOAI, type ChuBaiViet } from './chuBaiViet';
import { OG_SITE, ogImageOr } from '@/lib/og/pickImage'; // UX-D

/**
 * Tech Trends — article detail page (SSR).
 *
 * Unlike the index (/tech-trends), this route server-renders the
 * full article HTML into the initial response, so:
 *   - crawlers see the real long-form content (the index is a
 *     client component and ships an empty shell)
 *   - each article has a stable permalink (/tech-trends/<slug>),
 *     its own canonical URL, OpenGraph card, and JSON-LD
 *   - the by-slug fetch increments viewCount server-side, so the
 *     admin "Views" column finally reflects reality
 *
 * `force-dynamic` keeps generateMetadata + the page fetch out of
 * the production build (the backend isn't up during `npm run
 * build`). The `cache()` wrapper dedupes the two calls within a
 * single request so we hit the backend — and increment the view
 * counter — exactly once per page load.
 */
export const dynamic = 'force-dynamic';

const SITE_URL = 'https://cuongthai.com';

interface PageProps {
  params: { slug: string };
}

/** null = không có bài (backend trả 404) · 'loi' = máy chủ/mạng trục trặc — hai chuyện khác nhau, chỉ chuyện đầu mới noindex. */
const getArticle = cache(async (slug: string): Promise<PublicTechTrendArticle | null | 'loi'> => {
  try {
    const res = await fetch(
      `${getServerApiBaseUrl()}/api/v1/tech-trends/articles/by-slug/${encodeURIComponent(slug)}`,
      { headers: { accept: 'application/json' }, cache: 'no-store' },
    );
    if (!res.ok) return res.status === 404 ? null : 'loi';
    const json = await res.json();
    return (json?.data as PublicTechTrendArticle) ?? null;
  } catch {
    return 'loi';
  }
});

async function getRelated(id: number): Promise<RelatedTechTrendArticle[]> {
  try {
    const res = await fetch(
      `${getServerApiBaseUrl()}/api/v1/tech-trends/articles/${id}/related`,
      { headers: { accept: 'application/json' }, next: { revalidate: 300 } },
    );
    if (!res.ok) return [];
    const json = await res.json();
    return Array.isArray(json?.data) ? (json.data as RelatedTechTrendArticle[]) : [];
  } catch {
    return [];
  }
}

/** Trang vốn đã động (`force-dynamic`) ⇒ đọc cookie ngôn ngữ ở máy chủ được; đổi ngôn ngữ thì LamMoiTheoNgonNgu xin lại. */
function chuTheoCookie(): ChuBaiViet {
  return CHU_BAI_VIET[cookies().get('locale')?.value === 'vi' ? 'vi' : 'en'];
}

/** Nhãn loại bài — khớp với thanh lọc ở trang danh sách. */
function loaiBai(ma: string, t: ChuBaiViet): { emoji: string; label: string } {
  return { emoji: EMOJI_LOAI[ma] ?? '🏷️', label: t.loai[ma] ?? `#${ma}` };
}

function authorName(a: PublicTechTrendArticle['author']): string {
  if (!a) return 'CuongThai';
  return a.displayName || a.fullName || a.username || 'CuongThai';
}

function formatDate(iso: string | null, t: ChuBaiViet): string {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleDateString(t.ngay, { day: 'numeric', month: 'long', year: 'numeric' });
  } catch {
    return iso;
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const article = await getArticle(params.slug);
  // Slug không có trong bảng tech-trends ⇒ trang MỎNG. KHÔNG throw notFound()
  // (Next 14 + force-dynamic + root loading.tsx đã stream → notFound() vẫn ra 200).
  // Phát noindex ngay trong metadata → Google bỏ trang mỏng/trùng. Bài thật vẫn
  // index + self-canonical như cũ.
  if (article === 'loi') return { title: 'Blog' };
  if (!article) return { title: `${chuTheoCookie().khongThay} | CuongThai`, robots: { index: false, follow: false } };

  // The root layout declares `template: '%s | CuongThai'`, so appending
  // "| CuongThai" here too produced "… | Tech Trends | CuongThai | CuongThai"
  // in the browser tab. Let the template do its job.
  const title = `${article.title} | Blog`;
  const description = (article.summary || '').slice(0, 200);
  const url = `${SITE_URL}/tech-trends/${params.slug}`;
  const image = article.coverImageUrl || undefined;

  return {
    title,
    description,
    keywords: article.tags?.length ? article.tags : undefined,
    alternates: { canonical: url },
    openGraph: {
      title: article.title,
      description,
      url,
      type: 'article',
      publishedTime: article.publishedAt || undefined,
      modifiedTime: article.updatedAt || undefined,
      authors: [authorName(article.author)],
      tags: article.tags,
      images: ogImageOr(image, url), // UX-D: không có ảnh PNG/JPEG ⇒ ảnh động opengraph-image.tsx
      ...OG_SITE,
    },
    twitter: {
      card: 'summary_large_image', // UX-D: luôn ảnh lớn — opengraph-image.tsx cùng thư mục có tiêu đề thật
      title: article.title,
      description,
      images: ogImageOr(image, url),
    },
  };
}

export default async function TechTrendArticlePage({ params }: PageProps) {
  const article = await getArticle(params.slug);
  // Không throw notFound() (ra 200 vì app đã stream) — render trang "không tìm
  // thấy" nhẹ; metadata ở trên đã gắn noindex nên Google bỏ trang này.
  const t = chuTheoCookie();
  if (!article || article === 'loi') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 px-6 text-center" style={{ background: 'var(--bg-primary)' }}>
        <p className="text-2xl font-bold text-text-primary">{article ? t.loiTai : t.khongThay}</p>
        <p className="max-w-md text-text-muted">{article ? t.loiTaiMoTa : t.khongThayMoTa}</p>
        <Link href="/tech-trends" className="mt-2 rounded-lg border border-[var(--border-color)] px-4 py-2 text-sm text-tone-violet transition-colors hover:bg-[var(--bg-surface-hover)]">
          {t.tatCa}
        </Link>
      </div>
    );
  }

  const related = await getRelated(article.id);
  const cat = loaiBai(article.category, t);
  const url = `${SITE_URL}/tech-trends/${params.slug}`;
  const displayCover = article.coverEmoji || cat.emoji;
  const html = sanitizeHtml(article.bodyHtml);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: article.title,
    description: article.summary,
    image: article.coverImageUrl || undefined,
    datePublished: article.publishedAt || article.createdAt || undefined,
    dateModified: article.updatedAt || undefined,
    author: { '@type': 'Person', name: authorName(article.author) },
    keywords: article.tags?.join(', ') || undefined,
    articleSection: article.category,
    mainEntityOfPage: url,
    wordCount: html.replace(/<[^>]+>/g, ' ').trim().split(/\s+/).filter(Boolean).length,
  };

  return (
    <div className="min-h-screen pt-24 pb-24" style={{ background: 'var(--bg-primary)' }}>
      <ReadingProgress />
      <LamMoiTheoNgonNgu />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />

      {/* Decorative glow — matches the index aesthetic */}
      <div className="pointer-events-none fixed inset-0 -z-0 overflow-hidden">
        <div className="absolute -top-32 -left-32 w-96 h-96 bg-neon-indigo/10 rounded-full blur-3xl" />
        <div className="absolute top-1/3 -right-32 w-96 h-96 bg-neon-fuchsia/10 rounded-full blur-3xl" />
      </div>

      <article className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb / back */}
        <nav className="mb-6 text-sm text-text-muted flex items-center gap-1.5">
          <Link href="/tech-trends" className="hover:text-tone-violet transition-colors">
            Blog
          </Link>
          <span>/</span>
          <span className="text-text-secondary">{cat.label}</span>
        </nav>

        {/* Cover */}
        <div className="relative w-full overflow-hidden rounded-2xl border border-[var(--border-color)] aspect-[3/1] mb-6">
          {article.coverImageUrl ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={anhTuyetDoi(article.coverImageUrl)} alt={article.title} className="absolute inset-0 w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-primary)] via-transparent to-transparent" />
            </>
          ) : (
            <>
              <div className="absolute inset-0 bg-gradient-to-br from-darksurface via-darkcard to-darksurface" />
              <div className="absolute inset-0 bg-gradient-to-br from-neon-indigo/10 via-transparent to-neon-fuchsia/10" />
              <div className="absolute inset-0 flex items-center justify-center text-8xl select-none">{displayCover}</div>
            </>
          )}
        </div>

        {/* Title + meta */}
        <header className="mb-8 max-w-3xl">
          {/* Nhãn loại bài đứng NGOÀI ảnh bìa: nhiều ảnh bìa có chữ, đặt đè lên là che mất (WEB-10). */}
          <span className="mb-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-[var(--bg-surface)] text-text-primary border border-[var(--border-light)]">
            <span aria-hidden>{cat.emoji}</span>
            <span>{cat.label}</span>
          </span>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-heading font-bold text-text-primary tracking-tight leading-[1.15]">
            {article.title}
          </h1>
          <p className="mt-4 text-lg text-text-secondary leading-relaxed">{article.summary}</p>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              {article.author?.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={anhTuyetDoi(article.author.avatarUrl)} alt={authorName(article.author)} className="w-10 h-10 rounded-full object-cover" />
              ) : (
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-neon-indigo to-neon-violet flex items-center justify-center text-sm font-bold text-white">
                  {authorName(article.author).slice(0, 1).toUpperCase()}
                </div>
              )}
              <div>
                <p className="text-sm font-semibold text-text-primary">{authorName(article.author)}</p>
                <p className="text-xs text-text-muted">
                  {formatDate(article.publishedAt || article.createdAt, t)} · {t.docXem(article.readTimeMin, article.viewCount)}
                </p>
              </div>
            </div>
            <ArticleActions articleId={article.id} title={article.title} summary={article.summary} url={url} />
          </div>

          {/* Provenance. A bulletin is assembled by a model from feed entries;
              saying so plainly — next to the count of sources it is built on —
              is the difference between a useful digest and something a reader
              could mistake for original reporting. */}
          {article.kind === 'NEWS' && (
            <div className="mt-5 flex flex-wrap items-center gap-2 rounded-xl border border-neon-violet/20 bg-neon-violet/5 px-4 py-3">
              <span className="text-sm font-semibold text-tone-violet">{t.aiTongHop}</span>
              <span className="text-xs text-text-secondary">
                {t.aiMoTa(article.sources?.length ?? 0)}
              </span>
            </div>
          )}
        </header>

        {/* Body + TOC */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-8 min-w-0">
            {/* Giai đoạn 7b: video 3D "cách làm" CT Work / AI Code (rời trang chủ, chủ web dặn 07/12/2026) — nhúng theo
                slug bài, không sửa nội dung bài trong CSDL. Xem `components/video/hauTruong.ts`. */}
            {VIDEO_THEO_BAI_VIET[params.slug] && (
              <KhoiVideoHauTruong v={VIDEO_THEO_BAI_VIET[params.slug]} coLinkBai={false} className="mb-8" />
            )}

            {/* Reader AI tools (PRO) */}
            <div className="mb-8">
              <ReaderAiTools articleId={article.id} hasCodeBlock={!!article.codeBlock} />
            </div>

            {/* Code comparison (FixBug) */}
            {article.codeBlock && (
              <div className="mb-8 rounded-xl border border-[var(--border-color)] overflow-hidden bg-[#0a0c14]">
                <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-darkborder">
                  <div>
                    <div className="px-3 py-2 border-b border-[var(--border-color)] bg-red-500/5 text-[11px] font-semibold text-tone-red uppercase tracking-wider">
                      {t.truoc} <span className="ml-1 font-mono text-text-muted normal-case">{article.codeBlock.before.lang}</span>
                    </div>
                    <pre className="p-3 text-xs font-mono text-text-secondary overflow-x-auto"><code>{article.codeBlock.before.lines.join('\n')}</code></pre>
                  </div>
                  <div>
                    <div className="px-3 py-2 border-b border-[var(--border-color)] bg-emerald-500/5 text-[11px] font-semibold text-tone-emerald uppercase tracking-wider">
                      {t.sau} <span className="ml-1 font-mono text-text-muted normal-case">{article.codeBlock.after.lang}</span>
                    </div>
                    <pre className="p-3 text-xs font-mono text-text-secondary overflow-x-auto"><code>{article.codeBlock.after.lines.join('\n')}</code></pre>
                  </div>
                </div>
                <div className="px-3 py-2.5 bg-neon-violet/5 border-t border-[var(--border-color)] text-xs text-text-secondary">
                  <span className="font-semibold text-text-primary">{t.rutRa}</span> {article.codeBlock.takeaway}
                </div>
              </div>
            )}

            {/* Article body — server-rendered HTML */}
            {html ? (
              <div className="tech-prose !max-w-none" dangerouslySetInnerHTML={{ __html: html }} />
            ) : (
              <p className="text-text-muted">{t.dangCapNhat}</p>
            )}

            {/* Tags */}
            {article.tags.length > 0 && (
              <div className="mt-10 pt-6 border-t border-[var(--border-color)] flex flex-wrap gap-2">
                {article.tags.map((t) => (
                  <Link
                    key={t}
                    href={`/tech-trends?q=${encodeURIComponent(t)}`}
                    className="px-3 py-1 rounded-lg text-xs font-medium bg-[var(--bg-surface-hover)] text-text-secondary border border-[var(--border-light)] hover:text-tone-violet hover:border-neon-violet/30 transition-colors"
                  >
                    #{t}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* TOC sidebar */}
          {article.toc.length > 0 && (
            <aside className="hidden lg:block lg:col-span-4">
              {/*
                A sticky box with no height cap silently truncates: a
                long article's TOC runs past the bottom of the viewport
                and those entries become unreachable — the list looks
                "stuck". Cap it to the space actually available below
                the navbar and let it scroll on its own.
              */}
              <div className="sticky top-24 flex max-h-[calc(100vh-8rem)] flex-col">
                <p className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-3 shrink-0">{t.mucLuc}</p>
                <nav className="space-y-1 border-l border-[var(--border-color)] overflow-y-auto overscroll-contain pr-1 [scrollbar-width:thin]">
                  {article.toc.map((item, i) => (
                    <a
                      key={`${item.id}-${i}`}
                      href={`#${item.id}`}
                      className={[
                        'block py-1 text-sm text-text-muted hover:text-tone-violet transition-colors border-l-2 border-transparent hover:border-neon-violet -ml-px',
                        item.level === 1 ? 'pl-3 font-medium' : item.level === 2 ? 'pl-5' : 'pl-7 text-[13px]',
                      ].join(' ')}
                    >
                      {item.text}
                    </a>
                  ))}
                </nav>
              </div>
            </aside>
          )}
        </div>

        {/* Related articles — internal links (SEO + reader retention) */}
        {related.length > 0 && (
          <section className="mt-16 pt-10 border-t border-[var(--border-color)]">
            <h2 className="text-xl font-heading font-semibold text-text-primary mb-5">{t.lienQuan}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {related.map((r) => {
                const rc = loaiBai(r.category, t);
                return (
                  <Link
                    key={r.id}
                    href={`/tech-trends/${r.slug}`}
                    className="group flex gap-3 p-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-glass)] hover:border-neon-violet/40 transition-all"
                  >
                    <div className="shrink-0 w-12 h-12 rounded-xl overflow-hidden bg-[var(--bg-primary)] border border-[var(--border-color)] flex items-center justify-center">
                      {r.coverImageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={anhTuyetDoi(r.coverImageUrl)} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-2xl">{r.coverEmoji || rc.emoji}</span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-tone-violet mb-0.5">{rc.label}</p>
                      <p className="text-sm font-semibold text-text-primary leading-snug line-clamp-2 group-hover:text-tone-violet transition-colors">
                        {r.title}
                      </p>
                      <p className="text-xs text-text-muted mt-1 line-clamp-1">{r.summary}</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* Comments */}
        <div className="max-w-3xl">
          <ArticleComments articleId={article.id} />
        </div>

        {/* Back to index */}
        <div className="mt-14 pt-8 border-t border-[var(--border-color)]">
          <Link
            href="/tech-trends"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--bg-surface-hover)] border border-[var(--border-color)] text-sm text-text-secondary hover:text-text-primary hover:border-neon-violet/30 transition-all"
          >
            ← {t.tatCa}
          </Link>
        </div>
      </article>
    </div>
  );
}
