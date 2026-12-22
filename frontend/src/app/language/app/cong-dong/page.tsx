import type { Metadata } from 'next';
import { CongDongApp } from '@/components/appsite/trang';
import TheoNgonNgu from '@/components/appsite/TheoNgonNgu';
import { CTLANGUAGE_SITE } from '../site';
import { CTLANGUAGE_SITE_EN } from '../site.en';

export const revalidate = 3600;
export const metadata: Metadata = {
  title: 'Cộng đồng',
  description: 'Cộng đồng CT Language: hỏi đáp tiếng Nhật, Trung, Anh, diễn đàn CuongThai, góp ý và quy tắc cộng đồng.',
  alternates: { canonical: 'https://cuongthai.com/language/app/cong-dong' },
};

export default function Page() {
  return <TheoNgonNgu vi={<CongDongApp site={CTLANGUAGE_SITE} />} en={<CongDongApp site={CTLANGUAGE_SITE_EN} />} />;
}
