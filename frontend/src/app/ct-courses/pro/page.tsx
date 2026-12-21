import { ProApp } from '@/components/appsite/trang';
import { metaCtCourses, siteNguoiXem } from '../site';

export const generateMetadata = () => metaCtCourses('/pro');

export default function Page() {
  return <ProApp site={siteNguoiXem()} />;
}
