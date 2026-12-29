'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { KhoaPhu } from '@/components/language/vo/KhoaPhu';
import khung from '../ielts/dia/khung.module.css';
import { VLOG } from './data';
import { VLOG_EN } from './tenEn';
import { useChu } from '@/app/language/chu/chung';
import { CHU_KHOA_PHU } from '@/app/language/chu/khoaPhu';

/** Quay vlog và dạy khoá bằng tiếng Anh, A2 → B1 (29/12/2026): chỉ có ở /language/en, cùng vỏ với Bắc cầu và Giao tiếp. */
export default function VlogPage() {
  const tx = useChu(CHU_KHOA_PHU);
  const code = String(useParams().code);
  if (code !== 'en') {
    return (
      <div style={{ maxWidth: 560, margin: '96px auto', padding: 16, textAlign: 'center' }}>
        {tx.chiTiengAnh}{' '}
        <Link href="/language/en/vlog" style={{ fontWeight: 600 }}>
          {tx.moVlog}
        </Link>
      </div>
    );
  }
  return <KhoaPhu course={VLOG} en={VLOG_EN} khoa="anh" mau={khung.khung} />;
}
