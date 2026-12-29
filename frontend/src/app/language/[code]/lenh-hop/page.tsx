'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { KhoaPhu } from '@/components/language/vo/KhoaPhu';
import khung from '../ielts/dia/khung.module.css';
import { LENH_HOP } from './data';
import { LENH_HOP_EN } from './tenEn';
import { useChu } from '@/app/language/chu/chung';
import { CHU_KHOA_PHU } from '@/app/language/chu/khoaPhu';

/** Ra lệnh cho trợ lý máy tính và họp bằng tiếng Anh, A2 → B1 (29/12/2026): chỉ có ở /language/en, cùng vỏ với Bắc cầu và Giao tiếp. */
export default function LenhHopPage() {
  const tx = useChu(CHU_KHOA_PHU);
  const code = String(useParams().code);
  if (code !== 'en') {
    return (
      <div style={{ maxWidth: 560, margin: '96px auto', padding: 16, textAlign: 'center' }}>
        {tx.chiTiengAnh}{' '}
        <Link href="/language/en/lenh-hop" style={{ fontWeight: 600 }}>
          {tx.moLenhHop}
        </Link>
      </div>
    );
  }
  return <KhoaPhu course={LENH_HOP} en={LENH_HOP_EN} khoa="anh" mau={khung.khung} />;
}
