'use client';
/**
 * Phông mùa nằm sau nội dung (vePhong.ts vẽ). Các trang của web tô nền đặc ở thẻ gốc, nên lớp này tìm đúng thẻ gốc đang che cả màn, cho nó trong suốt
 * và tự tô lại đúng màu đó ở dưới cùng: nhìn vẫn là nền cũ, thêm cảnh ở đáy. Trang có ảnh nền riêng hoặc ghép nhiều màu nền thì thôi, không đụng.
 * Đang cuộn, hoặc cuộn xong mà có chữ đặt thẳng lên cảnh, thì cảnh nhạt đi cho dễ đọc; hết chữ thì đậm lại.
 */
import { useEffect, useRef, useState } from 'react';
import { ANH_SANG, DAM, DAM_CO_CHU, vePhong, type Phong } from './vePhong';

const ATTR = 'data-nen-trong';
const mau = (g: CSSStyleDeclaration): string | null => { const m = /rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)/.exec(g.backgroundColor); return !m || (m[4] !== undefined && Number(m[4]) < 0.98) ? null : `rgb(${m[1]}, ${m[2]}, ${m[3]})`; };
const tuDiem = (x: number, y: number): HTMLElement[] => { const ra: HTMLElement[] = []; for (let n = document.elementFromPoint(x, y) as HTMLElement | null; n && n !== document.body && n !== document.documentElement; n = n.parentElement) ra.push(n); return ra; };
/** Màu nền của vùng nội dung và các thẻ cần cho trong suốt; null = trang này không hợp. */
export function timGoc(w: number, h: number): { mau: string; the: HTMLElement[] } | null {
  let nen: string | null = null; const the = new Set<HTMLElement>();
  for (const [x, y] of [[0.55, 0.5], [0.5, 0.93]]) for (const n of tuDiem(w * x, h * y)) {
    const b = n.getBoundingClientRect(); if (b.width < w * 0.55 || b.height < h * 0.8) continue; const g = getComputedStyle(n); if (g.position === 'fixed' || g.backgroundImage !== 'none') return null;
    const m = mau(g); if (!m) continue; if (!the.size) nen = m; else if (m !== nen && !the.has(n) && b.width >= w * 0.9 && the.size === 1 && [...the][0].getBoundingClientRect().width >= w * 0.9) return null; the.add(n);
  }
  const goc = getComputedStyle(document.body).backgroundColor; if (!nen) return { mau: goc, the: [] };
  // hai mép màn: chỗ không có khung riêng che thì phải cùng màu, không thì bỏ, kẻo mép đổi màu
  for (const x of [0.02, 0.98]) for (const n of tuDiem(w * x, h * 0.7)) { const m = mau(getComputedStyle(n)); if (!m) continue; if (the.has(n) && m !== nen) return null; break; }
  return { mau: nen, the: [...the] };
}
/** Có chữ nào nằm ngay trên cảnh, không có thẻ nền đặc ở giữa không. */
function coChu(w: number, h: number, cao: number): boolean {
  for (let y = h - 8; y > h - cao; y -= 26) for (let x = 20; x < w; x += 44) { let n = document.elementFromPoint(x, y) as HTMLElement | null; if (!n || ![...n.childNodes].some((k) => k.nodeType === 3 && k.textContent?.trim())) continue; for (; n && n !== document.body; n = n.parentElement) if (mau(getComputedStyle(n))) break; if (!n || n === document.body) return true; }
  return false;
}
export default function PhongCanh({ loai, toi, duong }: { loai: Phong; toi: boolean; duong: string }) {
  const cv = useRef<HTMLCanvasElement>(null), [nen, setNen] = useState<string | null>(null), [cao, setCao] = useState(150);
  useEffect(() => {
    const bo = () => document.querySelectorAll(`[${ATTR}]`).forEach((e) => e.removeAttribute(ATTR));
    const lam = () => { bo(); const g = timGoc(window.innerWidth, window.innerHeight); if (g) g.the.forEach((e) => e.setAttribute(ATTR, '')); setNen(g?.mau ?? null); };
    const hen = [60, 900, 2600].map((ms) => setTimeout(lam, ms)); return () => { hen.forEach(clearTimeout); bo(); };
  }, [duong, toi, loai]);
  useEffect(() => { const ve = () => { const w = window.innerWidth, h = w < 700 ? 104 : 150; setCao(h); if (cv.current) vePhong(cv.current, loai, w, h, toi); }; let hen: ReturnType<typeof setTimeout>, rong = window.innerWidth; const co = () => { if (window.innerWidth === rong) return; rong = window.innerWidth; clearTimeout(hen); hen = setTimeout(ve, 220); }; ve(); window.addEventListener('resize', co); return () => { clearTimeout(hen); window.removeEventListener('resize', co); }; }, [loai, toi]);
  const k = toi ? 0 : 1;
  useEffect(() => {
    if (!nen) return; let hen: ReturnType<typeof setTimeout>; const dat = (v: readonly [number, number]) => { if (cv.current) cv.current.style.opacity = String(v[k]); };
    const xet = () => dat(coChu(window.innerWidth, window.innerHeight, cao) ? DAM_CO_CHU[loai] : DAM[loai]), cuon = () => { dat(DAM_CO_CHU[loai]); clearTimeout(hen); hen = setTimeout(xet, 260); };
    cuon(); const lai = setTimeout(xet, 2800); window.addEventListener('scroll', cuon, { passive: true, capture: true }); window.addEventListener('resize', cuon); return () => { clearTimeout(hen); clearTimeout(lai); window.removeEventListener('scroll', cuon, { capture: true }); window.removeEventListener('resize', cuon); };
  }, [nen, loai, k, cao]);
  return (
    <div data-phong-mua={loai} aria-hidden="true" style={{ position: 'fixed', inset: 0, zIndex: -1, pointerEvents: 'none', contain: 'strict', visibility: nen ? 'visible' : 'hidden', backgroundColor: nen ?? undefined, backgroundImage: ANH_SANG[loai][k] }}>
      <canvas ref={cv} style={{ position: 'absolute', left: 0, bottom: 0, width: '100%', height: cao, opacity: DAM_CO_CHU[loai][k], transition: 'opacity 0.5s ease' }} />
    </div>
  );
}
