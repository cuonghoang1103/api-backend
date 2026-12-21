'use client';

/**
 * Ngôn ngữ MẶC ĐỊNH cho khu có công tắc ngôn ngữ riêng (22/12/2026): lựa chọn riêng của khu (localStorage) thắng; chưa chọn thì
 * theo ngôn ngữ chung của web (cookie `locale`), kể cả khi người dùng đổi ngôn ngữ chung lúc đang mở trang.
 */
import { useCallback, useEffect, useState } from 'react';

export type NgonNgu = 'en' | 'vi';

/** THUẦN: `rieng` = giá trị đã lưu của khu ('VI'/'en'…), `cookie` = document.cookie. */
export function chonNgonNgu(rieng: string | null | undefined, cookie: string): NgonNgu {
  const r = rieng?.toLowerCase();
  if (r === 'en' || r === 'vi') return r;
  return /(?:^|;\s*)locale=vi(?:;|$)/.test(cookie) ? 'vi' : 'en';
}

function docRieng(khoa: string): string | null {
  try { return window.localStorage.getItem(khoa); } catch { return null; }
}

/** [ngôn ngữ của khu, hàm chọn riêng]. Lần vẽ đầu 'en' cho khớp HTML máy chủ, đúng giá trị ngay sau khi gắn. */
export function useNgonNguKhu(khoa: string, ghi: (l: NgonNgu) => string = (l) => l): [NgonNgu, (l: NgonNgu) => void] {
  const [l, setL] = useState<NgonNgu>('en');
  useEffect(() => {
    const doc = () => setL(chonNgonNgu(docRieng(khoa), document.cookie));
    doc();
    window.addEventListener('locale-changed', doc);
    return () => window.removeEventListener('locale-changed', doc);
  }, [khoa]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const chon = useCallback((moi: NgonNgu) => {
    setL(moi);
    try { window.localStorage.setItem(khoa, ghi(moi)); } catch { /* bị chặn lưu trữ — vẫn đổi tại chỗ */ }
  }, [khoa]);
  return [l, chon];
}
