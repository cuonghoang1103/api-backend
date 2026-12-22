'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import ThiMay from './ThiMay';
import { useTranslation } from '@/context/LocaleContext';
import { CHU } from './chu';

/** Phòng thi máy tính IELTS — chỉ có ở mục Tiếng Anh. */
export default function ThiMayPage() {
  const tx = CHU[useTranslation().locale];
  const code = String(useParams().code);
  if (code !== 'en') {
    return (
      <div style={{ maxWidth: 560, margin: '96px auto', padding: 16, textAlign: 'center' }}>{tx.chiCoAnh}{' '}<Link href="/language/en/ielts/thi-may" style={{ fontWeight: 600 }}>{tx.moPhong}</Link>
      </div>
    );
  }
  return <ThiMay />;
}
