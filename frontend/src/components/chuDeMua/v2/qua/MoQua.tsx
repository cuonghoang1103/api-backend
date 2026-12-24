'use client';
/** Phần chỉ tải khi có quà trong tay: màn trời, pháo hoa, thiệp chúc. Thiệp là hộp thoại nhỏ không khoá trang: Esc, dấu x, hoặc bấm ra ngoài để cất. */
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import Link from 'next/link';
import type { LoiChuc } from './loiChuc';
import { banPhaoHoa } from './phaoHoa';
import s from './quaNoel.module.css';

/** Tranh đầu thiệp: cành thông, ba quả châu, tuyết. */
const Tranh = () => (
  <svg className={s.tranh} viewBox="0 0 372 116" aria-hidden="true">
    <path d="M0 10 a10 10 0 0 1 10 -10 H362 a10 10 0 0 1 10 10 V96 Q300 116 226 104 T92 106 Q40 112 0 98z" fill="#24304f" />
    {([[34, 62, 1.6], [70, 88, 1.2], [112, 70, 1.8], [158, 90, 1.3], [206, 76, 1.6], [252, 92, 1.2], [300, 74, 1.7], [338, 88, 1.3], [22, 86, 1.1], [186, 60, 1.1], [274, 62, 1.1], [352, 58, 1.4]] as const).map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill="#fff" opacity=".8" />)}
    <path d="M-4 12 C70 34 130 30 186 14 C242 30 302 34 376 12" stroke="#5b4634" strokeWidth="3" fill="none" />
    <path d={Array.from({ length: 47 }, (_, i) => { const x = i * 8 + 2, u = Math.abs(x - 186) / 186, y = 14 + Math.sin(u * Math.PI) * 14 - u * 1.5, h = 11 + ((i * 7) % 5); return `M${x} ${y.toFixed(1)} l-4 ${-h * 0.62} M${x} ${y.toFixed(1)} l5 ${-h * 0.5} M${x} ${y.toFixed(1)} l-5 ${h} M${x} ${y.toFixed(1)} l1 ${h + 2} M${x} ${y.toFixed(1)} l6 ${h * 0.8}`; }).join('')} stroke="#3f9a6a" strokeWidth="2.2" strokeLinecap="round" fill="none" />
    {([[84, 30, 52, 11, '#e5405e', '#ff8b9d'], [186, 18, 44, 13, '#ffd166', '#fff0c2'], [288, 30, 56, 11, '#7f91f5', '#c3ccff']] as const).map(([x, y0, y, r, m, sang]) => <g key={x}><path d={`M${x} ${y0} V${y - r}`} stroke="#e8dcc0" strokeWidth="1.4" /><rect x={x - 3.5} y={y - r - 3} width="7" height="5" rx="1.4" fill="#d9b25a" /><circle cx={x} cy={y} r={r} fill={m} /><path d={`M${x - r * 0.56} ${y - r * 0.1} a${r * 0.6} ${r * 0.6} 0 0 1 ${r * 0.5} ${-r * 0.5}`} stroke={sang} strokeWidth="2.4" strokeLinecap="round" fill="none" /></g>)}
  </svg>
);

