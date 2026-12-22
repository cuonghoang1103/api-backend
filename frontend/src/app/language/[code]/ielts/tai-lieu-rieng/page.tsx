'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import TaiLieuIeltsTong from '@/components/sach-goc/TaiLieuIeltsTong';
import { useTranslation } from '@/context/LocaleContext';
import { CHU } from '../chung/chuRieng';

/** 🔒 Tài liệu riêng IELTS (chỉ tài khoản được phép) — xem components/sach-goc/TaiLieuIeltsTong.tsx. */
export default function TaiLieuRiengIeltsPage() {
  const tx = CHU[useTranslation().locale];
  if (String(useParams().code) !== 'en') {
    return (
      <div style={{ maxWidth: 560, margin: '96px auto', padding: 16, textAlign: 'center' }}>{tx.chiCoAnh}{' '}<Link href="/language/en/ielts/tai-lieu-rieng" style={{ fontWeight: 600 }}>{tx.mo}</Link>
      </div>
    );
  }
  return <TaiLieuIeltsTong />;
}
