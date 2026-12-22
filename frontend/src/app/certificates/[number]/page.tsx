import type { Metadata } from 'next';
import { docTo, nnTrang } from '@/components/chungNhan/docTo';
import { mienTru, ngay, phan, tenLoai, tieuDeChiaSe } from '@/components/chungNhan/chu';
import ChiTietTo from '@/components/chungNhan/ChiTietTo';
import KhongCoTo from '@/components/chungNhan/KhongCoTo';

// Tiêu đề, mô tả, ảnh chia sẻ và cả tờ giấy dựng ở MÁY CHỦ (22/12/2026, CC-03): trước đây trang chỉ gửi một vòng quay nên link
// dán vào Zalo, Facebook hiện ảnh chung của web.
export const dynamic = 'force-dynamic';
type P = { params: { number: string }; searchParams: { nn?: string | string[] } };

export async function generateMetadata({ params, searchParams }: P): Promise<Metadata> {
  const nn = nnTrang(searchParams.nn); const k = await docTo(params.number);
  const robots = { index: false, follow: false, googleBot: { index: false, follow: false } };
  if (k.tt !== 'co') return { title: { absolute: nn === 'vi' ? 'Kiểm tra chứng nhận | CuongThai' : 'Verify a certificate | CuongThai' }, robots };
  const t = k.to; const title = tieuDeChiaSe(t, nn); const ma = encodeURIComponent(t.certificateNumber);
  const description = nn === 'vi'
    ? `${tenLoai(t, nn)} khoá ${phan(t.courseTitle, nn)}, cuongthai.com cấp ngày ${ngay(t.issuedAt, nn)}. Mã ${t.certificateNumber}. ${mienTru(t.theoMonFptu, nn)}`
    : `${tenLoai(t, nn)} for ${phan(t.courseTitle, nn)}, issued by cuongthai.com on ${ngay(t.issuedAt, nn)}. Number ${t.certificateNumber}. ${mienTru(t.theoMonFptu, nn)}`;
  const url = `https://cuongthai.com/certificates/${ma}?nn=${nn}`; const anh = `https://cuongthai.com/certificates/${ma}/opengraph-image-${nn}`;
  return {
    title: { absolute: `${title} | CuongThai` }, description, robots,
    alternates: { canonical: `https://cuongthai.com/certificates/${ma}` },
    openGraph: { type: 'website', siteName: 'CuongThai', locale: nn === 'vi' ? 'vi_VN' : 'en_US', url, title, description, images: [{ url: anh, width: 1200, height: 630, alt: title, type: 'image/png' }] },
    twitter: { card: 'summary_large_image', title, description, images: [anh] },
  };
}

export default async function Page({ params, searchParams }: P) {
  const nn = nnTrang(searchParams.nn); const k = await docTo(params.number);
  return k.tt === 'co' ? <ChiTietTo to={k.to} nnDau={nn} /> : <KhongCoTo loi={k.tt === 'loi'} ma={decodeURIComponent(params.number).slice(0, 64)} nnDau={nn} />;
}