export default function MoQua({ x, y, tren, loi, en, toi, giam, dong }: { /** chỗ hộp quà, toạ độ màn */ x: number; y: number; /** đỉnh đầu CuongMini: thiệp treo phía trên, không che nó */ tren: number; loi: LoiChuc; en: boolean; toi: boolean; /** giảm chuyển động: chỉ có thiệp */ giam: boolean; dong: () => void }) {
  const [sang, setSang] = useState(false), [thiep, setThiep] = useState(giam), ref = useRef<HTMLDivElement>(null), dongRef = useRef(dong), dangDong = useRef(false); dongRef.current = dong;
  const cat = useCallback(() => {
    if (dangDong.current) return; dangDong.current = true; setSang(false); const e = ref.current;
    if (!e || giam) { dongRef.current(); return; } const a = e.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(10px) scale(.96)' }], { duration: 170, easing: 'ease-in', fill: 'forwards' }); a.onfinish = () => dongRef.current(); window.setTimeout(() => dongRef.current(), 400);
  }, [giam]);
  useEffect(() => {
    if (giam) return undefined; const r = requestAnimationFrame(() => setSang(true)), dung = banPhaoHoa({ x, y, toi, xong: () => undefined }), a = window.setTimeout(() => setThiep(true), 3150), b = window.setTimeout(() => setSang(false), 3700);
    return () => { cancelAnimationFrame(r); window.clearTimeout(a); window.clearTimeout(b); dung(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- bắn một lần lúc mở
  }, []);
  /* Treo ngay trên đầu CuongMini; không đủ chỗ (màn thấp, điện thoại xoay ngang) thì ra giữa màn. */
  useLayoutEffect(() => {
    const e = ref.current; if (!thiep || !e) return undefined; const dat = () => { const w = e.offsetWidth, h = e.offsetHeight, W = window.innerWidth, H = window.innerHeight, t = tren - h - 14; e.style.left = `${Math.round(Math.max(16, Math.min(W - w - 16, x - w / 2)))}px`; e.style.top = `${Math.round(t >= 70 ? t : Math.max(12, (H - h) / 2))}px`; }; dat();
    window.addEventListener('resize', dat); return () => window.removeEventListener('resize', dat);
  }, [thiep, x, tren]);
  useEffect(() => {
    const e = ref.current; if (!thiep || !e) return undefined; e.focus({ preventScroll: true });
    if (!giam) { const o = e.getBoundingClientRect(), dx = x - (o.left + o.width / 2), dy = y - (o.top + o.height / 2); e.animate([{ opacity: 0, transform: `translate(${dx}px, ${dy}px) scale(.12) rotate(-14deg)` }, { opacity: 1, offset: 0.35 }, { transform: 'translate(0, -6px) scale(1.02) rotate(.6deg)', offset: 0.8 }, { opacity: 1, transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.2, .75, .3, 1)' }); }
    const ngoai = (v: PointerEvent) => { if (!e.contains(v.target as Node)) cat(); }; const h = window.setTimeout(() => window.addEventListener('pointerdown', ngoai), 700); return () => { window.clearTimeout(h); window.removeEventListener('pointerdown', ngoai); };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- chỗ xuất phát lấy một lần
  }, [thiep, cat]);
  useEffect(() => { const f = (v: KeyboardEvent) => { if (v.key === 'Escape') { v.stopPropagation(); cat(); } }; window.addEventListener('keydown', f, true); return () => window.removeEventListener('keydown', f, true); }, [cat]);
  const k = en ? 1 : 0, bk = `${Math.round(x)}px ${Math.round(y - 14)}px`;
  return createPortal(<>
    {!giam && <div className={s.troi} data-hien={sang || undefined} aria-hidden="true" style={{ background: `radial-gradient(circle at ${bk}, rgba(9,12,38,${toi ? 0 : 0.1}) 30px, rgba(9,12,38,${toi ? 0.2 : 0.36}) 110px, rgba(9,12,38,${toi ? 0.5 : 0.7}) 260px)` }} />}
    {thiep && <div className={s.phong}><div ref={ref} className={s.thiep} role="dialog" aria-label={en ? 'A Christmas card from CuongMini' : 'Thiệp Giáng sinh của CuongMini'} aria-describedby="qn-loi" tabIndex={-1} data-thiep-noel="">
      <Tranh /><p id="qn-loi" className={s.chu}>{loi.chu[k]}</p><p className={s.ky}>{en ? 'From CuongMini' : 'CuongMini gửi bạn'}</p>
      {loi.di && <Link href={loi.di.href} className={s.di2} prefetch={false}>{loi.di.nhan[k]}</Link>}
      <button type="button" className={s.dong} onClick={cat} aria-label={en ? 'Close the card' : 'Cất thiệp'} title={en ? 'Close (Esc)' : 'Cất thiệp (Esc)'} style={{ color: '#dfe4f7' }}><X size={18} aria-hidden /></button>
    </div></div>}
  </>, document.body);
}
