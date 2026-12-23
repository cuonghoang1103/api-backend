import { traXml, xmlMucLuc } from '@/lib/seo/sitemapXml';

/**
 * /sitemap.xml = MỤC LỤC (24/12/2026). Địa chỉ đã nộp ở Search Console giữ nguyên, Google tự đọc các tệp con. Tách ra để xem
 * riêng tỉ lệ lập chỉ mục của bài giáo trình. CHƯA có tệp cho bài Code Lab — chủ web quyết sau khi Google đọc lại các trang đó.
 */
export const dynamic = 'force-static';
export const GET = () => traXml(xmlMucLuc(['https://cuongthai.com/sitemap-trang.xml', 'https://cuongthai.com/sitemap-giao-trinh.xml']));
