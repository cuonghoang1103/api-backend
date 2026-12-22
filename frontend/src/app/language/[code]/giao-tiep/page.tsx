'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { KhoaPhu } from '@/components/language/vo/KhoaPhu';
import khung from '../ielts/dia/khung.module.css';
import { GIAO_TIEP } from './data';
import { GIAO_TIEP_EN } from './tenEn';
import { useChu } from '@/app/language/chu/chung';
import { CHU_KHOA_PHU } from '@/app/language/chu/khoaPhu';

/** Tiếng Anh giao tiếp (24/11/2026) — nội dung ở data.ts + ngay/, bộ khung ở components/sach-hoc. */
export default function GiaoTiepPage() {
  const tx = useChu(CHU_KHOA_PHU);
  const code = String(useParams().code);
  if (code !== 'en') {
    return (
      <div style={{ maxWidth: 560, margin: '96px auto', padding: 16, textAlign: 'center' }}>{tx.chiTiengAnh}{' '}<Link href="/language/en/giao-tiep" style={{ fontWeight: 600 }}>{tx.moGiaoTiep}</Link>
      </div>
    );
  }
  return <KhoaPhu course={GIAO_TIEP} en={GIAO_TIEP_EN} khoa="anh" mau={khung.khung} />;
}
