'use client';
/** Pháo giấy quanh con lớn: một canvas, vẽ theo nhịp màn hình, tối đa 60 mảnh, dưới 1,5 giây rồi tự dừng. Hai chùm bắn từ hai bên chân, văng qua đầu rồi rơi. */
import { useEffect, useRef } from 'react';
import { MAU, SO_MANH, manhGiay, viTri } from './hat';

const DAI = 1450;
export function PhaoGiay({ co, lon, goc, giam, tre = 0 }: { co: number; lon: boolean; goc: number; giam: number; tre?: number }) {
  const ref = useRef<HTMLCanvasElement>(null); const rong = Math.round(co * 2.7); const cao = Math.round(co * 2.4);
  useEffect(() => {
    const cv = ref.current; const g = cv?.getContext('2d'); if (!cv || !g) return undefined; const dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = rong * dpr; cv.height = cao * dpr; const ds = manhGiay(goc, Math.round((lon ? SO_MANH.lon : SO_MANH.vua) * giam)); let h = 0; let dau = 0;
    const ve = (nay: number) => { dau ||= nay; const t = nay - dau; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); if (t > DAI) return;
      for (const m of ds) { const p = viTri(m, t / 1000); if (!p) continue; const k = dpr * p.dep; const c = Math.cos(p.xoay); const s = Math.sin(p.xoay); g.setTransform(dpr * c, dpr * s, -k * s, k * c, (rong / 2 + p.x * co) * dpr, (cao * 0.78 + p.y * co) * dpr); g.globalAlpha = p.mo; g.fillStyle = MAU[m.mau]; const w = m.co * co; if (m.tron) { g.beginPath(); g.arc(0, 0, w * 0.5, 0, 7); g.fill(); } else g.fillRect(-w / 2, -w * 0.8, w, w * 1.6); }
      h = requestAnimationFrame(ve); };
    const hen = window.setTimeout(() => { h = requestAnimationFrame(ve); }, tre); return () => { window.clearTimeout(hen); cancelAnimationFrame(h); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return <canvas ref={ref} data-cm-phao style={{ position: 'absolute', left: (co - rong) / 2, top: co - cao * 0.8, width: rong, height: cao, maxWidth: 'none' }} />;
}
