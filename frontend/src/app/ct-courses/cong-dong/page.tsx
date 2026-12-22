import { CongDongApp } from '@/components/appsite/trang';
import { metaCtCourses, siteNguoiXem } from '../site';

export const generateMetadata = () => metaCtCourses('/cong-dong');

export default function Page() {
  return <CongDongApp site={siteNguoiXem()} />;
}
