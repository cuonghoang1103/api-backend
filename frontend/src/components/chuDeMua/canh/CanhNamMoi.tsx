'use client';
/**
 * Năm mới (bản nhỏ): một tấm bảng gỗ đếm ngược dựng ở khoảng trống, hai ống pháo hai bên. Mở trang thì bắn đúng một lượt pháo hoa rồi thôi; bấm bảng thì
 * bắn lại một lượt. Pháo nổ gọn trong khung cảnh, không bay ra chỗ có chữ. Tuyết và CuongMini đội mũ giấy vẫn như ngày đông.
 */
import { useEffect, useState } from 'react';
import type { CanhProps } from './LopCanh';
import { DAI_LUOT, LUOT_PHAO, ONG_X, demNguoc } from './lichNamMoi';
import s from './canh.module.css';

const CHU = { vi: { con: 'ngày nữa', toi: 'Chúc mừng năm mới', sap: 'Sắp tới năm', ban: 'Bắn pháo hoa' }, en: { con: 'days to go', toi: 'Happy New Year', sap: 'Almost', ban: 'Set off fireworks' } } as const;
const Bong = ({ r, mau }: { r: number; mau: string }) => <svg width={r * 2} height={r * 2} viewBox="-20 -20 40 40" aria-hidden="true">{Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6, d = i % 2 ? 18 : 13; return <g key={i} stroke={mau} strokeLinecap="round"><path d={`M${(Math.cos(a) * d * 0.45).toFixed(1)} ${(Math.sin(a) * d * 0.45).toFixed(1)}L${(Math.cos(a) * d).toFixed(1)} ${(Math.sin(a) * d).toFixed(1)}`} strokeWidth={i % 2 ? 1.7 : 1.2} /></g>; })}<circle r="2" fill={mau} /></svg>;
/** Bảng gỗ hai chân và hai ống pháo, đứng yên. */
const BangGo = () => (
  <svg width="300" height="150" viewBox="0 0 300 150" aria-hidden="true">
    {ONG_X.map((x, i) => <g key={x} stroke="#6b1f2a" strokeWidth="1.6" strokeLinejoin="round"><path d={`M${x - 9} 148L${x - 8} 122H${x + 8}L${x + 9} 148Z`} fill={i ? '#3f51b5' : '#d23b4e'} /><path d={`M${x - 8.4} 132H${x + 8.4}M${x - 8.8} 139H${x + 8.8}`} stroke="#ffd766" strokeWidth="2.4" /><path d={`M${x - 11} 148H${x + 11}`} strokeWidth="2.6" strokeLinecap="round" /></g>)}
    <g stroke="#5d3517" strokeWidth="1.8" strokeLinejoin="round"><path d="M104 112L98 148H106L111 112ZM196 112L202 148H194L189 112Z" fill="#a9713a" /><rect x="84" y="60" width="132" height="60" rx="7" fill="#b98048" /><rect x="90" y="66" width="120" height="48" rx="4" fill="#fff8e8" /></g>
    <path d="M96 60.5c12-3 30-3.500 54-3.500s42 .5 54 3.500" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
  </svg>
);
export default function CanhNamMoi({ chay, en, yen }: CanhProps) {
  const t = CHU[en ? 'en' : 'vi'], [d, setD] = useState(() => demNguoc(new Date())), [luot, setLuot] = useState(0), toi = d.toi;
  useEffect(() => { if (!chay) return undefined; let h: ReturnType<typeof setTimeout>; const di = () => { const m = demNguoc(new Date()); setD(m); h = setTimeout(di, yen && !m.toi ? Math.max(m.sau, 60_000) : m.sau); }; di(); return () => clearTimeout(h); }, [chay, yen]);
  // Mở trang một lượt, và đúng lúc sang năm một lượt nữa
  useEffect(() => { if (chay && !yen) setLuot((l) => l || Date.now()); }, [chay, yen]);
  useEffect(() => { if (toi && !yen) setLuot(Date.now()); }, [toi, yen]);
  useEffect(() => { if (!luot) return undefined; const h = setTimeout(() => setLuot(-1), DAI_LUOT); return () => clearTimeout(h); }, [luot]);
  const ngay = !d.toi && !d.so.includes(':');
  return (
    <>
      <span className={s.vat}><BangGo /></span>
      <span className={s.bang}><b className={d.so.includes(':') ? s.gio : undefined}>{d.so}</b><small>{d.toi ? t.toi : ngay ? t.con : `${t.sap} ${d.nam}`}</small></span>
      {luot > 0 && <span key={luot} aria-hidden="true">{LUOT_PHAO.map((p, i) => <span key={i}><i className={s.duoi} style={{ left: ONG_X[p.ong] - 2, bottom: 30, background: p.mau, animationDelay: `${p.luc}s`, '--dx': `${p.x - ONG_X[p.ong]}px`, '--dy': `${p.y - 120}px` } as React.CSSProperties} /><i className={s.bongPhao} style={{ left: p.x - p.r, top: p.y - p.r, animationDelay: `${p.luc + 0.5}s` }}><Bong r={p.r} mau={p.mau} /></i></span>)}</span>}
      <button type="button" className={s.nut} style={{ left: 84, bottom: 28, width: 132, height: 62 }} onClick={() => { if (!yen) setLuot(Date.now()); }} aria-label={`${d.doc[en ? 'en' : 'vi']}. ${t.ban}`} title={t.ban} />
    </>
  );
}
