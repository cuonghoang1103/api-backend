import type { Metadata } from 'next';
import { CapNhatApp } from '@/components/appsite/trang';
import TheoNgonNgu from '@/components/appsite/TheoNgonNgu';
import { CTLANGUAGE_SITE } from '../site';
import { CTLANGUAGE_SITE_EN } from '../site.en';

export const revalidate = 3600;
export const metadata: Metadata = {
  title: 'Có gì mới',
  description: 'Nhật ký cập nhật của app CT Language trên App Store.',
  alternates: { canonical: 'https://cuongthai.com/language/app/cap-nhat' },
};

export default function Page() {
  return <TheoNgonNgu vi={<CapNhatApp site={CTLANGUAGE_SITE} />} en={<CapNhatApp site={CTLANGUAGE_SITE_EN} />} />;
}
