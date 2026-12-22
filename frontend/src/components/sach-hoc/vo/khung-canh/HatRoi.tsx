'use client';

/**
 * Hạt rơi rất nhẹ (cánh hoa, lá, tuyết, mưa, bụi nắng): một canvas nhỏ nằm SAU tờ giấy. Tối đa 30 hình/giây, độ phân giải 1×.
 * Đứng yên khi rời thẻ, khi con trỏ đang ở ô gõ, khi có tiếng đọc hay đang ghi âm. Máy không theo kịp thì tự tắt.
 */
import { useEffect, useRef } from 'react';
import { dangCoLuotPhat } from '../../audio';
import { dangGhiAm } from '../../useMicro';
import s from './khungCanh.module.css';

export type LoaiHat = 'hoa' | 'la' | 'tuyet' | 'mua' | 'bui' | 'lap-lanh';
type Hat = { x: number; y: number; r: number; vx: number; vy: number; g: number; vg: number; m: string; p: number };
const MAU: Record<LoaiHat, string[]> = {
  hoa: ['#f4a9b9', '#f8c6d0', '#ea8ba1'], la: ['#c8481d', '#df8a22', '#b3331a', '#d9a52e'], tuyet: ['#ffffff'], mua: ['rgba(196,220,240,.42)'], bui: ['rgba(255,246,205,.8)'], 'lap-lanh': ['rgba(255,250,225,.9)'],
};
const SO: Record<LoaiHat, number> = { hoa: 16, la: 11, tuyet: 38, mua: 90, bui: 18, 'lap-lanh': 26 };
let yeu = false; // máy đã tỏ ra không theo kịp trong lần mở này

const ve: Record<LoaiHat, (c: CanvasRenderingContext2D, h: Hat) => void> = {
  hoa: (c, h) => { c.beginPath(); c.moveTo(0, h.r); c.bezierCurveTo(h.r * 1.1, h.r * 0.3, h.r * 0.8, -h.r, 0, -h.r * 0.62); c.bezierCurveTo(-h.r * 0.8, -h.r, -h.r * 1.1, h.r * 0.3, 0, h.r); c.fill(); },
  la: (c, h) => { c.beginPath(); c.moveTo(0, -h.r * 1.3); c.quadraticCurveTo(h.r, -h.r * 0.2, 0, h.r * 1.2); c.quadraticCurveTo(-h.r, -h.r * 0.2, 0, -h.r * 1.3); c.fill(); c.strokeStyle = 'rgba(60,20,5,.4)'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(0, -h.r); c.lineTo(0, h.r * 1.7); c.stroke(); },
  tuyet: (c, h) => { c.globalAlpha = 0.85; c.beginPath(); c.arc(0, 0, h.r, 0, 7); c.fill(); c.globalAlpha = 1; },
  mua: (c, h) => { c.fillRect(0, 0, 1.2, h.r); },
  bui: (c, h) => { c.globalAlpha = 0.35 + 0.35 * Math.sin(h.p); c.beginPath(); c.arc(0, 0, h.r, 0, 7); c.fill(); c.globalAlpha = 1; },
  'lap-lanh': (c, h) => { c.globalAlpha = Math.max(0, Math.sin(h.p)) * 0.8; c.fillRect(-h.r * 2.2, 0, h.r * 4.4, 1.6); c.globalAlpha = 1; },
};
function taoHat(l: LoaiHat, w: number, h: number): Hat {
  const n = Math.random, m = MAU[l][Math.floor(n() * MAU[l].length)], x = n() * w, y = n() * h, p = n() * 7, g = n() * 7;
  if (l === 'mua') return { x, y, r: 10 + n() * 14, vx: 0, vy: 420 + n() * 260, g: 0, vg: 0, m, p };
  if (l === 'tuyet') return { x, y, r: 1.2 + n() * 2.6, vx: 4 + n() * 8, vy: 16 + n() * 22, g: 0, vg: 0, m, p };
  if (l === 'bui') return { x, y, r: 0.9 + n() * 1.7, vx: 3 + n() * 5, vy: -2 - n() * 4, g: 0, vg: 0, m, p };
  if (l === 'lap-lanh') return { x, y: h * (0.56 + n() * 0.42), r: 2 + n() * 5, vx: 0, vy: 0, g: 0, vg: 0, m, p };
  return { x, y, r: l === 'hoa' ? 5 + n() * 4 : 7 + n() * 5, vx: 7 + n() * 12, vy: 18 + n() * 20, g, vg: (n() - 0.5) * 1.3, m, p };
}
const oGo = (e: Element | null) => !!e && (e.matches('input:not([type=range]), textarea, select') || (e as HTMLElement).isContentEditable);

export function HatRoi({ loai }: { loai: LoaiHat }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current, cha = cv?.parentElement, c = cv?.getContext('2d');
    if (!cv || !cha || !c || yeu || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let hat: Hat[] = [], raf = 0, truoc = 0, cham = 0, chay = false;
    const co = () => {
      cv.width = cha.clientWidth; cv.height = cha.clientHeight;
      hat = Array.from({ length: Math.round(SO[loai] * Math.min(1.3, Math.max(0.4, cv.width / 1440))) }, () => taoHat(loai, cv.width, cv.height));
    };
    const khung = (dt: number) => {
      const { width: w, height: h } = cv;
      c.clearRect(0, 0, w, h);
      for (const x of hat) {
        x.p += dt * (loai === 'lap-lanh' ? 1.1 : 0.8); x.y += x.vy * dt; x.x += (x.vx + (x.vx ? Math.sin(x.p) * 9 : 0)) * dt; x.g += x.vg * dt;
        if (x.y > h + 24) { x.y = -24; x.x = Math.random() * w; }
        if (x.y < -26) x.y = h + 20;
        if (x.x > w + 24) x.x = -20;
        c.save(); c.translate(x.x, x.y); if (x.g) c.rotate(x.g); c.fillStyle = x.m; ve[loai](c, x); c.restore();
      }
    };
    const vong = (t: number) => {
      if (!chay) return;
      raf = requestAnimationFrame(vong);
      const d = t - truoc;
      if (d < 31) return;
      truoc = t;
      if (d < 400) cham = d > 90 ? cham + 1 : Math.max(0, cham - 0.25);
      if (cham > 25) { yeu = true; chay = false; c.clearRect(0, 0, cv.width, cv.height); return; }
      khung(Math.min(0.06, d / 1000));
    };
    const xet = () => {
      const nen = !yeu && !document.hidden && !oGo(document.activeElement) && !dangCoLuotPhat() && !dangGhiAm();
      if (nen === chay) return;
      chay = nen; cv.dataset.dung = nen ? '' : '1';
      if (nen) { truoc = performance.now(); raf = requestAnimationFrame(vong); } else cancelAnimationFrame(raf);
    };
    const sau = () => setTimeout(xet, 0);
    co(); khung(0); xet();
    const ro = new ResizeObserver(() => { co(); khung(0); });
    ro.observe(cha);
    const nhip = setInterval(xet, 700);
    document.addEventListener('visibilitychange', xet); document.addEventListener('focusin', sau); document.addEventListener('focusout', sau);
    return () => {
      chay = false; cancelAnimationFrame(raf); clearInterval(nhip); ro.disconnect();
      document.removeEventListener('visibilitychange', xet); document.removeEventListener('focusin', sau); document.removeEventListener('focusout', sau);
    };
  }, [loai]);
  return <canvas ref={ref} className={s.hat} data-hat={loai} />;
}
