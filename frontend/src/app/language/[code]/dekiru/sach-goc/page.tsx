'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import SachGoc from '@/components/sach-goc/SachGoc';
import { useNgonNgu } from '@/components/sach-hoc/chu/nen';

/** 📷 Sách gốc của khoá Dekiru — xem SachGoc.tsx. */
export default function SachGocPage() {
  const en = useNgonNgu() === 'en';
  if (String(useParams().code) !== 'ja') {
    return (
      <div style={{ maxWidth: 560, margin: '96px auto', padding: 16, textAlign: 'center' }}>
        {en ? 'The textbook scans are only in the Japanese course.' : 'Sách gốc chỉ có ở khoá tiếng Nhật.'} <Link href="/language/ja/dekiru" style={{ fontWeight: 600 }}>{en ? 'Open the course' : 'Mở khoá'}</Link>
      </div>
    );
  }
  return <SachGoc />;
}
