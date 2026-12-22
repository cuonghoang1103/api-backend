'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import TaiLieuRieng from '@/components/sach-goc/TaiLieuRieng';
import { useNgonNgu } from '@/components/sach-hoc/chu/nen';

/** 🖼️ Tài liệu gốc JPD113 + JPD123 (riêng tư) — xem TaiLieuRieng.tsx. */
export default function TaiLieuPage() {
  const en = useNgonNgu() === 'en';
  if (String(useParams().code) !== 'ja') {
    return (
      <div style={{ maxWidth: 560, margin: '96px auto', padding: 16, textAlign: 'center' }}>
        {en ? 'This is only in the Japanese course.' : 'Chỉ có ở khoá tiếng Nhật.'} <Link href="/language/ja/dekiru" style={{ fontWeight: 600 }}>{en ? 'Open the course' : 'Mở khoá'}</Link>
      </div>
    );
  }
  return <TaiLieuRieng />;
}
