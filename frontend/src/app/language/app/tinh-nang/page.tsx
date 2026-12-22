import type { Metadata } from 'next';
import { TinhNangApp } from '@/components/appsite/trang';
import TheoNgonNgu from '@/components/appsite/TheoNgonNgu';
import { CTLANGUAGE_SITE } from '../site';
import { CTLANGUAGE_SITE_EN } from '../site.en';

export const revalidate = 3600;
export const metadata: Metadata = {
  title: 'Tính năng',
  description: 'Mọi tính năng của CT Language: lộ trình từ số 0, CuongMini, gọi thoại luyện nói, học từ vựng, học qua video, podcast, từ điển, dịch, luyện thi, trò chơi, sổ tay và widget.',
  alternates: { canonical: 'https://cuongthai.com/language/app/tinh-nang' },
};

export default function Page() {
  return <TheoNgonNgu vi={<TinhNangApp site={CTLANGUAGE_SITE} />} en={<TinhNangApp site={CTLANGUAGE_SITE_EN} />} />;
}
