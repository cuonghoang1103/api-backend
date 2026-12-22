'use client';
import { useEffect, useState } from 'react';
import { chuGio, conLai, daBam, dangChay } from '@/lib/khongGian/dongHo';
import { useKhongGian } from '@/lib/khongGian/kho';

/** Chữ số trên đồng hồ, tự vẽ lại khi đang chạy. Luôn tính từ mốc giờ. */
export function useSoDongHo(): string {
  const dh = useKhongGian((s) => s.dh), [, lai] = useState(0), chay = dangChay(dh);
  useEffect(() => {
    if (!chay) return;
    const h = setInterval(() => lai((n) => n + 1), 250);
    return () => clearInterval(h);
  }, [chay]);
  const l = Date.now();
  return dh.kieu === 'bam' ? chuGio(daBam(dh, l), false) : chuGio(conLai(dh, l));
}
