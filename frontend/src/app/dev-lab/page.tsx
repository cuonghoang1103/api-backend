import type { Metadata } from 'next';
import dynamic from 'next/dynamic';

const SITE_URL = 'https://cuongthai.com';

// Mô phỏng chỉ sống ở trình duyệt (tương tác) — nạp động, không render phía máy chủ. Cùng khung với /os-lab, /cpu-lab, /net-lab.
const DevLabGallery = dynamic(() => import('@/components/dev-lab/DevLabGallery'), {
  ssr: false,
  loading: () => <div style={{ padding: 48, textAlign: 'center', color: 'var(--text-muted)' }}>Đang dựng phòng lab…</div>,
});

export const metadata: Metadata = {
  title: 'Phòng lab lập trình — JavaScript, SQL, Docker từng bước',
  description: 'Mô phỏng bấm từng bước: call stack và event loop của JavaScript, JOIN và GROUP BY từng dòng, Seq Scan so với Index Scan kèm EXPLAIN ANALYZE thật, vòng đời container Docker.',
  alternates: { canonical: `${SITE_URL}/dev-lab` },
  openGraph: { title: 'Phòng lab lập trình — nhìn thấy mã của bạn chạy', description: 'JavaScript, SQL và Docker chạy từng bước, đoán trước rồi mới xem.', url: `${SITE_URL}/dev-lab`, type: 'website' },
};

export default function DevLabPage() {
  return <DevLabGallery />;
}
