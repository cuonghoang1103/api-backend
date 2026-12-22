import { TroGiupApp } from '@/components/appsite/trang';
import { metaCtCourses, siteNguoiXem } from '../site';

export const generateMetadata = () => metaCtCourses('/tro-giup');

export default function Page() {
  return <TroGiupApp site={siteNguoiXem()} />;
}
