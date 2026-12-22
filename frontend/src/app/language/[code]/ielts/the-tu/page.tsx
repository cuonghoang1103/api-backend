'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import TheTu from './TheTu';
import { useTranslation } from '@/context/LocaleContext';
import { CHU } from './chu';

/** Flashcard IELTS 100 từ/ngày — chỉ có ở mục Tiếng Anh. */
export default function TheTuPage() {
  const tx = CHU[useTranslation().locale];
  const code = String(useParams().code);
  if (code !== 'en') {
    return (
      <div style={{ maxWidth: 560, margin: '96px auto', padding: 16, textAlign: 'center' }}>{tx.chiCoAnh}{' '}<Link href="/language/en/ielts/the-tu" style={{ fontWeight: 600 }}>{tx.moThe}</Link>
      </div>
    );
  }
  return <TheTu />;
}
