'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { KhoaPhu } from '@/components/language/vo/KhoaPhu';
import khung from '../ielts/dia/khung.module.css';
import { NEN_TANG } from './data';
import { NEN_TANG_EN } from './tenEn';
import { useChu } from '@/app/language/chu/chung';
import { CHU_KHOA_PHU } from '@/app/language/chu/khoaPhu';

/** Tiếng Anh Nền tảng A0 (01/12/2026) — nội dung ở data.ts + ngay/, bộ khung ở components/sach-hoc. */
export default function NenTangPage() {
  const tx = useChu(CHU_KHOA_PHU);
  const code = String(useParams().code);
  if (code !== 'en') {
    return (
      <div style={{ maxWidth: 560, margin: '96px auto', padding: 16, textAlign: 'center' }}>{tx.chiTiengAnh}{' '}<Link href="/language/en/nen-tang" style={{ fontWeight: 600 }}>{tx.moNenTang}</Link>
      </div>
    );
  }
  return <KhoaPhu course={NEN_TANG} en={NEN_TANG_EN} khoa="anh" mau={khung.khung} />;
}
