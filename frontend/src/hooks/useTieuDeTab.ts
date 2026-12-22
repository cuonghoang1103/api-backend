'use client';

import { useEffect } from 'react';
import { useTranslation } from '@/context/LocaleContext';

/** Tiêu đề tab theo ngôn ngữ web. HTML máy chủ giữ tiêu đề tiếng Việt trong `metadata` (WEB-31). */
export function useTieuDeTab(vi: string, en: string): void {
  const { locale, isLoaded } = useTranslation();
  useEffect(() => { if (isLoaded) document.title = `${locale === 'vi' ? vi : en} | CuongThai`; }, [locale, isLoaded, vi, en]);
}
