'use client';
/**
 * Khoảnh khắc nửa đêm 31/12: một lượt pháo hoa lớn ở các khoảng trống phía trên, chừng 5 giây rồi tự gỡ. Chỗ nổ được dò đúng lúc đó: tâm cách mọi chữ,
 * nút, thẻ ảnh một đoạn bằng bán kính bông pháo, nên pháo to mà không nổ đè lên chữ.
 */
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { matThanh } from '../v2/dieuKhien';
import { chonChoPhao, type ChoPhao, type Hop } from './lichNamMoi';
import s from './canh.module.css';

const DAC = 'a, img, svg, video, canvas, button, input, textarea, iframe, [data-tranh-mua], [data-canh-mua], .cmr';
function docHop(): Hop[] {
  const ra: Hop[] = [], w = window.innerWidth, h = window.innerHeight, them = (b: DOMRect) => { if (b.width > 1 && b.height > 1 && b.right > 0 && b.left < w && b.bottom > 0 && b.top < h && !(b.width > w * 0.9 && b.height > h * 0.6)) ra.push({ x: b.left, y: b.top, w: b.width, h: b.height }); };
  const di = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n = 0;
  for (let t = di.nextNode(); t && n < 2500; t = di.nextNode(), n++) { const e = t.parentElement; if (!t.textContent?.trim() || !e || e.closest('script, style, [data-lop-mua="canh"]')) continue; const g = document.createRange(); g.selectNodeContents(t); for (const b of g.getClientRects()) them(b); }
  for (const e of document.querySelectorAll(DAC)) if (!e.closest('[data-lop-mua]') || e.matches('.cmr, [data-canh-mua]')) them(e.getBoundingClientRect());
  return ra;
}
const MAU = ['#e8487f', '#e59a14', '#2f9fdc', '#7a5cf0', '#22a37c', '#ef6b3a'], T = (n: number) => n.toFixed(1);
/** Một bông: vòng tia ngoài nở ra, vòng hạt trong nở chậm rồi rủ xuống. */
function Bong({ c, i }: { c: ChoPhao; i: number }) {
  const m = MAU[i % 6], m2 = MAU[(i + 2) % 6], tia = Array.from({ length: 20 }, (_, k) => { const a = (k * Math.PI) / 10, d = k % 2 ? 48 : 38; return `M${T(Math.cos(a) * d * 0.5)} ${T(Math.sin(a) * d * 0.5)}L${T(Math.cos(a) * d)} ${T(Math.sin(a) * d)}`; }).join('');
  const tre = { animationDelay: `${c.luc}s` }, tre2 = { animationDelay: `${c.luc + 0.62}s` }, kho = { left: c.x - c.r, top: c.y - c.r, width: c.r * 2, height: c.r * 2 }, ve = { width: c.r * 2, height: c.r * 2, viewBox: '-50 -50 100 100' };
  return <><i className={s.duoiLon} style={{ left: c.x - 2, top: c.y, height: 20, background: m, '--len': `${c.r - 22}px`, ...tre } as React.CSSProperties} /><i className={s.bongLon} style={{ ...kho, ...tre2 }}><svg {...ve}><path d={tia} stroke={m} strokeWidth="1.8" strokeLinecap="round" fill="none" /></svg></i>
    <i className={s.hatLon} style={{ ...kho, ...tre2 }}><svg {...ve}>{Array.from({ length: 14 }, (_, k) => { const a = (k * Math.PI) / 7 + 0.2, d = k % 2 ? 30 : 21; return <circle key={k} cx={T(Math.cos(a) * d)} cy={T(Math.sin(a) * d)} r={k % 2 ? 1.7 : 1.3} fill={k % 2 ? m2 : m} />; })}</svg></i></>;
}
export default function PhaoLon({ het }: { het: () => void }) {
  const [ds, setDs] = useState<ChoPhao[] | null>(null);
  useEffect(() => { setDs(chonChoPhao(docHop(), window.innerWidth, window.innerHeight, matThanh())); const h = setTimeout(het, 5600); return () => clearTimeout(h); }, [het]);
  return ds ? createPortal(<div className={s.troi} aria-hidden="true" data-phao-lon={ds.length}>{ds.map((c, i) => <Bong key={i} c={c} i={i} />)}</div>, document.body) : null;
}
