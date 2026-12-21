import { TinhNangApp } from '@/components/appsite/trang';
import { metaCtCourses, siteNguoiXem } from '../site';

export const generateMetadata = () => metaCtCourses('/tinh-nang');

export default function Page() {
  return <TinhNangApp site={siteNguoiXem()} />;
}
