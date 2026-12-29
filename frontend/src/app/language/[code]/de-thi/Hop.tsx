'use client';
/** Hộp hỏi trong phòng thi: dùng <dialog> của trình duyệt nên có sẵn khoá tiêu điểm và phím Esc. */
import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import s from './deThi.module.css';

export function Hop({ tieuDe, dong, onDong, children }: { tieuDe: string; dong: string; onDong: () => void; children: ReactNode }) {
  const o = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = o.current; if (d && !d.open) d.showModal(); return () => d?.close(); }, []);
  return (
    <dialog ref={o} className={s.hop} aria-label={tieuDe} onCancel={(e) => { e.preventDefault(); onDong(); }} onClick={(e) => { if (e.target === o.current) onDong(); }}>
      <div className={s.hopTrong}>
        <div className={s.hopDau}><h2>{tieuDe}</h2><button type="button" className={s.nutNhe} onClick={onDong} aria-label={dong}><X size={22} aria-hidden /></button></div>
        {children}
      </div>
    </dialog>
  );
}
export const Phu = ({ children }: { children: ReactNode }) => <p className={s.dan}>{children}</p>;
