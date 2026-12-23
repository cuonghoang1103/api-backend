'use client';

/**
 * Nhịp sống của CuongMini: chớp mắt, việc nhỏ lúc rảnh, nhìn theo chuột, bị chọc thì nhột.
 * Cả trang chỉ có MỘT con diễn cùng lúc, MỘT trình nghe chuột, MỘT IntersectionObserver. Khuất màn hình hoặc đổi tab thì không hẹn giờ nào chạy.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import type { ViecRobot } from './hinhRobot';

const DAI: Record<ViecRobot, number> = { vay: 2200, cacao: 4200, sach: 5200, taiNghe: 5200, tuyet: 3800, ngap: 2600, nhot: 1100, nhay: 1100 };
/** Việc lúc rảnh, chọn ngẫu nhiên, không lặp lại việc vừa làm. Hứng tuyết chỉ có trong chủ đề mùa đông. */
export function chonViec(truoc: ViecRobot | null, muaDong: boolean, ngau = Math.random()): ViecRobot {
  const ds = (['vay', 'cacao', 'sach', 'taiNghe', 'ngap', ...(muaDong ? ['tuyet' as const] : [])] as ViecRobot[]).filter((x) => x !== truoc);
  return ds[Math.min(ds.length - 1, Math.floor(ngau * ds.length))];
}
/** Nghỉ giữa hai việc (ms): thưa, để không làm rối mắt người đang đọc. */
export const nghiGiua = (dau: boolean, ngau = Math.random()) => (dau ? 6_000 + ngau * 6_000 : 18_000 + ngau * 22_000);
/** Mắt lệch theo con trỏ, phần trăm bề ngang/cao của robot. Xa quá 520px thì nhìn thẳng. */
export function huongNhin(dx: number, dy: number): [number, number] {
  const d = Math.hypot(dx, dy); if (d < 1 || d > 520) return [0, 0]; const k = Math.min(1, d / 90);
  return [Math.round((dx / d) * 3 * k * 4) / 4, Math.round((dy / d) * 2.1 * k * 4) / 4];
}

const giam = () => typeof window === 'undefined' || !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
let dangDien: object | null = null;
const thay = new WeakMap<Element, (co: boolean) => void>(); let io: IntersectionObserver | null = null;
const mat = new Set<HTMLElement>(); let raf = 0; let cx = 0; let cy = 0;
const capNhat = () => {
  raf = 0;
  for (const el of mat) {
    const n = el.querySelector<HTMLElement>('.cmr-nhin'); if (!n) continue; const b = el.getBoundingClientRect();
    const [x, y] = huongNhin(cx - (b.left + b.width / 2), cy - (b.top + b.height * 0.46)); const t = `translate(${x}%, ${y}%)`; if (n.style.transform !== t) n.style.transform = t;
  }
};
const chuot = (e: PointerEvent) => { if (e.pointerType === 'touch') return; cx = e.clientX; cy = e.clientY; if (!raf) raf = requestAnimationFrame(capNhat); };
function theoMat(el: HTMLElement): () => void {
  if (!mat.size) window.addEventListener('pointermove', chuot, { passive: true }); mat.add(el);
  return () => { mat.delete(el); if (!mat.size) { window.removeEventListener('pointermove', chuot); if (raf) { cancelAnimationFrame(raf); raf = 0; } } };
}

export function useRobot({ bat, choi, chopMat, ranh }: { bat: boolean; choi: boolean; chopMat: boolean; ranh: boolean }) {
  const ref = useRef<HTMLSpanElement>(null); const [viec, datViec] = useState<ViecRobot | null>(null); const [nhay, datNhay] = useState(false); const [hien, datHien] = useState(false);
  const truoc = useRef<ViecRobot | null>(null); const dau = useRef(true); const hen = useRef<number | undefined>(undefined); const lan = useRef(0);

  // Có đang thấy không: ngoài màn hình hoặc tab ẩn thì mọi hoạt hình dừng (data-dung) và không hẹn giờ.
  useEffect(() => {
    const el = ref.current; if (!el || !bat) return undefined; let trong = false;
    const xet = () => { const h = trong && !document.hidden; el.dataset.dung = h ? '0' : '1'; datHien(h); };
    if (typeof IntersectionObserver === 'undefined') { trong = true; xet(); } else { io ??= new IntersectionObserver((ds) => ds.forEach((x) => thay.get(x.target)?.(x.isIntersecting))); thay.set(el, (c) => { trong = c; xet(); }); io.observe(el); }
    document.addEventListener('visibilitychange', xet);
    return () => { document.removeEventListener('visibilitychange', xet); io?.unobserve(el); thay.delete(el); };
  }, [bat]);

  useEffect(() => {
    if (!hien || !chopMat || giam()) return undefined; let a = 0; let b = 0;
    const lap = () => { a = window.setTimeout(() => { datNhay(true); b = window.setTimeout(() => { datNhay(false); lap(); }, 130); }, 3200 + Math.random() * 2800); }; lap();
    return () => { window.clearTimeout(a); window.clearTimeout(b); datNhay(false); };
  }, [hien, chopMat]);

  useEffect(() => { if (!hien || !choi || !ranh || giam() || !ref.current || window.matchMedia?.('(pointer: coarse)').matches) return undefined; return theoMat(ref.current); }, [hien, choi, ranh]);

  useEffect(() => {
    if (!hien || !choi || !ranh || giam()) return undefined;
    const toi = {}; let a = 0; let b = 0;
    const lap = () => { a = window.setTimeout(() => {
      if (dangDien) { lap(); return; }
      const v = chonViec(truoc.current, document.documentElement.dataset.mua === 'dong'); truoc.current = v; dau.current = false; dangDien = toi; datViec(v);
      b = window.setTimeout(() => { datViec(null); dangDien = null; lap(); }, DAI[v]);
    }, nghiGiua(dau.current)); }; lap();
    return () => { window.clearTimeout(a); window.clearTimeout(b); if (dangDien === toi) dangDien = null; datViec(null); };
  }, [hien, choi, ranh]);

  const bam = useCallback(() => {
    if (!choi || giam()) return; const v: ViecRobot = (lan.current += 1) % 3 === 0 ? 'nhay' : 'nhot';
    window.clearTimeout(hen.current); datViec(v); hen.current = window.setTimeout(() => datViec(null), DAI[v]);
  }, [choi]);
  useEffect(() => () => window.clearTimeout(hen.current), []);
  return { ref, viec, nhay, bam };
}
