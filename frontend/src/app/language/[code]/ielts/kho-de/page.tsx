'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import KhoDe from './KhoDe';

/** Kho đề IELTS Nói + Viết — chỉ có ở mục Tiếng Anh. */
export default function KhoDePage() {
  const code = String(useParams().code);
  if (code !== 'en') {
    return (
      <div style={{ maxWidth: 560, margin: '96px auto', padding: 16, textAlign: 'center' }}>
        Kho đề IELTS chỉ có ở mục Tiếng Anh. <Link href="/language/en/ielts/kho-de" style={{ fontWeight: 600 }}>Mở kho đề</Link>
      </div>
    );
  }
  return <KhoDe />;
}
