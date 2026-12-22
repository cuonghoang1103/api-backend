import { TrangChuApp } from '@/components/appsite/trang';
import { metaCtCourses, siteCoConSo } from './site';

export const generateMetadata = () => metaCtCourses('');

export default async function Page() {
  return <TrangChuApp site={await siteCoConSo()} />;
}
