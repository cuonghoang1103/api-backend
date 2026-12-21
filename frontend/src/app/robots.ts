import type { MetadataRoute } from 'next'
import { SHOP_ENABLED } from '@/lib/featureFlags'
import { robotsRules } from '@/lib/seo/robotsRules'

/**
 * robots.txt — tells crawlers what to index and where the sitemap is.
 *
 * Private and session-bound paths are disallowed for every crawler
 * (list in lib/seo/robotsRules.ts). We let crawlers in on
 * everything else so that the homepage, courses, blog, music, and
 * shop all show up in search results. Crawlers are rate-limited at
 * the nginx layer if they misbehave.
 *
 * Note: This file is part of Next.js's MetadataRoute convention. The
 * framework compiles it to /robots.txt at build time. We do NOT
 * serve a static file from /public — the route takes precedence
 * and lets us parameterise the host from metadataBase.
 *
 * Sitemap URL is anchored to the production host explicitly. The
 * metadataBase in layout.tsx also points at this domain, but
 * search engines parse robots.txt before they fetch the layout, so
 * the literal URL here is the safer bet.
 */
export default function robots(): MetadataRoute.Robots {
  const siteUrl = 'https://cuongthai.com'
  return {
    rules: robotsRules(SHOP_ENABLED),
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  }
}
