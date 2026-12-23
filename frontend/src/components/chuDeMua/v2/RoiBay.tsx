'use client';
/**
 * Cánh hoa, lá, kẹo rơi, bong bóng nước bay lên (24/12/2026). Gần như tất cả nằm trong MỘT canvas vẽ sẵn, trôi bằng một hoạt ảnh của trình duyệt
 * (tuyetRoi.ts), cộng MỘT hình rời tự chao và lật cho sống động. Mỗi lớp cử động thêm là thêm việc cho luồng chính (đo 24/12: 14 hình rời tốn 0,8 điểm, 2 hình vẫn có chủ đề vượt mốc), nên
 * đừng tăng số hình rời. Rê chuột trúng hình nào trong canvas thì xoá đúng hình đó khỏi canvas, thay bằng một thẻ bay đi rồi tan (bong bóng thì vỡ), ít giây sau
 * hình trở lại: lúc không ai đụng tới thì không tốn gì.
 */
import { useEffect, useRef } from 'react';
import { ngau, TAU } from './tuyetDong';
import { LOP_ROI, chayLopRoi, veLopRoi } from './tuyetRoi';
import { dat, layHinh, type Hinh } from './hinhVat';
import s from './muaV2.module.css';

const NHIP = 20;
export default function RoiBay({ hinh, co, it, cham, len = false }: { hinh: readonly Hinh[]; co: number; it: boolean; cham: number; /** bay ngược lên, chạm vào là vỡ: bong bóng nước */ len?: boolean }) {
  const goc = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const e = goc.current; if (!e) return; let huy: Array<() => void> = [], hen: ReturnType<typeof setTimeout> | undefined; const henVe = new Set<ReturnType<typeof setTimeout>>(), lop = it ? 1 : 0, L = LOP_ROI[lop];
    let xa: HTMLCanvasElement, w = 0, h = 0; const mat = new Map<number, Array<[number, number]>>(), vang = new Set<number>();
    /** Hình trong canvas: to hơn ở hai lề, nhỏ và nhạt ở cột chữ. */
    const kieu = (x: number, i: number) => { const u = x / w, le = u < 0.17 || u > 0.83; return { cs: co * (le ? 0.7 + 0.5 * ngau(i, 61) : 0.42 + 0.3 * ngau(i, 61)), mo: le ? 0.9 : 0.5 }; };
    const ve1 = (c: CanvasRenderingContext2D, x: number, y: number, i: number) => { const k = kieu(x, i); c.globalAlpha = k.mo; dat(c, layHinh(hinh, i * 3, co), x, y, k.cs, len ? 0 : ngau(i, 62) * TAU, len ? 1 : 0.5 + 0.5 * ngau(i, 63)); };
    const roiRa = (i: number, cs: number) => { const g = layHinh(hinh, i, co), v = document.createElement('canvas'); v.width = g.width; v.height = g.height; v.getContext('2d')!.drawImage(g, 0, 0); v.style.cssText = `width:${cs}px;height:${cs}px`; return v; };
    const dung = () => {
      huy.forEach((f) => f()); henVe.forEach(clearTimeout); henVe.clear(); mat.clear(); vang.clear(); e.replaceChildren(); w = window.innerWidth; h = window.innerHeight; xa = document.createElement('canvas'); e.append(xa);
      veLopRoi(xa, w, h, lop, false, (c, x, y, i) => { mat.set(i, [...(mat.get(i) ?? []), [x, y]]); ve1(c, x, y, i); }, it ? 1 : Math.min(1.5, window.devicePixelRatio || 1)); huy = [chayLopRoi(xa, h, lop, cham, len)];
      for (let i = 0; i < 1 && cham === 1; i++) { // máy đặt giảm chuyển động: chỉ còn lớp trôi chậm
        const cs = co * (0.95 + 0.35 * ngau(i, 72)), giay = Math.round((15 + 11 * ngau(i, 73)) * cham), bien = 26 + 40 * ngau(i, 74), vong = 3, chieu = 1, v = roiRa(i, cs); v.style.left = `${w * 0.9 - cs / 2}px`; v.style.top = `${-cs}px`; e.append(v);
        const k = Array.from({ length: vong * 4 + 1 }, (_, j) => { const p = j / (vong * 4), q = (j * Math.PI) / 2; return { transform: `translate3d(${(Math.sin(q) * bien + chieu * p * 60).toFixed(1)}px, ${((h + cs * 2) * ((len ? 1 - p : p) + 0.018 * Math.cos(q * 2) * (j && p < 1 ? 1 : 0))).toFixed(1)}px, 0) rotate(${len ? 0 : (chieu * p * 300 + Math.sin(q) * 46).toFixed(0)}deg) scaleX(${len ? 1 : (0.45 + 0.55 * Math.abs(Math.cos(q * 0.5 + i))).toFixed(2)})` }; });
        const an = v.animate(k, { duration: giay * 1000, delay: -ngau(i, 77) * giay * 1000, iterations: Infinity, easing: `steps(${giay * NHIP})` }); huy.push(() => an.cancel());
      }
    };
    let luc = 0, x0 = 0, y0 = 0;
    const re = (ev: PointerEvent) => {
      const dt = ev.timeStamp - luc; if (dt < 60) return; const vx = (ev.clientX - x0) / dt, vy = (ev.clientY - y0) / dt, v = Math.hypot(vx, vy); luc = ev.timeStamp; x0 = ev.clientX; y0 = ev.clientY; if (!len && (dt > 400 || v < 0.3)) return;
      const p = xa?.getAnimations()[0]?.effect?.getComputedTiming().progress; if (p == null) return; const gx = (L.lech > 0 ? -Math.abs(L.lech) : 0) + L.lech * p, gy = -h * (1 - p), R = len ? 5 : 26, c = xa.getContext('2d'); if (!c) return;
      for (const [i, ds] of mat) {
        if (vang.has(i)) continue; const q = ds.find(([x, y]) => Math.hypot(x + gx - x0, y + gy - y0) < R + co * 0.6); if (!q) continue; vang.add(i); const { cs, mo } = kieu(q[0], i), r = cs * 0.72 + 1; for (const [x, y] of ds) c.clearRect(x - r, y - r, r * 2, r * 2);
        const t = roiRa(i * 3, cs), sx = q[0] + gx - cs / 2, sy = q[1] + gy - cs / 2; t.style.left = `${sx}px`; t.style.top = `${sy}px`; t.style.opacity = String(mo); e.append(t); const k = Math.min(2.2, v) * 70 + 16, dx = v ? (vx / v) * k : 0, dy = v ? (vy / v) * k : 0;
        t.animate(len ? [{ transform: 'scale(1)', opacity: mo }, { transform: 'scale(1.7)', opacity: 0 }] : [{ transform: 'none', opacity: mo }, { transform: `translate(${dx.toFixed(0)}px, ${(dy - 24).toFixed(0)}px) rotate(${dx > 0 ? 260 : -260}deg)`, opacity: mo, offset: 0.45, easing: 'ease-in' }, { transform: `translate(${(dx * 1.35).toFixed(0)}px, ${(dy + 46).toFixed(0)}px) rotate(${dx > 0 ? 420 : -420}deg)`, opacity: 0 }], { duration: len ? 170 : 1500, easing: 'cubic-bezier(0.1, 0.7, 0.3, 1)', fill: 'both' }).onfinish = () => t.remove();
        const ht = setTimeout(() => { henVe.delete(ht); vang.delete(i); for (const [x, y] of ds) ve1(c, x, y, i); }, 3200 + ngau(i, 78) * 2600); henVe.add(ht);
      }
    };
    const khiCo = () => { clearTimeout(hen); hen = setTimeout(dung, 220); }; dung(); window.addEventListener('resize', khiCo); window.addEventListener('pointermove', re, { passive: true });
    return () => { clearTimeout(hen); henVe.forEach(clearTimeout); window.removeEventListener('pointermove', re); window.removeEventListener('resize', khiCo); huy.forEach((f) => f()); };
  }, [hinh, co, it, cham, len]);
  return <div ref={goc} className={s.roi} aria-hidden="true" />;
}
