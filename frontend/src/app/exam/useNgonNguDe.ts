'use client';

import { useState } from 'react';
import { useTranslation } from '@/context/LocaleContext';

/**
 * Ngôn ngữ ở phòng thi: theo ngôn ngữ web, nút EN/VI trên trang đổi riêng cho trang này (không đổi cả web).
 * Trước 22/12/2026 luôn mở tiếng Anh dù web đang tiếng Việt (WEB-49).
 */
export function useNgonNguDe(): ['en' | 'vi', (l: 'en' | 'vi') => void] {
  const { locale } = useTranslation();
  const [chon, setChon] = useState<'en' | 'vi' | null>(null);
  return [chon ?? (locale === 'vi' ? 'vi' : 'en'), setChon];
}
