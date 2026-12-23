'use client';

import TatCaLienKet from '@/components/common/TatCaLienKet';
import { useTranslation } from '@/context/LocaleContext';
import { duongGiaoTrinh } from '@/lib/seo/giaoTrinhSeo';
import { pickLang } from '@/lib/utils';

/** Cuối trang khoá: "Đọc từng bài (N)" — mỗi bài một trang đọc, khách mở được. Danh sách do luật lập chỉ mục lọc sẵn ở page.tsx. */
export default function DocTungBai({ khoa, bai }: { khoa: string; bai: Array<{ slug: string; ten: string; chuong: string }> }) {
  const { locale } = useTranslation();
  const nn = locale === 'en' ? 'en' : 'vi';
  if (!bai.length) return null;
  const nhom = [...new Set(bai.map((b) => b.chuong))].map((c) => ({
    ten: pickLang(c, nn), ds: bai.filter((b) => b.chuong === c).map((b) => ({ href: duongGiaoTrinh(khoa, b.slug), ten: pickLang(b.ten, nn) })),
  }));
  return <TatCaLienKet className="mt-12" tieuDe={nn === 'en' ? `Read lesson by lesson (${bai.length})` : `Đọc từng bài (${bai.length})`} nhom={nhom} />;
}
