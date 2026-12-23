'use client';
/**
 * Cánh hoa, lá, kẹo rơi (24/12/2026). Lớp xa: một canvas vẽ sẵn trôi chậm (tuyetRoi.ts). Lớp gần: bốn hình, mỗi hình một thẻ nhỏ tự chao và lật
 * bằng hoạt ảnh `transform` của trình duyệt, bước 20 lần/giây. Không có vòng lặp JavaScript. Lớp gần rơi ở hai lề, giữa cột chữ thì thưa và nhạt.
 */
import { useEffect, useRef } from 'react';
import { ngau, TAU } from './tuyetDong';
import { chayLopRoi, veLopRoi } from './tuyetRoi';
import { dat, layHinh, type Hinh } from './hinhVat';
import s from './muaV2.module.css';

const NHIP = 20;
export default function RoiBay({ hinh, co, it, cham, len = false }: { hinh: readonly Hinh[]; co: number; it: boolean; cham: number; /** bay ngược lên, chạm vào là vỡ: bong bóng nước */ len?: boolean }) {
  const goc = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const e = goc.current; if (!e) return; let huy: Array<() => void> = [], hen: ReturnType<typeof setTimeout> | undefined;
    const dung = () => {
      huy.forEach((f) => f()); e.replaceChildren(); const w = window.innerWidth, h = window.innerHeight, xa = document.createElement('canvas'); e.append(xa);
      veLopRoi(xa, w, h, it ? 1 : 0, false, (c, x, y, i) => dat(c, layHinh(hinh, i * 3, co), x, y, co * (0.45 + 0.5 * ngau(i, 61) ** 2), ngau(i, 62) * TAU, 0.5 + 0.5 * ngau(i, 63))); huy = [chayLopRoi(xa, h, it ? 1 : 0, cham, len)];
      const n = Math.round((it ? 2 : 4) * Math.min(1, Math.max(0.5, w / 1300))); // mỗi hình là một hoạt ảnh: khung chính nào của trang cũng phải duyệt qua, đo 24/12: 14 hình tốn 0,8 điểm luồng chính, tỉ lệ thuận
      for (let i = 0; i < n; i++) {
        const a = ngau(i, 71), le = i !== 3, x0 = le ? (a < 0.5 ? a * 2 * w * 0.17 : w * (0.83 + (a - 0.5) * 0.34)) : w * (0.2 + 0.6 * a), cs = co * (0.8 + 0.5 * ngau(i, 72)), giay = Math.round((15 + 11 * ngau(i, 73)) * cham), bien = 26 + 40 * ngau(i, 74), vong = 2 + Math.floor(ngau(i, 75) * 2), chieu = ngau(i, 76) > 0.5 ? 1 : -1;
        const g = layHinh(hinh, i, co), v = document.createElement('canvas'); v.width = g.width; v.height = g.height; v.getContext('2d')!.drawImage(g, 0, 0); v.style.cssText = `width:${cs}px;height:${cs}px;left:${x0 - cs / 2}px;top:${-cs}px;opacity:${le ? 0.95 : w < 700 ? 0.4 : 0.5}`; e.append(v);
        const k = Array.from({ length: vong * 4 + 1 }, (_, j) => { const p = j / (vong * 4), q = (j * Math.PI) / 2; return { transform: `translate3d(${(Math.sin(q) * bien + chieu * p * 60).toFixed(1)}px, ${((h + cs * 2) * ((len ? 1 - p : p) + 0.018 * Math.cos(q * 2) * (j && p < 1 ? 1 : 0))).toFixed(1)}px, 0) rotate(${len ? 0 : (chieu * p * 300 + Math.sin(q) * 46).toFixed(0)}deg) scaleX(${len ? 1 : (0.45 + 0.55 * Math.abs(Math.cos(q * 0.5 + i))).toFixed(2)})` }; });
        const an = v.animate(k, { duration: giay * 1000, delay: -ngau(i, 77) * giay * 1000, iterations: Infinity, easing: `steps(${giay * NHIP})` }); huy.push(() => an.cancel());
      }
    };
    // Vung chuột qua thì cánh hoa, lá gần đó bị thổi dạt đi rồi trôi về; dùng thuộc tính `translate` nên cộng với hoạt ảnh rơi, không phải dừng nó.
    let luc = 0, x0 = 0, y0 = 0; const thoi = (ev: PointerEvent) => {
      if (ev.pointerType === 'touch' || ev.timeStamp - luc < 70) return; const dt = ev.timeStamp - luc, vx = (ev.clientX - x0) / dt, vy = (ev.clientY - y0) / dt; luc = ev.timeStamp; x0 = ev.clientX; y0 = ev.clientY; const v = Math.hypot(vx, vy); if (!len && (dt > 400 || v < 0.45)) return;
      for (const el of e.children) { if (el === e.firstElementChild || !(el instanceof HTMLElement)) continue; const b = el.getBoundingClientRect(), d = Math.hypot(b.left + b.width / 2 - x0, b.top + b.height / 2 - y0); if (len) { if (d > b.width / 2 + 9 || el.dataset.ve) continue; el.style.transition = 'scale 0.16s ease-out, opacity 0.16s'; el.style.scale = '1.7'; const mo = el.style.opacity; el.style.opacity = '0'; el.dataset.ve = String(setTimeout(() => { el.style.transition = 'opacity 0.8s'; el.style.scale = '1'; el.style.opacity = mo; delete el.dataset.ve; }, 2600)); continue; }
        if (d > 84) continue; const k = Math.min(2.4, v) * (1 - d / 120) * 62; el.style.transition = 'translate 0.7s cubic-bezier(0.1, 0.7, 0.3, 1)'; el.style.translate = `${((vx / v) * k).toFixed(0)}px ${((vy / v) * k - 18).toFixed(0)}px`; clearTimeout(Number(el.dataset.ve)); el.dataset.ve = String(setTimeout(() => { el.style.transition = 'translate 3.4s ease-in-out'; el.style.translate = '0px 0px'; }, 760)); }
    }; window.addEventListener('pointermove', thoi, { passive: true });
    const khiCo = () => { clearTimeout(hen); hen = setTimeout(dung, 220); }; dung(); window.addEventListener('resize', khiCo); return () => { clearTimeout(hen); window.removeEventListener('pointermove', thoi); window.removeEventListener('resize', khiCo); huy.forEach((f) => f()); };
  }, [hinh, co, it, cham, len]);
  return <div ref={goc} className={s.roi} aria-hidden="true" />;
}
