/**
 * Con robot có khớp: vẽ một dáng (dang.ts) và chuyển mềm sang dáng kế tiếp. Chỉ một svg. Lúc chuyển dáng thì ghi thẳng vài thuộc tính (tay, chân, đầu, thân)
 * khoảng 25 lần một giây, không qua React; đứng yên thì không có vòng lặp nào. Đang cuộn trang thì dừng lại, cuộn xong đi tiếp.
 */
import { useLayoutEffect, useEffect, useMemo, useRef, type ReactNode } from 'react';
import { canhTay, ongChan, tron, type Dang, type The, type Vat } from './dang';
import { DoCo, DoDau, type CamDo, type DoRobot } from './doDoi';
import { dangCuon } from './giacQuan';
import { MatRobot, MiengRobot, NgucRobot, TaiNghe, VAT } from './hinhRobot';

const useVe = typeof window === 'undefined' ? useEffect : useLayoutEffect; const n = (v: number) => Math.round(v * 100) / 100;
/** Mọi thuộc tính của một tư thế. */
function thuoc(t: The): Record<string, string> {
  const T = canhTay(t, 'T'); const P = canhTay(t, 'P'); const q = t.q; const hep = 1 - Math.abs(q) * 0.09; const giua = [(t.tT[0] + t.tP[0]) / 2, (t.tT[1] + t.tP[1]) / 2]; const cao = Math.max(0, -t.y);
  return {
    bong: `translate(${n(84 + t.x * 0.6)} 158.5) scale(${n(1 - cao * 0.018)} 1)`, than: `translate(${n(t.x)} ${n(t.y)}) rotate(${n(t.r)} 84 150) translate(0 150) scale(1 ${n(t.s)}) translate(0 -150)`,
    nguc: `translate(${n(84 + q * 13)} 0) scale(${n(hep)} 1) translate(-84 0)`, dau: `translate(${n(t.hx)} ${n(t.hy)}) rotate(${n(t.hr)} 84 104)`,
    man: `translate(${n(84 + q * 13)} 0) scale(${n(1 - Math.abs(q) * 0.15)} 1) translate(-84 0)`, mat: `translate(${n(q * 8 + t.lx)} ${n(t.ly)})`, do: `translate(${n(q * 3)} 0)`,
    tT: T.d, tP: P.d, oT: ongChan(t, 'T'), oP: ongChan(t, 'P'), hT: `translate(${n(t.tT[0])} ${n(t.tT[1])})`, hP: `translate(${n(t.tP[0])} ${n(t.tP[1])})`, giua: `translate(${n(giua[0])} ${n(giua[1])})`,
    cT: `translate(${n(t.cT[0])} ${n(t.cT[1])}) rotate(${n(t.cT[2])})`, cP: `translate(${n(t.cP[0])} ${n(t.cP[1])}) rotate(${n(t.cP[2])})`,
  };
}
const DUONG = new Set(['tT', 'tP', 'oT', 'oP']);
const muot = (k: number) => (k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2); const nhanh = (k: number) => 1 - (1 - k) ** 2;

