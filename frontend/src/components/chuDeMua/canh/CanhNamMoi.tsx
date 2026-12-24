'use client';
/**
 * Năm mới: tấm bảng gỗ đếm ngược, CuongMini đứng cạnh ngóng, hai ống pháo hai bên bảng. Mở trang thì bắn đúng một lượt pháo nhỏ rồi thôi; bấm bảng thì bắn
 * lại. Riêng lúc đồng hồ sang năm: một lượt pháo hoa lớn (PhaoLon.tsx), CuongMini nhảy lên reo. Tuyết vẫn như ngày đông.
 * Bản gọn cho điện thoại (đêm 31/12): chỉ dòng đếm ngược và CuongMini.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { CuongMiniRobot } from '@/components/cuongmini/CuongMiniRobot';
import { useNutNoiStore } from '@/components/cuongmini/nutNoiStore';
import type { CanhProps } from './LopCanh';
import { DAI_LUOT, LUOT_PHAO, ONG_X, demNguoc } from './lichNamMoi';
import PhaoLon from './PhaoLon';
import s from './canh.module.css';

const CHU = { vi: { con: 'ngày nữa', toi: 'Chúc mừng năm mới', sap: 'Sắp tới năm', ban: 'Bắn pháo hoa', hoi: 'Hỏi CuongMini' }, en: { con: 'days to go', toi: 'Happy New Year', sap: 'Almost', ban: 'Set off fireworks', hoi: 'Ask CuongMini' } } as const;
const Bong = ({ r, mau }: { r: number; mau: string }) => <svg width={r * 2} height={r * 2} viewBox="-20 -20 40 40" aria-hidden="true">{Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6, d = i % 2 ? 18 : 13; return <path key={i} d={`M${(Math.cos(a) * d * 0.45).toFixed(1)} ${(Math.sin(a) * d * 0.45).toFixed(1)}L${(Math.cos(a) * d).toFixed(1)} ${(Math.sin(a) * d).toFixed(1)}`} stroke={mau} strokeLinecap="round" strokeWidth={i % 2 ? 1.7 : 1.2} />; })}<circle r="2" fill={mau} /></svg>;
/** Bảng gỗ hai chân và hai ống pháo, đứng yên. */
const BangGo = () => (
  <svg width="300" height="150" viewBox="0 0 300 150" aria-hidden="true">
    {ONG_X.map((x, i) => <g key={x} stroke="#6b1f2a" strokeWidth="1.6" strokeLinejoin="round"><path d={`M${x - 9} 148L${x - 8} 122H${x + 8}L${x + 9} 148Z`} fill={i ? '#3f51b5' : '#d23b4e'} /><path d={`M${x - 8.4} 132H${x + 8.4}M${x - 8.8} 139H${x + 8.8}`} stroke="#ffd766" strokeWidth="2.4" /><path d={`M${x - 11} 148H${x + 11}`} strokeWidth="2.6" strokeLinecap="round" /></g>)}
    <g stroke="#5d3517" strokeWidth="1.8" strokeLinejoin="round"><path d="M104 112L98 148H106L111 112ZM196 112L202 148H194L189 112Z" fill="#a9713a" /><rect x="84" y="60" width="132" height="60" rx="7" fill="#b98048" /><rect x="90" y="66" width="120" height="48" rx="4" fill="#fff8e8" /></g>
    <path d="M96 60.500c12-3 30-3.500 54-3.500s42 .5 54 3.500" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
  </svg>
);
export default function CanhNamMoi({ bo, chay, en, yen }: CanhProps) {
  const t = CHU[en ? 'en' : 'vi'], mo = useNutNoiStore((x) => x.mo), gon = bo === 1, [d, setD] = useState(() => demNguoc(new Date())), [luot, setLuot] = useState(0), [reo, setReo] = useState(false), toiTruoc = useRef(d.toi);
  useEffect(() => { if (!chay) return undefined; let h: ReturnType<typeof setTimeout>; const di = () => { const m = demNguoc(new Date()); setD(m); h = setTimeout(di, m.sau); }; di(); return () => clearTimeout(h); }, [chay]);
  // Mở trang một lượt nhỏ. Đồng hồ sang năm ngay trước mắt (không phải mở lại tab lúc sáng) thì một lượt lớn.
  useEffect(() => { if (chay && !yen && !gon) setLuot((l) => l || Date.now()); }, [chay, yen, gon]);
  useEffect(() => { if (d.toi && !toiTruoc.current && !yen) { const n = new Date(); if (n.getDate() === 1 && n.getHours() === 0 && n.getMinutes() === 0) setReo(true); } toiTruoc.current = d.toi; }, [d.toi, yen]);
  useEffect(() => { if (!luot) return undefined; const h = setTimeout(() => setLuot(-1), DAI_LUOT); return () => clearTimeout(h); }, [luot]);
  const het = useCallback(() => setReo(false), []), gio = d.so.includes(':'), co = gon ? 66 : 104, trai = gon ? 132 : 254;
  return (
    <>
      {gon ? <span className={`${s.bang} ${s.bangGon}`}><b className={gio ? s.gio : undefined}>{d.so}</b><small>{d.toi ? t.toi : gio ? `${t.sap} ${d.nam}` : t.con}</small></span>
        : <><span className={s.vat}><BangGo /></span><span className={s.bang}><b className={gio ? s.gio : undefined}>{d.so}</b><small>{d.toi ? t.toi : gio ? `${t.sap} ${d.nam}` : t.con}</small></span></>}
      <span className={s.vat} style={{ left: trai, bottom: -2, width: co, height: Math.round(co * 0.98) }}><span className={s.lat} style={reo || d.toi ? undefined : { transform: 'scaleX(-1)' }}><CuongMiniRobot size={co} {...(reo ? { mood: 'mung' as const } : d.toi ? { mood: 'thuong' as const } : { dang: 'xem' as const, khung: 0 })} choi={false} tinh={yen} /></span></span>
      {luot > 0 && !gon && <span key={luot} aria-hidden="true">{LUOT_PHAO.map((p, i) => <span key={i}><i className={s.duoi} style={{ left: ONG_X[p.ong] - 2, bottom: 30, background: p.mau, animationDelay: `${p.luc}s`, '--dx': `${p.x - ONG_X[p.ong]}px`, '--dy': `${p.y - 120}px` } as React.CSSProperties} /><i className={s.bongPhao} style={{ left: p.x - p.r, top: p.y - p.r, animationDelay: `${p.luc + 0.5}s` }}><Bong r={p.r} mau={p.mau} /></i></span>)}</span>}
      {reo && <PhaoLon het={het} />}
      {!gon && <button type="button" className={s.nut} style={{ left: 84, bottom: 28, width: 132, height: 62 }} onClick={() => { if (!yen) setLuot(Date.now()); }} aria-label={`${d.doc[en ? 'en' : 'vi']}. ${t.ban}`} title={t.ban} />}
      <button type="button" className={s.nut} style={{ left: trai + 6, bottom: 0, width: co - 12, height: co - 6 }} onClick={mo} aria-label={t.hoi} title={t.hoi} />
    </>
  );
}
