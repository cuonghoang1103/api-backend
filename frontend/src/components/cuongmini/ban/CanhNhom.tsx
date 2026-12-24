'use client';
/** Cảnh vài bạn chơi cùng nhau: đập tay, ném tuyết qua lại, sưởi lửa, nhảy theo nhạc. Diễn một lượt rồi gọi `xong`. */
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties } from 'react';
import { layGiam, ngheGiam } from '../kichBan';
import { BanNho } from './BanNho';
import { canhNhom, type Canh, type DoCanh, type TroNhom } from './troNhom';
import type { AiDienVien } from './daBan';
import './canhNhom.css';

const Lua = ({ d }: { d: [string, string, string] }) => <svg viewBox="-40 -70 80 74" width="80" height="74"><path d="M-26 -2 L24 -12 M26 -2 L-24 -12" stroke="#7a4a2e" strokeWidth="9" strokeLinecap="round" />{d.map((x, i) => <path key={i} d={x} fill={['#f0703a', '#f9b43a', '#ffe9a0'][i]} />)}</svg>;
const LUA: Array<[string, string, string]> = [['M-20 -12 C-30 -34 -8 -40 -8 -64 C10 -52 26 -36 20 -12 z', 'M-12 -12 C-18 -28 -4 -32 -2 -48 C8 -38 16 -26 12 -12 z', 'M-6 -12 C-9 -22 0 -24 1 -33 C6 -27 9 -20 6 -12 z'], ['M-20 -12 C-24 -38 0 -38 6 -66 C14 -50 30 -34 20 -12 z', 'M-12 -12 C-14 -30 0 -32 5 -50 C10 -38 18 -28 12 -12 z', 'M-6 -12 C-7 -24 1 -25 4 -35 C7 -27 9 -20 6 -12 z']];
function Do({ d, k }: { d: DoCanh; k: number }) {
  const o: CSSProperties = { transform: `translate(${d.x * k}px, ${d.y * k}px) scale(${k})` };
  if (d.ten === 'lua') return <span className="cmb-do cmb-lua" style={o}>{LUA.map((x, i) => <i key={i} style={{ transform: 'translate(-40px, -70px)' }}><Lua d={x} /></i>)}</span>;
  if (d.ten === 'cau') return <span className="cmb-do" style={o}><span className="cmb-ngang" style={{ '--cmb-x': `${(d.toi?.[0] ?? d.x) - d.x}px` } as CSSProperties}><span className="cmb-doc" style={{ '--cmb-dinh': '-34px', '--cmb-y': `${(d.toi?.[1] ?? d.y) - d.y}px` } as CSSProperties}><svg viewBox="-12 -12 24 24" width="24" height="24" style={{ margin: -12 }}><circle r="10" fill="#fff" stroke="#8dbdf0" strokeWidth="1.8" /></svg></span></span></span>;
  if (d.ten === 'not') return <span className="cmb-do" style={o}><span className="cmb-not" style={{ display: 'block' }}><svg viewBox="-14 -26 34 34" width="34" height="34"><path d="M-2 0 V-20 L14 -24 V-4" stroke="var(--cmr-z, #8f9ff7)" strokeWidth="3.6" fill="none" strokeLinejoin="round" /><circle cx="-6" cy="0" r="5" fill="#8f9ff7" /><circle cx="10" cy="-4" r="5" fill="#8f9ff7" /></svg></span></span>;
  return <span className="cmb-do" style={o}><span className="cmb-sang" style={{ display: 'block', width: 0, height: 0 }}><svg viewBox="-26 -26 52 52" width="52" height="52" style={{ margin: -26 }}><path d="M0 -24 V-12 M0 24 V12 M-24 0 H-12 M24 0 H12 M-17 -17 L-9 -9 M17 -17 L9 -9 M-17 17 L-9 9 M17 17 L9 9" stroke="#ffc548" strokeWidth="4.4" strokeLinecap="round" /></svg></span></span>;
}

/** Lớp đồ vật của một cảnh (ngôi sao, quả cầu, nốt nhạc): tự hiện, tự biến theo giờ. Dùng chung cho cảnh khách ghé và làng pixel. `boLua`: nơi đã có đống lửa thật. */
export function LopDo({ c, k, boLua = false }: { c: Canh; k: number; boLua?: boolean }) {
  const [hien, datHien] = useState<readonly number[]>([]);
  useEffect(() => { datHien([]); const hs = c.do.flatMap((d, i) => (d.ten === 'lua' ? [] : [window.setTimeout(() => datHien((x) => [...x, i]), d.tu), window.setTimeout(() => datHien((x) => x.filter((y) => y !== i)), d.tu + d.dai)])); return () => hs.forEach((h) => window.clearTimeout(h)); }, [c]);
  return <>{c.do.map((d, i) => ((d.ten === 'lua' ? !boLua : hien.includes(i)) ? <Do key={i} d={d} k={k} /> : null))}</>;
}

export function CanhNhom({ tro, ai, size = 96, xong, tinh = false, title }: { tro: TroNhom; /** từ trái sang phải */ ai: readonly AiDienVien[]; size?: number; xong?: () => void; tinh?: boolean; title?: string }) {
  const c = useMemo(() => canhNhom(tro, ai.length), [tro, ai.length]); const k = size / 168; const [hien, datHien] = useState<readonly number[]>([]); const giam = useSyncExternalStore(ngheGiam, layGiam, () => false); const goi = useRef(xong); goi.current = xong; const yen = tinh || giam;
  useEffect(() => { datHien([]); if (yen) { if (!giam || tinh) return undefined; const h = window.setTimeout(() => goi.current?.(), 6000); return () => window.clearTimeout(h); }
    const hs = c.do.flatMap((d, i) => [window.setTimeout(() => datHien((x) => [...x, i]), d.tu), window.setTimeout(() => datHien((x) => x.filter((y) => y !== i)), d.tu + d.dai)]); hs.push(window.setTimeout(() => goi.current?.(), c.dai)); return () => hs.forEach((h) => window.clearTimeout(h)); }, [c, yen, giam, tinh]);
  return (
    <span className="cmb-canh" style={{ width: c.rong * k, height: size * 0.98 }} role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      {c.do.map((d, i) => (d.ten === 'lua' ? <Do key={i} d={d} k={k} /> : null))}
      {c.cho.map((p, i) => { const a = ai[i]; return a ? <span key={i} style={{ transform: `translateX(${p.x * k}px)${p.lat ? ' scaleX(-1)' : ''}` }}><BanNho ai={a} size={size} kichBan={p.ds} lan={0} tinh={tinh} /></span> : null; })}
      {c.do.map((d, i) => (d.ten !== 'lua' && hien.includes(i) ? <Do key={i} d={d} k={k} /> : null))}
    </span>
  );
}
