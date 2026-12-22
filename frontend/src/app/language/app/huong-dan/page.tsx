import type { Metadata } from 'next';
import { HuongDanApp } from '@/components/appsite/trang';
import TheoNgonNgu from '@/components/appsite/TheoNgonNgu';
import { CTLANGUAGE_SITE } from '../site';
import { CTLANGUAGE_SITE_EN } from '../site.en';

export const revalidate = 3600;
export const metadata: Metadata = {
  title: 'Hướng dẫn sử dụng',
  description: 'Hướng dẫn dùng CT Language từng bước: bắt đầu, học từ vựng, hỏi CuongMini, học qua video, từ điển và dịch, luyện thi, sổ tay, tài khoản và gói Pro.',
  alternates: { canonical: 'https://cuongthai.com/language/app/huong-dan' },
};

export default function Page() {
  return <TheoNgonNgu vi={<HuongDanApp site={CTLANGUAGE_SITE} />} en={<HuongDanApp site={CTLANGUAGE_SITE_EN} />} />;
}
