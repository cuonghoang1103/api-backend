import type { Metadata } from 'next';
import { docTo, nnTrang, type KetQua } from '@/components/chungNhan/docTo';
import { coNoiDung, mienTru, ngay, phan, tenLoai, tieuDeChiaSe, type NN } from '@/components/chungNhan/chu';
import ChiTietTo from '@/components/chungNhan/ChiTietTo';
import KiemTra from '@/components/chungNhan/KiemTra';

// Tiêu đề, mô tả, ảnh chia sẻ và cả tờ giấy dựng ở MÁY CHỦ (22/12/2026, CC-03): trước đây trang chỉ gửi một vòng quay nên link
// dán vào Zalo, Facebook hiện ảnh chung của web.
export const dynamic = 'force-dynamic';
type P = { params: { number: string }; searchParams: { nn?: string | string[] } };
const macDinh = (k: KetQua): NN => (k.tt === 'co' && coNoiDung(k.to) && k.to.ngonNgu) || 'vi';

export async function generateMetadata({ params, searchParams }: P): Promise<Metadata> {
  const k = await docTo(params.number); const nn = nnTrang(searchParams.nn, macDinh(k)); const t = k.tt === 'co' ? k.to : null;
  // Mặc định không cho tìm kiếm; chủ tờ bật thì mới mở. Tờ riêng tư, đã thu hồi, không có: tiêu đề chung, không lộ tên ai.
  if (!t || !coNoiDung(t) || t.trangThai !== 'HIEU_LUC') return { title: { absolute: nn === 'vi' ? 'Kiểm tra chứng nhận | CuongThai' : 'Verify a certificate | CuongThai' }, robots: { index: false, follow: false, googleBot: { index: false, follow: false } } };
  const title = tieuDeChiaSe(t, nn); const ma = encodeURIComponent(t.certificateNumber); const i = t.choTimKiem === true;
  const description = nn === 'vi'
    ? `${tenLoai(t, nn)} khoá ${phan(t.courseTitle, nn)}, cuongthai.com cấp ngày ${ngay(t.issuedAt, nn)}. Mã ${t.certificateNumber}. ${mienTru(t.theoMonFptu, nn)}`
    : `${tenLoai(t, nn)} for ${phan(t.courseTitle, nn)}, issued by cuongthai.com on ${ngay(t.issuedAt, nn)}. Number ${t.certificateNumber}. ${mienTru(t.theoMonFptu, nn)}`;
  const url = `https://cuongthai.com/certificates/${ma}?nn=${nn}`; const anh = `https://cuongthai.com/certificates/${ma}/opengraph-image-${nn}`;
  return {
    title: { absolute: `${title} | CuongThai` }, description, robots: { index: i, follow: false, googleBot: { index: i, follow: false } },
    alternates: { canonical: `https://cuongthai.com/certificates/${ma}` },
    openGraph: { type: 'website', siteName: 'CuongThai', locale: nn === 'vi' ? 'vi_VN' : 'en_US', url, title, description, images: [{ url: anh, width: 1200, height: 630, alt: title, type: 'image/png' }] },
    twitter: { card: 'summary_large_image', title, description, images: [anh] },
  };
}

function maDoc(s: string): string { try { return decodeURIComponent(s).slice(0, 64); } catch { return s.slice(0, 64); } }
export default async function Page({ params, searchParams }: P) {
  const k = await docTo(params.number); const nn = nnTrang(searchParams.nn, macDinh(k));
  return k.tt === 'co' ? <ChiTietTo dau={k.to} nnDau={nn} /> : <KiemTra ketQua={k.tt} ma={maDoc(params.number)} nnDau={nn} />;
}
