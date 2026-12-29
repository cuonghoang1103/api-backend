'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { KhoaPhu } from '@/components/language/vo/KhoaPhu';
import khung from '../ielts/dia/khung.module.css';
import { BAC_CAU } from './data';
import { BAC_CAU_EN } from './tenEn';
import { useChu } from '@/app/language/chu/chung';
import { CHU_KHOA_PHU } from '@/app/language/chu/khoaPhu';

/** Bắc cầu nghe–nói A1 → A2 (29/12/2026): chỉ có ở /language/en, cùng vỏ với Nền tảng A0 và Giao tiếp. */
export default function BacCauPage() {
  const tx = useChu(CHU_KHOA_PHU);
  const code = String(useParams().code);
  if (code !== 'en') {
    return (
      <div style={{ maxWidth: 560, margin: '96px auto', padding: 16, textAlign: 'center' }}>
        {tx.chiTiengAnh}{' '}
        <Link href="/language/en/bac-cau" style={{ fontWeight: 600 }}>
          {tx.moBacCau}
        </Link>
      </div>
    );
  }
  return <KhoaPhu course={BAC_CAU} en={BAC_CAU_EN} khoa="anh" mau={khung.khung} />;
}