export function RobotKhop({ d, net = d, ms, u, mac, tinh, phu, cam, dem = 0 }: {
  d: Dang; /** nét mặt đang hiện, khác `d` khi chớp mắt: đổi mắt không làm lại chuyển động */ net?: Dang; /** thời gian chuyển sang dáng này; 0 = đổi ngay */ ms: number; u: string; mac: DoRobot | null; /** vẽ một lần, không chuyển động */ tinh: boolean;
  /** phủ lên thân lúc ngủ theo mùa */ phu?: ReactNode; /** đồ cầm tay của mùa */ cam?: CamDo; /** bước của đèn ngực */ dem?: number;
}) {
  const svg = useRef<SVGSVGElement>(null); const nay = useRef<The>(d); const dau = useRef<Record<string, string> | null>(null); const luu = dau.current ?? (dau.current = thuoc(d)); const A = tinh ? thuoc(d) : luu;
  useVe(() => {
    const goc = svg.current; if (!goc || tinh) return undefined;
    const ds = [...goc.querySelectorAll<SVGElement>('[data-k]')].map((e) => [e, e.dataset.k as string] as const);
    const ghi = (t: The) => { nay.current = t; const a = thuoc(t); for (const [e, k] of ds) e.setAttribute(DUONG.has(k) ? 'd' : 'transform', a[k]); };
    const tu = nay.current; if (ms <= 0) { ghi(d); return undefined; } ghi(tu);
    let raf = 0; let dauLuc = 0; let truoc = 0; const nhip = ms > 900 ? 80 : 36; const f = ms < 260 ? nhanh : muot;
    const lap = (luc: number) => {
      if (dangCuon()) { dauLuc = dauLuc ? dauLuc + (truoc ? luc - truoc : 0) : 0; truoc = luc; raf = requestAnimationFrame(lap); return; }
      if (!dauLuc) dauLuc = luc; const k = Math.min(1, (luc - dauLuc) / ms); if (k < 1 && luc - truoc < nhip) { raf = requestAnimationFrame(lap); return; }
      truoc = luc; ghi(k >= 1 ? d : tron(tu, d, f(k))); if (k < 1) raf = requestAnimationFrame(lap);
    };
    raf = requestAnimationFrame(lap); return () => cancelAnimationFrame(raf);
  }, [d, ms, tinh, mac, cam]);

  const lung = !!d.lung; const T = (b: 'T' | 'P') => <><path data-k={`t${b}`} d={A[`t${b}`]} stroke="#3d489f" strokeOpacity=".5" strokeWidth="19.5" strokeLinecap="round" fill="none" /><path data-k={`t${b}`} d={A[`t${b}`]} stroke="var(--cmr-tay)" strokeWidth="16.5" strokeLinecap="round" fill="none" /><circle data-k={`h${b}`} transform={A[`h${b}`]} r="9" fill="var(--cmr-body-light)" /></>;
  const sau = d.sau ?? ''; const chan = (b: 'T' | 'P') => (d.ngoi ? <g key={b} data-k={`c${b}`} transform={A[`c${b}`]}><ellipse cx={b === 'T' ? -11 : 11} cy="6" rx="14" ry="9.6" fill="var(--cmr-body-light)" /></g> : <g key={b}><path data-k={`o${b}`} d={A[`o${b}`]} stroke="var(--cmr-tay)" strokeWidth="16" strokeLinecap="round" /><g data-k={`c${b}`} transform={A[`c${b}`]}><rect x="-10" y="-8" width="20" height="19" rx="9" fill="var(--cmr-body-light)" />{d.luoi && <path d="M-7 11 V15 M7 11 V15 M-15 16 H13 Q18 16 17.5 11" stroke="#8fa3d8" strokeWidth="4" strokeLinecap="round" fill="none" />}</g></g>);
  const haiChan = d.q > 0 ? [chan('P'), chan('T')] : [chan('T'), chan('P')]; const neo = (v: Vat) => (v.neo === 'dat' ? null : v.neo === 'giua' ? 'giua' : `h${v.neo}`);
  const vat = (truoc: boolean) => (d.vat ?? []).filter((v) => !!v.truoc === truoc && VAT[v.ten]).map((v) => { const k = neo(v); const trong = v.x || v.y || v.r ? <g transform={`translate(${v.x ?? 0} ${v.y ?? 0}) rotate(${v.r ?? 0})`}>{VAT[v.ten]}</g> : VAT[v.ten]; return k ? <g key={v.ten + v.neo} data-k={k} transform={A[k]}>{trong}</g> : <g key={v.ten}>{trong}</g>; });
  const g = useMemo(() => (
    <defs>
      <linearGradient id={`${u}may`} x1="60" y1="8" x2="104" y2="112" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#b6c2ff" /><stop offset=".5" stopColor="#8f9ff7" /><stop offset="1" stopColor="#7384ef" /></linearGradient>
      <linearGradient id={`${u}man`} x1="60" y1="47" x2="100" y2="104" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#262f5e" /><stop offset="1" stopColor="#141937" /></linearGradient>
      <linearGradient id={`${u}than`} x1="70" y1="100" x2="98" y2="142" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#7c8cf6" /><stop offset="1" stopColor="#5a6ae4" /></linearGradient>
    </defs>), [u]);
  return (
    <svg ref={svg} viewBox="0 0 168 165" focusable="false" aria-hidden>
      {g}
      <ellipse data-k="bong" transform={A.bong} rx="33" ry="4.6" fill="var(--cmr-outline)" opacity=".24" />
      {sau.includes('T') && T('T')}{sau.includes('P') && T('P')}
      {!d.ngoi && haiChan}
      <g data-k="than" transform={A.than}>
        <rect x="50" y="101" width="68" height="42" rx="19" fill={`url(#${u}than)`} />
        {!lung && <g data-k="nguc" transform={A.nguc}><rect x="61.5" y="110.5" width="45" height="21.5" rx="8.6" fill="#161b3a" /><NgucRobot k={d.nguc} dem={dem} /></g>}
        {lung && <><rect x="68" y="112" width="32" height="20" rx="7" fill="#4a59cf" /><path d="M76 119 h16 M76 125 h16" stroke="#8f9ff7" strokeWidth="2.6" strokeLinecap="round" /></>}
        <DoCo d={mac} lung={lung} tayCo={!!cam} />
      </g>
      {d.ngoi && haiChan}{phu}
      <g data-k="than" transform={A.than}><g data-k="dau" transform={A.dau}>
        <g fill={`url(#${u}may)`}><circle cx="50" cy="55" r="25" /><circle cx="84" cy="39" r="31" /><circle cx="118" cy="55" r="25" /><rect x="25" y="46" width="118" height="65" rx="31" /></g>
        <path d="M34 50 Q38 37 51 35.4 Q55 24 66 18.6" stroke="#dfe5ff" strokeWidth="5.4" strokeLinecap="round" fill="none" opacity=".75" />
        {lung && <rect x="39" y="50" width="90" height="51" rx="23" fill="none" stroke="#6676e6" strokeWidth="3" opacity=".4" />}
        {!lung && <g data-k="man" transform={A.man}><rect x="35.5" y="46.5" width="97" height="58" rx="25" fill={`url(#${u}man)`} stroke="var(--cmr-outline)" strokeWidth="3" /><ellipse cx="48.5" cy="90.5" rx="6.4" ry="3.8" fill="#ff9db5" opacity=".3" /><ellipse cx="119.5" cy="90.5" rx="6.4" ry="3.8" fill="#ff9db5" opacity=".3" /><g data-k="mat" transform={A.mat}><g data-nhin=""><MatRobot k={net.mat} /></g></g><MiengRobot k={d.mieng} /></g>}
        <g data-k="do" transform={A.do}><DoDau d={mac} u={u} lung={lung} /></g>{d.vat?.some((v) => v.ten === 'taiNghe') && <TaiNghe />}
      </g></g>
      {vat(false)}{cam && <g data-k={cam.neo === 'P' ? 'hP' : 'giua'} transform={A[cam.neo === 'P' ? 'hP' : 'giua']}>{cam.ve}</g>}
      {!sau.includes('T') && T('T')}{!sau.includes('P') && T('P')}
      {vat(true)}
    </svg>
  );
}
