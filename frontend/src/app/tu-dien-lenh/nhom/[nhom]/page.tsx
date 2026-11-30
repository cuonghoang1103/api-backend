import type { Metadata } from 'next';
import TrangTuDien from '@/components/tu-dien-lenh/TrangTuDien';
import { layChiMuc, SITE_URL } from '../../_lay';

/** ⌨️ /tu-dien-lenh/nhom/<id> — một nhóm lệnh (git, docker, mạng…). */
export const dynamic = 'force-dynamic';

interface Props { params: { nhom: string } }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const d = await layChiMuc();
  const g = d?.nhom.find((x) => x.id === params.nhom);
  if (!g) return { title: 'Từ điển lệnh | CuongThai' };
  const url = `${SITE_URL}/tu-dien-lenh/nhom/${g.id}`;
  return {
    title: `${g.ten} — ${g.so} lệnh hay dùng | Từ điển lệnh CuongThai`,
    description: `${g.moTa} Giải thích tiếng Việt, ví dụ bấm là chép, lỗi hay gặp.`,
    alternates: { canonical: url },
    openGraph: { title: `${g.ten} | Từ điển lệnh`, description: g.moTa, url, type: 'website' },
  };
}

export default async function Page({ params }: Props) {
  const chiMuc = await layChiMuc();
  return <TrangTuDien chiMuc={chiMuc} nhomDau={params.nhom} />;
}
