'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { KhoaPhu } from '@/components/language/vo/KhoaPhu';
import khung from '../ielts/dia/khung.module.css';
import { NEN_TANG } from './data';

/** Tiếng Anh Nền tảng A0 (01/12/2026) — nội dung ở data.ts + ngay/, bộ khung ở components/sach-hoc. */
export default function NenTangPage() {
  const code = String(useParams().code);
  if (code !== 'en') {
    return (
      <div style={{ maxWidth: 560, margin: '96px auto', padding: 16, textAlign: 'center' }}>
        Khoá này chỉ có ở mục Tiếng Anh. <Link href="/language/en/nen-tang" style={{ fontWeight: 600 }}>Mở Tiếng Anh từ số 0</Link>
      </div>
    );
  }
  return <KhoaPhu course={NEN_TANG} khoa="anh" mau={khung.khung} />;
}
