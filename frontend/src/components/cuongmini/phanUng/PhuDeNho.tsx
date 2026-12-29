'use client';
/** Phụ đề cho con ở góc: nó cất lời lúc rảnh hay lúc bị bấm thì chữ hiện trên đầu đúng bằng độ dài câu nói rồi tự tắt. Không nhận chuột, không chiếm chỗ. Nạp muộn (SanPhanUng.tsx), sau tiếng nói đầu tiên. */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { choMo, timCho, timRobot } from '../loiNhan/timCho';
import LOI from './loi.json';
import css from './phanUng.module.css';

export interface CauDangNoi { lan: number; chuyen: 'choc' | 'ranh'; thu: number; /** ms */ dai: number }
/** Khung chat mở ra từ chính cú bấm vừa rồi: máy tính thì con ở góc vẫn thấy dưới khung, chữ đứng bên trái nó; điện thoại thì nó bị che, chữ đứng dưới con ở đầu khung. */
const choDung = (): { o: DOMRect; dauKhung?: boolean } | null => { const thay = (e: Element) => { const r = e.getBoundingClientRect(); if (r.width < 20) return null; const g = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return g && (e.contains(g) || g.contains(e)) ? r : null; }; const r = timRobot(); if (r && thay(r.el)) return { o: r.o }; for (const e of document.querySelectorAll('[data-cm-chat] .cmr')) { const o = thay(e); if (o) return { o, dauKhung: true }; } return null; };
export default function PhuDeNho({ cau, en, xong }: { cau: CauDangNoi; en: boolean; xong: () => void }) {
  const ref = useRef<HTMLDivElement>(null); const [cho, datCho] = useState<{ x: number; y: number; duoi: 'day' | 'phai' | 'tren' } | null>(null); const xongRef = useRef(xong); xongRef.current = xong;
  useLayoutEffect(() => { const e = ref.current; const d = choDung(); if (!e || !d) { datCho(null); return; } const { o } = d; const w = e.offsetWidth; const h = e.offsetHeight; if (d.dauKhung) { datCho({ x: Math.max(8, Math.min(window.innerWidth - w - 8, o.left)), y: o.bottom + 9, duoi: 'tren' }); return; } if (document.querySelector('[data-cm-chat]')) { datCho({ x: Math.max(8, o.left - w - 6), y: o.top + 8, duoi: 'phai' }); return; } /* câu nói là tiếng Nhật nên phải có chữ đi kèm: hết chỗ trống thì đứng tạm trên đầu, không chặn bấm, hết câu là tắt */ datCho(timCho(o, w, h) ?? choMo(o, w, h)); }, [cau, en]);
  useEffect(() => { const h = window.setTimeout(() => xongRef.current(), cau.dai + 900); const bo = () => xongRef.current(); const P = { passive: true, capture: true } as const; window.addEventListener('scroll', bo, P); window.addEventListener('resize', bo); return () => { window.clearTimeout(h); window.removeEventListener('scroll', bo, P); window.removeEventListener('resize', bo); }; }, [cau]);
  return createPortal(<div ref={ref} className={css.nho} data-cm-phu-de data-duoi={cho?.duoi} aria-hidden style={cho ? { left: cho.x, top: cho.y } : { visibility: 'hidden' }}>{LOI[cau.chuyen][cau.thu]?.[en ? 1 : 0]}</div>, document.body);
}
