'use client';
/** Sao lấp lánh sau tiêu đề trang chủ, chỉ ở nền tối và mùa đông. Tắt chung với hiệu ứng mùa. Nằm sau chữ, không chiếm chỗ. */
import { useEffect, useRef, useState } from 'react';
import { nhayDeu } from '@/lib/chuDeMua/nhayDeu';
import { useChuDeMua } from '@/lib/chuDeMua/useChuDeMua';
import s from './hieuUngDong.module.css';

// [trái %, trên %, cỡ px, nhóm nháy] — rải quanh khối chữ, tránh giữa dòng tiêu đề
const SAO = [[2, -9, 9, 0], [17, -5, 5, 1], [33, -12, 7, 2], [52, -6, 5, 0], [71, -10, 10, 1], [88, -3, 6, 2], [97, 16, 8, 0], [92, 38, 5, 1], [79, 27, 6, 2], [98, 61, 7, 1], [60, 33, 4, 0], [84, 76, 5, 2], [70, 97, 7, 0], [46, 101, 5, 1], [96, 94, 9, 2]] as const;
export default function SaoDem() {
  const { hieuUngDong } = useChuDeMua(), [san, setSan] = useState(false); useEffect(() => setSan(true), []);
  const goc = useRef<HTMLSpanElement>(null), bat = san && hieuUngDong;
  useEffect(() => {
    const e = goc.current; if (!bat || !e || document.documentElement.classList.contains('reduce-motion') || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    let tat: (() => void) | null = null; const io = new IntersectionObserver(([x]) => { if (x.isIntersecting) tat ??= nhayDeu([...e.children] as HTMLElement[]); else { tat?.(); tat = null; } }); io.observe(e); return () => { io.disconnect(); tat?.(); }; // cuộn qua thì thôi nháy
  }, [bat]);
  if (!bat) return null;
  return <span ref={goc} className={s.troi} aria-hidden="true">{[0, 1, 2].map((n) => <span key={n} className={s.nhom}>{SAO.filter((x) => x[3] === n).map(([x, y, c]) => <svg key={x} viewBox="0 0 20 20" width={c * 1.5} height={c * 1.5} style={{ left: `${x}%`, top: `${y}%` }}><path d="M10 0c.9 6.4 2.9 8.9 10 10-7.1 1.1-9.1 3.6-10 10-.9-6.4-2.9-8.9-10-10 7.1-1.1 9.1-3.6 10-10Z" fill="currentColor" /></svg>)}</span>)}</span>;
}
