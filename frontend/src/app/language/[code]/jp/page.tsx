'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { KhoaPhu } from '@/components/language/vo/KhoaPhu';
import khung from '../dekiru/ga/khung.module.css';
import { JP } from './data';
import { JP_EN } from './tenEn';
import { useChu } from '@/app/language/chu/chung';
import { CHU_KHOA_PHU } from '@/app/language/chu/khoaPhu';

/** Khoá JP — tiếng Nhật từ 0 đến N1. Nội dung ở data.ts + bai/, bộ khung ở components/sach-hoc. */
export default function JpPage() {
  const tx = useChu(CHU_KHOA_PHU);
  const code = String(useParams().code);
  if (code !== 'ja') {
    return (
      <div style={{ maxWidth: 560, margin: '96px auto', padding: 16, textAlign: 'center' }}>{tx.chiTiengNhat}{' '}<Link href="/language/ja/jp" style={{ fontWeight: 600 }}>{tx.moKhoa}</Link>
      </div>
    );
  }
  return <KhoaPhu course={JP} en={JP_EN} khoa="nhat" mau={khung.khung} />;
}
