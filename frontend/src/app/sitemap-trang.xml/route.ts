import sitemapTrang from '@/lib/seo/sitemapTrang';
import { traXml, xmlSitemap } from '@/lib/seo/sitemapXml';

export const dynamic = 'force-dynamic';
export const GET = async () => traXml(xmlSitemap(await sitemapTrang()));
