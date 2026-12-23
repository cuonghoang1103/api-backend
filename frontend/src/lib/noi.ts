'use client';
import { useCallback } from 'react';
import { useNgonNguGiaSu } from '@/components/academy/giaSu/chuGiaSu';

/** Chọn chữ theo ngôn ngữ đang xem: `noi('Đóng', 'Close')`. Nhận cả JSX. Trong app desktop theo cùng luật với gia sư (`useNgonNguGiaSu`). */
export type Noi = <T>(vi: T, en: T) => T;
export function useNoi(): Noi {
  const en = useNgonNguGiaSu() === 'en';
  return useCallback(<T,>(viet: T, anh: T): T => (en ? anh : viet), [en]);
}
