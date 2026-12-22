'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import LuyenThem from './LuyenThem';
import { useTranslation } from '@/context/LocaleContext';
import { CHU } from './chu';

/** Kho luyện IELTS — chỉ có ở mục Tiếng Anh. */
export default function LuyenThemPage() {
  const tx = CHU[useTranslation().locale];
  const code = String(useParams().code);
  if (code !== 'en') {
    return (
      <div style={{ maxWidth: 560, margin: '96px auto', padding: 16, textAlign: 'center' }}>{tx.chiCoAnh}{' '}<Link href="/language/en/ielts/luyen-them" style={{ fontWeight: 600 }}>{tx.moKho}</Link>
      </div>
    );
  }
  return <LuyenThem />;
}
