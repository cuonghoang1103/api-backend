'use client';

import type { ReactNode } from 'react';
import { useTranslation } from '@/context/LocaleContext';

/**
 * Trang dựng sẵn ở máy chủ cả hai thứ tiếng, trình duyệt chọn bản để hiện nên trang vẫn tĩnh. HTML gửi đi là bản tiếng Việt (như
 * `metadata`); đọc xong cookie mới đổi sang bản tiếng Anh.
 */
export default function TheoNgonNgu({ vi, en }: { vi: ReactNode; en: ReactNode }) {
  const { locale, isLoaded } = useTranslation();
  return <>{isLoaded && locale === 'en' ? en : vi}</>;
}
