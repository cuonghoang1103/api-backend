import type { Metadata } from 'next';
import { GioiThieuApp } from '@/components/appsite/trang';
import TheoNgonNgu from '@/components/appsite/TheoNgonNgu';
import { CTLANGUAGE_SITE } from '../site';
import { CTLANGUAGE_SITE_EN } from '../site.en';

export const revalidate = 3600;
export const metadata: Metadata = {
  title: 'Giới thiệu',
  description: 'Giới thiệu CT Language — app học ngoại ngữ cho người Việt của CuongThai.',
  alternates: { canonical: 'https://cuongthai.com/language/app/gioi-thieu' },
};

export default function Page() {
  return <TheoNgonNgu vi={<GioiThieuApp site={CTLANGUAGE_SITE} />} en={<GioiThieuApp site={CTLANGUAGE_SITE_EN} />} />;
}
