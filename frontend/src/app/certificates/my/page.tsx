import type { Metadata } from 'next';
import { nnTrang } from '@/components/chungNhan/docTo';
import CuaToi from '@/components/chungNhan/CuaToi';

export const dynamic = 'force-dynamic';
export function generateMetadata(): Metadata {
  return { title: { absolute: nnTrang(undefined, 'en') === 'vi' ? 'Chứng nhận của tôi | CuongThai' : 'My certificates | CuongThai' }, robots: { index: false, follow: false } };
}
export default function Page() { return <CuaToi nnDau={nnTrang(undefined, 'en')} />; }
