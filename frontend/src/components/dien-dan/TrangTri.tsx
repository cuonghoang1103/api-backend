'use client';
/** Dây cờ giấy + giấy màu rơi MỘT lượt cho Noel, Năm mới, Tết, sinh nhật. Theo đúng công tắc hiệu ứng của web (nút ở góc trái): tắt hiệu ứng thì không vẽ gì. */
import { memo, useSyncExternalStore } from 'react';
import s from './dienDan.module.css';

const GIAY = ['#ff8a5c', '#ffcf4d', '#5cc8a8', '#8b97ff', '#f27ab0'];
const DIP = ['namMoi', 'tet', 'sinhNhat', 'noel'];
/** <html data-le> do lớp mùa gắn (lib/chuDeMua): chỉ có trong đúng dịp lễ, và mất khi người dùng tắt hiệu ứng. */
const dangKy = (f: () => void) => { const m = new MutationObserver(f); m.observe(document.documentElement, { attributes: true, attributeFilter: ['data-le'] }); return () => m.disconnect(); };
export const useDipVui = (): boolean => useSyncExternalStore(dangKy, () => DIP.includes(document.documentElement.getAttribute('data-le') ?? ''), () => false);

function hinhDay(w: number, h: number, so: number, vong: number) {
  const co: { x: number; y: number; g: number; mau: string }[] = []; let chi = 'M0 4';
  for (let i = 0; i < so; i++) {
    const x0 = (w / so) * i, x1 = (w / so) * (i + 1); chi += ` Q${(x0 + x1) / 2} ${4 + vong} ${x1} 4`;
    [0.2, 0.5, 0.8].forEach((t, j) => co.push({ x: +(x0 + (x1 - x0) * t).toFixed(1), y: +(4 + 2 * t * (1 - t) * vong).toFixed(1), g: +((((0.5 - t) * vong) / (x1 - x0)) * 115).toFixed(1), mau: GIAY[(i * 3 + j) % 5]! }));
  }
  return { co, chi, h, w, cao: vong + h + 6 };
}
const LON = hinhDay(1800, 25, 9, 40), NHO = hinhDay(288, 13, 3, 9);

export const DayCo = memo(function DayCo({ nho = false }: { nho?: boolean }) {
  const d = nho ? NHO : LON;
  return <svg className={nho ? s.dayNho : s.dayLon} viewBox={`0 0 ${d.w} ${d.cao}`} width={d.w} height={d.cao} aria-hidden="true">
    {d.co.map((c, i) => <g key={i} transform={`translate(${c.x} ${c.y}) rotate(${c.g})`}><path d={`M-8 0H8V${d.h}L0 ${d.h - 6}L-8 ${d.h}Z`} fill={c.mau} /><path d="M-8 0H8V3.5H-8Z" opacity=".16" /></g>)}
    <path d={d.chi} fill="none" className={s.chi} strokeWidth="1.5" />
  </svg>;
});

export const TrangTri = memo(function TrangTri() {
  if (!useDipVui()) return null;
  return <><div className={s.treo}><DayCo /></div><div className={s.vun} aria-hidden="true">{Array.from({ length: 14 }, (_, i) => <i key={i} style={{ left: `${(i * 37 + 9) % 97}%`, background: GIAY[i % 5], ['--x' as string]: `${(i % 2 ? 1 : -1) * (18 + ((i * 5) % 40))}px`, ['--r' as string]: `${220 + i * 47}deg`, animationDelay: `${((i * 0.37) % 3).toFixed(2)}s`, animationDuration: `${6 + (i % 4)}s` }} />)}</div></>;
});
