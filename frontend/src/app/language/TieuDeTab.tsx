'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { useTranslation } from '@/context/LocaleContext';
import { tieuDeTabEn } from './tieuDeTabEn';

/** Đổi tiêu đề tab sang tiếng Anh khi giao diện là EN; về VI thì trả lại tiêu đề máy chủ dựng. */
export default function TieuDeTab() {
  const { locale, isLoaded } = useTranslation();
  const duongDan = usePathname();
  const goc = useRef<string | null>(null);
  useEffect(() => {
    if (!isLoaded) return;
    const en = locale === 'en' ? tieuDeTabEn(duongDan ?? '') : undefined;
    if (!en) return;
    const moi = `${en} | CuongThai`;
    // Next ghi tiêu đề của trang mới lúc chuyển trang, có khi sau effect này ⇒ theo dõi thẻ <title> để đặt lại.
    const dat = () => { if (document.title !== moi) { goc.current = document.title; document.title = moi; } };
    dat();
    const mo = new MutationObserver(dat);
    mo.observe(document.head, { childList: true, subtree: true, characterData: true });
    return () => { mo.disconnect(); if (goc.current && document.title === moi) document.title = goc.current; };
  }, [locale, isLoaded, duongDan]);
  return null;
}
