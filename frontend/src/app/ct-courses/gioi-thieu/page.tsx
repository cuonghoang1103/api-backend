import { GioiThieuApp } from '@/components/appsite/trang';
import { metaCtCourses, siteNguoiXem } from '../site';

export const generateMetadata = () => metaCtCourses('/gioi-thieu');

export default function Page() {
  return <GioiThieuApp site={siteNguoiXem()} />;
}
