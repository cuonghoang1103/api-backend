'use client';

/** Mỗi trang một CuongMini: còn thấy con ở sảnh thì nút robot ở góc (FloatingAIAssistant) nhường chỗ; cuộn qua rồi thì nút góc hiện lại. */
import { useEffect, type RefObject } from 'react';
import { khiNgungCuon } from '@/components/cuongmini/giacQuan';
import { useNutNoiStore } from '@/components/cuongmini/nutNoiStore';

export function useChoCuaTrang(ref: RefObject<HTMLElement | null>, chon = '[data-cm-sanh]') {
  const dat = useNutNoiStore((s) => s.datChoTrang);
  useEffect(() => {
    const el = ref.current?.querySelector<HTMLElement>(chon); if (!el) return undefined; const io = new IntersectionObserver(([x]) => { const thay = x.isIntersecting; khiNgungCuon(el, () => dat(thay)); }, { rootMargin: '-64px 0px 0px 0px', threshold: 0.3 }); io.observe(el);
    return () => { io.disconnect(); khiNgungCuon(el, () => undefined); dat(false); };
  }, [ref, chon, dat]);
}
