'use client';

import TatCaLienKet from '@/components/common/TatCaLienKet';
import { useTranslation } from '@/context/LocaleContext';
import { duongGiaoTrinh } from '@/lib/diaChiNgonNgu';
import { pickLang } from '@/lib/utils';

/** Cuối trang khoá: "Đọc từng bài (N)" — mỗi bài một trang đọc, khách mở được. Danh sách do luật lập chỉ mục lọc sẵn ở page.tsx. */
export default function DocTungBai({ khoa, bai }: { khoa: string; bai: Array<{ slug: string; ten: string; chuong: string; en: boolean; vi: boolean }> }) {
  const { locale } = useTranslation();
  const nn = locale === 'en' ? 'en' : 'vi';
  const ds = bai.filter((b) => b[nn]); // mỗi thứ tiếng xét riêng, link tới đúng địa chỉ của thứ tiếng đó
  if (!ds.length) return null;
  const nhom = [...new Set(ds.map((b) => b.chuong))].map((c) => ({
    ten: pickLang(c, nn), ds: ds.filter((b) => b.chuong === c).map((b) => ({ href: duongGiaoTrinh(khoa, b.slug, nn), ten: pickLang(b.ten, nn) })),
  }));
  return <TatCaLienKet className="mt-12" tieuDe={nn === 'en' ? `Read lesson by lesson (${ds.length})` : `Đọc từng bài (${ds.length})`} nhom={nhom} />;
}
