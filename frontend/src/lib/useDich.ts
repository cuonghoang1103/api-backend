'use client';

import { useCallback } from 'react';
import { useNgonNguDn } from './dichKhu';

/** `const tr = useDich(); tr('Nộp', 'Submit')`. Gọi ở đầu component. Xem lib/dich.ts. */
export function useDich() {
  const nn = useNgonNguDn();
  return useCallback(<T,>(vi: T, en: T): T => (nn === 'vi' ? vi : en), [nn]);
}
