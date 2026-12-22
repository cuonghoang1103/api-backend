import { CapNhatApp } from '@/components/appsite/trang';
import { metaCtCourses, siteNguoiXem } from '../site';

export const generateMetadata = () => metaCtCourses('/cap-nhat');

export default function Page() {
  return <CapNhatApp site={siteNguoiXem()} />;
}
