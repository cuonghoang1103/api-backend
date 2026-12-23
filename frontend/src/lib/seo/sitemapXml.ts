/** Viết XML cho sitemap và mục lục sitemap (24/12/2026) — Next 14 không tự sinh mục lục khi tách tệp. THUẦN, có test. */
import type { MetadataRoute } from 'next';

const thoat = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
const DAU = '<?xml version="1.0" encoding="UTF-8"?>\n';
const NS = 'http://www.sitemaps.org/schemas/sitemap/0.9';

/** Kiểu của Next 14 chưa có `images` dù sitemapTrang.ts vẫn khai (Next lặng lẽ bỏ) ⇒ nhận thêm ở đây. */
type MucSitemap = MetadataRoute.Sitemap[number] & { images?: string[] };

export function xmlSitemap(ds: readonly MucSitemap[]): string {
  const url = ds.map((x) => [
    '<url>', `<loc>${thoat(x.url)}</loc>`,
    ...Object.entries(x.alternates?.languages ?? {}).map(([n, u]) => `<xhtml:link rel="alternate" hreflang="${thoat(n)}" href="${thoat(String(u))}"/>`),
    ...(x.images ?? []).filter((i) => /^https?:\/\//.test(i)).map((i) => `<image:image><image:loc>${thoat(i)}</image:loc></image:image>`),
    ...(x.lastModified ? [`<lastmod>${new Date(x.lastModified).toISOString()}</lastmod>`] : []),
    ...(x.changeFrequency ? [`<changefreq>${x.changeFrequency}</changefreq>`] : []),
    ...(x.priority !== undefined ? [`<priority>${x.priority}</priority>`] : []),
    '</url>',
  ].join('\n'));
  return `${DAU}<urlset xmlns="${NS}" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${url.join('\n')}\n</urlset>\n`;
}

export const xmlMucLuc = (ds: readonly string[]): string =>
  `${DAU}<sitemapindex xmlns="${NS}">\n${ds.map((u) => `<sitemap>\n<loc>${thoat(u)}</loc>\n</sitemap>`).join('\n')}\n</sitemapindex>\n`;

/** Như tuyến metadata cũ của Next: không cho cache cũ sống lâu. */
export const traXml = (than: string): Response => new Response(than, { headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=0, must-revalidate' } });
