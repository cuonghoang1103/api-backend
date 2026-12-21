import { HuongDanApp } from '@/components/appsite/trang';
import { metaCtCourses, siteNguoiXem } from '../site';

export const generateMetadata = () => metaCtCourses('/huong-dan');

export default function Page() {
  return <HuongDanApp site={siteNguoiXem()} />;
}
