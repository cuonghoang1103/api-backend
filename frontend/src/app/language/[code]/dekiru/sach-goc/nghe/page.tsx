'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import NgheRieng from '@/components/sach-goc/NgheRieng';
import { useNgonNgu } from '@/components/sach-hoc/chu/nen';

/** 🎧 Bản chép riêng các track nghe CD — xem NgheRieng.tsx (chỉ tài khoản được phép). */
export default function NghePage() {
  const en = useNgonNgu() === 'en';
  if (String(useParams().code) !== 'ja') {
    return (
      <div style={{ maxWidth: 560, margin: '96px auto', padding: 16, textAlign: 'center' }}>
        {en ? 'This is only in the Japanese course.' : 'Chỉ có ở khoá tiếng Nhật.'} <Link href="/language/ja/dekiru" style={{ fontWeight: 600 }}>{en ? 'Open the course' : 'Mở khoá'}</Link>
      </div>
    );
  }
  return <NgheRieng />;
}
