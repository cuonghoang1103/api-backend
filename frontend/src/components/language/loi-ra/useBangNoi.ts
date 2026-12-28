'use client';

/** Bảng nhỏ mở dưới một nút, vẽ ở <body>: đặt chỗ trong màn hình, bấm ngoài hoặc Esc thì đóng, mở ra là đứng sẵn ở dòng đầu. */
import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';

export function useBangNoi(rongBang: number) {
  const duong = usePathname() ?? '';
  const [cho, setCho] = useState<{ trai: number; tren: number } | null>(null);
  const nut = useRef<HTMLButtonElement>(null);
  const bang = useRef<HTMLDivElement>(null);
  const dangMo = !!cho;
  const an = useCallback(() => setCho(null), []);
  const dong = useCallback(() => { setCho(null); nut.current?.focus({ preventScroll: true }); }, []);
  const bam = () => {
    if (cho) { dong(); return; }
    const r = nut.current!.getBoundingClientRect(), rong = document.documentElement.clientWidth;
    setCho({ trai: Math.max(8, Math.min(r.left, rong - rongBang - 8)), tren: Math.max(8, Math.min(r.bottom + 8, window.innerHeight - 400)) });
  };
  useEffect(() => { setCho(null); }, [duong]);
  useEffect(() => {
    if (!dangMo) return;
    bang.current?.querySelector<HTMLElement>('a')?.focus({ preventScroll: true });
    const phim = (e: KeyboardEvent) => { if (e.key === 'Escape') dong(); };
    const ngoai = (e: PointerEvent) => { const t = e.target as Node; if (!bang.current?.contains(t) && !nut.current?.contains(t)) setCho(null); };
    window.addEventListener('keydown', phim); window.addEventListener('pointerdown', ngoai);
    return () => { window.removeEventListener('keydown', phim); window.removeEventListener('pointerdown', ngoai); };
  }, [dangMo, dong]);
  return { duong, cho, dangMo, nut, bang, bam, dong, an };
}
