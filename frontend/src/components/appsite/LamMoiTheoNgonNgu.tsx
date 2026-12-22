'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

/** Trang dựng chữ ở MÁY CHỦ theo cookie `locale`: người xem đổi ngôn ngữ thì xin lại bản mới, không thì chữ đứng yên. */
export default function LamMoiTheoNgonNgu() {
  const router = useRouter();
  useEffect(() => {
    const doi = () => router.refresh();
    window.addEventListener('locale-changed', doi);
    return () => window.removeEventListener('locale-changed', doi);
  }, [router]);
  return null;
}
