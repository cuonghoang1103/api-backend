'use client';
/**
 * Khi nào hiệu ứng chạy: phần tử đang trong màn hình, người đó không tắt hiệu ứng. Một IntersectionObserver dùng chung cho cả
 * trang. Ảnh nhỏ và màn cảm ứng: chạy `VONG` vòng rồi nghỉ (đỡ pin); rê chuột hoặc chạm thì chạy lại. Ảnh lớn trên máy có
 * chuột chạy liên tục. "Giảm chuyển động" xử lý trong CSS.
 */
import { useCallback, useEffect, useRef, useState } from 'react';

const VONG = 3;
const nghe = new WeakMap<Element, (thay: boolean) => void>();
let mat: IntersectionObserver | null = null;
function theoDoi(el: Element, goi: (thay: boolean) => void): () => void {
  if (typeof IntersectionObserver === 'undefined') return () => undefined;
  mat ??= new IntersectionObserver((ds) => { for (const d of ds) nghe.get(d.target)?.(d.isIntersecting); }, { rootMargin: '40px' });
  nghe.set(el, goi); mat.observe(el);
  return () => { nghe.delete(el); mat?.unobserve(el); };
}

export function useHieuUng(bat: boolean, lon: boolean) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const [thay, setThay] = useState(false);
  const [lienTuc, setLienTuc] = useState(false);
  const [luot, setLuot] = useState(0);
  const mocCuoi = useRef(0);
  useEffect(() => {
    if (!bat || !ref.current) { setThay(false); return; }
    setLienTuc(lon && window.matchMedia('(hover: hover) and (pointer: fine)').matches);
    return theoDoi(ref.current, setThay);
  }, [bat, lon]);
  const chayLai = useCallback(() => {
    if (!bat || lienTuc || Date.now() - mocCuoi.current < 1500) return;
    mocCuoi.current = Date.now(); setLuot((n) => n + 1);
  }, [bat, lienTuc]);
  return { ref, chay: bat && thay, luot, lan: lienTuc ? 'infinite' : String(VONG), chayLai };
}
