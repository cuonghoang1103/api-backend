'use client';

/** Mỗi trang một CuongMini: còn thấy con ở sảnh thì nút robot ở góc (FloatingAIAssistant) nhường chỗ; cuộn qua rồi thì nút góc hiện lại.
 * `giu`: đang diễn cảnh vào cửa, khung hình phóng to đẩy con robot ra ngoài màn hình nhưng nó vẫn là con đang diễn, nên góc chưa được hiện. */
import { useEffect, useRef, type RefObject } from 'react';
import { khiNgungCuon } from '@/components/cuongmini/giacQuan';
import { useNutNoiStore } from '@/components/cuongmini/nutNoiStore';

export function useChoCuaTrang(ref: RefObject<HTMLElement | null>, giu = false, chon = '[data-cm-sanh]') {
  const dat = useNutNoiStore((s) => s.datChoTrang); const giuRef = useRef(giu); useEffect(() => { giuRef.current = giu; if (giu) dat(true); }, [giu, dat]);
  useEffect(() => {
    const el = ref.current?.querySelector<HTMLElement>(chon); if (!el) return undefined; const io = new IntersectionObserver(([x]) => { const thay = x.isIntersecting; khiNgungCuon(el, () => dat(thay || giuRef.current)); }, { rootMargin: '-64px 0px 0px 0px', threshold: 0.3 }); io.observe(el);
    return () => { io.disconnect(); khiNgungCuon(el, () => undefined); dat(false); };
  }, [ref, chon, dat]);
}
