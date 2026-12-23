'use client';
/**
 * Thứ thỉnh thoảng bay ngang: xe tuần lộc (Noel), bầy dơi (Halloween). Chủ web 24/12/2026: thưa hơn và không bay đè lên chữ. Trước mỗi lượt đo trang,
 * tìm một dải trống đủ dài trong khung nhìn; hiện dần ở đầu dải, tan ở cuối dải. Không có dải nào thì bỏ lượt đó.
 */
import { useEffect, useState } from 'react';
import { doTrong } from './dieuKhien';
import { DX } from './tuyetDong';
import { BayDoi } from './doVatLe';
import { XeTuanLoc } from './hinhNoel';
import s from './muaV2.module.css';

const CO = { xe: { w: 208, h: 46, toc: 100, dau: 14_000, nghi: 170_000 }, doi: { w: 96, h: 44, toc: 130, dau: 9000, nghi: 75_000 } } as const;
interface Lan { x: number; y: number; dai: number; luc: number }
/** Dải trống dài nhất, từ nửa trên màn. Trả null khi chỗ nào cũng có chữ. */
export function timLan(w: number, h: number, mat: number, cw: number, ch: number): Lan | null {
  const ds = Array.from({ length: 9 }, (_, i) => mat + ch + 14 + ((h * 0.72 - mat - ch) * i) / 8); let tot: Lan | null = null;
  for (const y of ds) { const t = doTrong(0, w, y, ch + 6, 6); let a = -1; for (let i = 0; i <= t.length; i++) { const ok = i < t.length && t[i] >= ch; if (ok && a < 0) a = i; if (!ok && a >= 0) { const dai = (i - a) * DX; if (dai >= cw * 1.7 && dai > (tot?.dai ?? 0) + 40) tot = { x: a * DX, y: y - ch, dai, luc: 0 }; a = -1; } } }
  return tot;
}
export default function BayNgang({ loai, mat }: { loai: 'xe' | 'doi'; mat: number }) {
  const [lan, setLan] = useState<(Lan & { k: number }) | null>(null), c = CO[loai];
  useEffect(() => {
    let h: ReturnType<typeof setTimeout>; const bay = () => { const w = window.innerWidth, k = w < 700 ? 0.6 : 1; if (document.visibilityState !== 'hidden') { const l = timLan(w, window.innerHeight, mat, c.w * k, c.h * k); if (l) setLan({ ...l, luc: Date.now(), k }); } h = setTimeout(bay, c.nghi * (0.85 + Math.random() * 0.5)); };
    h = setTimeout(bay, c.dau); const cuon = () => setLan(null); window.addEventListener('scroll', cuon, { passive: true, capture: true }); // cuộn là dải trống không còn đúng
    return () => { clearTimeout(h); window.removeEventListener('scroll', cuon, { capture: true }); };
  }, [c, mat]);
  if (!lan) return null;
  return (
    <div key={lan.luc} className={s.lan} data-bay={loai} aria-hidden="true" onAnimationEnd={(e) => { if (e.target === e.currentTarget) setLan(null); }}
      style={{ left: lan.x, top: lan.y, animationDuration: `${Math.max(4, lan.dai / c.toc)}s`, ['--dai' as string]: `${lan.dai - c.w * lan.k}px`, width: c.w * lan.k }}>
      <div className={s.nhap}>{loai === 'xe' ? <XeTuanLoc /> : <BayDoi />}</div>
    </div>);
}
