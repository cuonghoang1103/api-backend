import { KHOA_DU_100 } from '@/lib/khoaDu100';
import { duocLapChiMuc, hreflangCua, urlGiaoTrinh } from '@/lib/seo/giaoTrinhSeo';
import { keBaiGiaoTrinh } from '@/lib/seo/keBaiGiaoTrinh';
import { traXml, xmlSitemap } from '@/lib/seo/sitemapXml';

/** Bài giáo trình đủ điều kiện lập chỉ mục (luật: lib/seo/giaoTrinhSeo.ts). Không ghi lastmod: chưa có ngày sửa nội dung thật. */
export const dynamic = 'force-dynamic';

export async function GET() {
  const bai = await keBaiGiaoTrinh(Object.keys(KHOA_DU_100), 25_000);
  // Backend hỏng ⇒ 503 để Google giữ bản cũ và quay lại; trả tệp rỗng/thiếu là báo rằng các bài đã biến mất.
  if (!bai) return new Response('sitemap tạm chưa sẵn sàng', { status: 503, headers: { 'Retry-After': '600' } });
  // Hai thứ tiếng là hai địa chỉ, xét riêng, kèm hreflang khi có đủ cặp.
  return traXml(xmlSitemap(bai.flatMap((b) => (['en', 'vi'] as const).filter((n) => duocLapChiMuc(b, n)).map((n) => {
    const languages = hreflangCua(b);
    return { url: urlGiaoTrinh(b.khoa, b.slug!, n), changeFrequency: 'monthly' as const, priority: 0.6, ...(languages ? { alternates: { languages } } : {}) };
  }))));
}
