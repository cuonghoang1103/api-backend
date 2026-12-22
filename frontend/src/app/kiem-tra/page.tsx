import type { Metadata } from 'next';
import { nnTrang } from '@/components/chungNhan/docTo';
import KiemTra from '@/components/chungNhan/KiemTra';

export const dynamic = 'force-dynamic';
type P = { searchParams: { nn?: string | string[] } };
export function generateMetadata({ searchParams }: P): Metadata {
  const vi = nnTrang(searchParams.nn) === 'vi';
  const title = vi ? 'Kiểm tra chứng nhận' : 'Verify a certificate'; const description = vi ? 'Gõ mã in trên tờ chứng nhận của cuongthai.com để biết tờ đó là thật, còn hiệu lực hay đã bị thu hồi.' : 'Enter the number printed on a cuongthai.com certificate to see whether it is genuine, still valid or revoked.';
  return { title: { absolute: `${title} | CuongThai` }, description, alternates: { canonical: 'https://cuongthai.com/kiem-tra' }, openGraph: { title, description, url: 'https://cuongthai.com/kiem-tra', images: [{ url: '/opengraph-image', width: 1200, height: 630 }] } };
}
export default function Page({ searchParams }: P) { return <KiemTra nnDau={nnTrang(searchParams.nn)} />; }
