'use client';

/** Thanh trượt dùng chung (tua bài, âm lượng): chuột, chạm và bàn phím (←/→, Home/End). */
import { useRef } from 'react';

export default function ThanhTruot({ giaTri, toiDa, nhan, chu, buoc, onDoi, onKeo, className = '' }: {
  giaTri: number; toiDa: number; nhan: string; chu: string; buoc: number;
  onDoi: (v: number) => void; onKeo?: (dang: boolean) => void; className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const p = toiDa > 0 ? Math.max(0, Math.min(100, (giaTri / toiDa) * 100)) : 0;
  const tu = (x: number) => { const r = ref.current?.getBoundingClientRect(); if (r && r.width && toiDa > 0) onDoi(Math.max(0, Math.min(1, (x - r.left) / r.width)) * toiDa); };
  return (
    <div
      ref={ref} role="slider" tabIndex={0} aria-label={nhan} aria-valuemin={0} aria-valuemax={Math.round(toiDa * 100) / 100}
      aria-valuenow={Math.round(giaTri * 100) / 100} aria-valuetext={chu} className={`nhac-truot ${className}`}
      onPointerDown={(e) => { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); e.currentTarget.focus(); onKeo?.(true); tu(e.clientX); }}
      onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) tu(e.clientX); }}
      onPointerUp={() => onKeo?.(false)} onPointerCancel={() => onKeo?.(false)}
      onKeyDown={(e) => {
        const v = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? giaTri + buoc : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? giaTri - buoc : e.key === 'Home' ? 0 : e.key === 'End' ? toiDa : null;
        if (v === null) return;
        e.preventDefault(); e.stopPropagation(); onDoi(Math.max(0, Math.min(toiDa, v)));
      }}
    >
      <span className="nhac-truot-ray"><i style={{ width: `${p}%` }} /></span>
      <b style={{ left: `${p}%` }} aria-hidden />
    </div>
  );
}
