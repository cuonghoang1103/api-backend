'use client';

import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from '@/context/LocaleContext';
import type { NN } from './chu';

/**
 * Ngôn ngữ của trang Chứng nhận. Máy chủ đã chọn sẵn (`nnDau`) nên lần vẽ đầu hai bên giống nhau; sau đó đi theo nút đổi
 * ngôn ngữ của cả web, và bấm đổi ở đây thì cả web đổi theo.
 */
export function useNN(nnDau: NN): [NN, (n: NN) => void] {
  const { setLocale } = useTranslation(); const [nn, setNn] = useState<NN>(nnDau);
  useEffect(() => {
    const nghe = () => { const m = document.cookie.match(/(?:^|; )locale=(vi|en)(?:;|$)/); if (m) setNn(m[1] as NN); };
    window.addEventListener('locale-changed', nghe); return () => window.removeEventListener('locale-changed', nghe);
  }, []);
  return [nn, useCallback((n: NN) => { setNn(n); setLocale(n); }, [setLocale])];
}
