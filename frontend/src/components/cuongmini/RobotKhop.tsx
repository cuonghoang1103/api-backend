/**
 * Con robot có khớp: vẽ một dáng (dang.ts) và chuyển mềm sang dáng kế tiếp. Chỉ một svg. Lúc chuyển dáng thì ghi thẳng vài thuộc tính (tay, chân, đầu, thân)
 * 12 lần một giây ở cỡ nhỏ, 25 lần ở cỡ lớn, không qua React; đứng yên thì không có vòng lặp nào. Đang cuộn trang thì dừng lại, cuộn xong đi tiếp.
 */
import { Fragment, useLayoutEffect, useEffect, useMemo, useRef, type CSSProperties, type ReactNode } from 'react';
import { VAI_TRONG, canhTay, ongChan, tron, type Dang, type KieuMat, type The, type Vat } from './dang';
import { DoCo, DoDau, type CamDo, type DoRobot } from './doDoi';
import { dangCuon } from './giacQuan';
import { toiVach } from './kichBan';
import { MatRobot, MiengRobot, NAM, NgucRobot, TaiNghe, VAT } from './hinhRobot';
import { NHIP_NAC } from './luatMuot';
import { baoKhung, docNac } from './mucMay';

const useVe = typeof window === 'undefined' ? useEffect : useLayoutEffect; const n = (v: number) => Math.round(v * 100) / 100;
/** Mọi thuộc tính của một tư thế. */
/** Màu cánh tay chuyển từ màu thân ở vai ra màu bàn tay, viền tan dần về phía vai: vai liền một khối với thân, không còn vòng tròn dán lên ngực. */
const huongMau = ({ vai: [a, b], tay: [c, e] }: ReturnType<typeof canhTay>) => { const x = c - a; const y = e - b; const l = Math.hypot(x, y) || 1; const k = Math.max(30, l) / l; return `matrix(${n(x * k)} ${n(y * k)} ${n(-y * k)} ${n(x * k)} ${n(a)} ${n(b)})`; };
function thuoc(t: The, lien = false): Record<string, string> {
  const T = canhTay(t, 'T', lien ? VAI_TRONG : 0); const P = canhTay(t, 'P', lien ? VAI_TRONG : 0); const q = t.q; const hep = 1 - Math.abs(q) * 0.09; const giua = [(t.tT[0] + t.tP[0]) / 2, (t.tT[1] + t.tP[1]) / 2]; const cao = Math.max(0, -t.y);
  return {
    bong: `translate(${n(84 + t.x * 0.6)} 158.5) scale(${n(1 - cao * 0.018)} 1)`, than: `translate(${n(t.x)} ${n(t.y)}) rotate(${n(t.r)} 84 150) translate(0 150) scale(1 ${n(t.s)}) translate(0 -150)`,
    nguc: `translate(${n(84 + q * 13)} 0) scale(${n(hep)} 1) translate(-84 0)`, dau: `translate(${n(t.hx)} ${n(t.hy)}) rotate(${n(t.hr)} 84 104)`,
    man: `translate(${n(84 + q * 13)} 0) scale(${n(1 - Math.abs(q) * 0.15)} 1) translate(-84 0)`, mat: `translate(${n(q * 8 + t.lx)} ${n(t.ly)})`, do: `translate(${n(q * 3)} 0)`,
    tT: T.d, tP: P.d, ...(lien && { mauT: huongMau(T), mauP: huongMau(P) }), oT: ongChan(t, 'T'), oP: ongChan(t, 'P'), hT: `translate(${n(t.tT[0])} ${n(t.tT[1])})`, hP: `translate(${n(t.tP[0])} ${n(t.tP[1])})`, giua: `translate(${n(giua[0])} ${n(giua[1])})`,
    cT: `translate(${n(t.cT[0])} ${n(t.cT[1])}) rotate(${n(t.cT[2])})`, cP: `translate(${n(t.cP[0])} ${n(t.cP[1])}) rotate(${n(t.cP[2])})`, xich: `translate(${n(t.x * 0.8)} ${n(Math.min(0, t.y))})`,
  };
}
const DUONG = new Set(['tT', 'tP', 'oT', 'oP']);
const muot = (k: number) => (k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2); const nhanh = (k: number) => 1 - (1 - k) ** 2;

/** "Lớp da" cho các bạn ở làng: cùng xương, cùng tư thế, hình riêng. Bỏ trống = CuongMini. Bản vẽ ở ban/daBan.tsx, chỉ tải khi cần. */
export interface Da {
  mau: CSSProperties; dinhNghia: (u: string) => ReactNode; than: (u: string) => ReactNode; dau: (u: string, khongMu: boolean) => ReactNode; /** nền mặt, dời theo hướng quay */ man?: (u: string) => ReactNode;
  mat: (k: KieuMat) => ReactNode; /** vẽ đè lên mắt: gọng kính */ kinh?: ReactNode; /** đặt mắt, miệng vào chỗ của bạn này */ oMat?: string; oMieng?: string; mauMieng?: string; lung?: (u: string) => ReactNode;
  chan: 'chan' | 'xich' | 'khong'; mauChan?: string; xich?: ReactNode; /** vẽ sau lưng */ sau?: ReactNode; tay?: number; vien?: string; vat?: Record<string, ReactNode>;
}

export function RobotKhop({ d, net = d, ms, u, mac, tinh, phu, cam, dem = 0, da, nho = false, vach }: {
  da?: Da; /** hiện ở cỡ nhỏ (góc trang): 11 khung một giây là đủ, nhẹ máy gần một nửa */ nho?: boolean; /** cảnh có nhiều thứ cùng động thì đưa đồng hồ chung vào (chuDeMua/v2/qua/nhipCanh.ts). Hàm phải giữ nguyên giữa các lần vẽ */ vach?: (dai: number) => number;
  d: Dang; /** nét mặt đang hiện, khác `d` khi chớp mắt hoặc nhép miệng: đổi mặt không làm lại chuyển động */ net?: Dang; /** thời gian chuyển sang dáng này; 0 = đổi ngay */ ms: number; u: string; mac: DoRobot | null; /** vẽ một lần, không chuyển động */ tinh: boolean;
  /** phủ lên thân lúc ngủ theo mùa */ phu?: ReactNode; /** đồ cầm tay của mùa */ cam?: CamDo; /** bước của đèn ngực */ dem?: number;
}) {
  const svg = useRef<SVGSVGElement>(null); const nay = useRef<The>(d); const dau = useRef<Record<string, string> | null>(null); const luu = dau.current ?? (dau.current = thuoc(d, !da)); const A = tinh ? thuoc(d, !da) : luu;
  useVe(() => {
    const goc = svg.current; if (!goc || tinh) return undefined;
    const ds = [...goc.querySelectorAll<SVGElement>('[data-k]')].map((e) => { const k = e.dataset.k as string; return { e, k, t: DUONG.has(k) ? 'd' : k === 'mauT' || k === 'mauP' ? 'gradientTransform' : 'transform', cu: '' }; });
    const ghi = (t: The) => { nay.current = t; const a = thuoc(t, !da); for (const x of ds) { const v = a[x.k]; if (v !== x.cu) { x.cu = v; x.e.setAttribute(x.t, v); } } };
    const tu = nay.current; if (ms <= 0) { ghi(d); return undefined; } ghi(tu);
    /* Hẹn giờ thay cho requestAnimationFrame: rAF bắt trình duyệt dựng khung 60 lần một giây dù chỉ vẽ 25 lần. */
    let h = 0; let qua = 0; let truoc = performance.now(); const nhip = nho ? (ms > 900 ? 135 : ms >= 150 ? 90 : 45) : ms > 900 ? 84 : 40; /* bước đi, dụi mắt: đổi dáng dưới 150 ms thì giữ nhịp dày */ const f = ms < 260 ? nhanh : muot;
    /* Hình nhỏ nhích theo vạch chung (kichBan.ts, VACH): hai khách, hay tám người ở làng, đổi hình trong cùng một khung (đo 24/12/2026). */
    const doi = () => (vach ? vach(9) : nho ? toiVach(12, Math.round((nhip * NHIP_NAC[docNac()]) / 45) * 45) : nhip * NHIP_NAC[docNac()]); let hanVe = 0;
    const lap = () => { const nayGio = performance.now(); if (!dangCuon()) qua += Math.min(nayGio - truoc, nhip * 6); truoc = nayGio; const k = Math.min(1, qua / ms); if (!dangCuon() || k >= 1) ghi(k >= 1 ? d : tron(tu, d, f(k))); if (!dangCuon()) baoKhung(nayGio - hanVe, performance.now() - nayGio); if (k < 1) { const cho = doi(); hanVe = performance.now() + cho; h = window.setTimeout(lap, cho); } };
    const dau0 = nho || vach ? doi() : 16; hanVe = performance.now() + dau0; h = window.setTimeout(lap, dau0); return () => window.clearTimeout(h);
  }, [d, ms, tinh, mac, cam, nho, da, vach]);

  const lung = !!d.lung; const T = (b: 'T' | 'P') => <><path data-k={`t${b}`} d={A[`t${b}`]} stroke={da ? da.vien ?? '#3d489f' : `url(#${u}v${b})`} strokeOpacity={da ? 0.5 : 1} strokeWidth={(da?.tay ?? 15.8) + 2.6} strokeLinecap="round" fill="none" /><path data-k={`t${b}`} d={A[`t${b}`]} stroke={da ? 'var(--cmr-tay)' : `url(#${u}t${b})`} strokeWidth={da?.tay ?? 15.8} strokeLinecap="round" fill="none" /><circle data-k={`h${b}`} transform={A[`h${b}`]} r="9" fill="var(--cmr-body-light)" /></>;
  const sau = d.sau ?? ''; const chan = (b: 'T' | 'P') => (d.ngoi ? <g key={b} data-k={`c${b}`} transform={A[`c${b}`]}><ellipse cx={b === 'T' ? -11 : 11} cy="6" rx="14" ry="9.6" fill={da?.mauChan ?? 'var(--cmr-body-light)'} /></g> : <g key={b}><path data-k={`o${b}`} d={A[`o${b}`]} stroke={da?.mauChan ?? 'var(--cmr-tay)'} strokeWidth="16" strokeLinecap="round" /><g data-k={`c${b}`} transform={A[`c${b}`]}><rect x="-10" y="-8" width="20" height="19" rx="9" fill={da?.mauChan ?? 'var(--cmr-body-light)'} />{d.luoi && <path d="M-7 11 V15 M7 11 V15 M-15 16 H13 Q18 16 17.5 11" stroke="#8fa3d8" strokeWidth="4" strokeLinecap="round" fill="none" />}</g></g>);
  const haiChan = d.q > 0 ? [chan('P'), chan('T')] : [chan('T'), chan('P')]; const neo = (v: Vat) => (v.neo === 'dat' ? null : v.neo === 'giua' ? 'giua' : `h${v.neo}`);
  const vat = (truoc: boolean) => (d.vat ?? []).filter((v) => !!v.truoc === truoc && (da?.vat?.[v.ten] ?? VAT[v.ten])).map((v) => { const k = neo(v); const trong = v.x || v.y || v.r ? <g transform={`translate(${v.x ?? 0} ${v.y ?? 0}) rotate(${v.r ?? 0})`}>{(da?.vat?.[v.ten] ?? VAT[v.ten])}</g> : (da?.vat?.[v.ten] ?? VAT[v.ten]); return k ? <g key={v.ten + v.neo} data-k={k} transform={A[k]}>{trong}</g> : <g key={v.ten}>{trong}</g>; });
  const g = useMemo(() => (da ? <defs>{da.dinhNghia(u)}</defs> :
    <defs>
      <linearGradient id={`${u}may`} x1="60" y1="8" x2="104" y2="112" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#b6c2ff" /><stop offset=".5" stopColor="#8f9ff7" /><stop offset="1" stopColor="#7384ef" /></linearGradient>
      <linearGradient id={`${u}man`} x1="60" y1="47" x2="100" y2="104" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#262f5e" /><stop offset="1" stopColor="#141937" /></linearGradient>
      <linearGradient id={`${u}than`} x1="70" y1="100" x2="98" y2="142" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#7c8cf6" /><stop offset="1" stopColor="#5a6ae4" /></linearGradient>
      <clipPath id={`${u}vien`}><circle cx="50" cy="55" r="25" /><circle cx="84" cy="39" r="31" /><circle cx="118" cy="55" r="25" /><rect x="25" y="46" width="118" height="65" rx="31" /></clipPath>
    </defs>), [u, da]);
  const mauTay = (b: 'T' | 'P') => ({ x1: 0, y1: 0, x2: 1, y2: 0, gradientUnits: 'userSpaceOnUse' as const, 'data-k': `mau${b}`, gradientTransform: A[`mau${b}`] });
  return (
    <svg ref={svg} style={da?.mau} viewBox="0 0 168 165" focusable="false" aria-hidden>
      {g}{!da && <defs>{(['T', 'P'] as const).map((b) => <Fragment key={b}><linearGradient id={`${u}t${b}`} {...mauTay(b)}><stop offset="0" stopColor={b === 'T' ? '#7a8af5' : '#6676ea'} /><stop offset=".5" stopColor="#8494f4" /><stop offset="1" stopColor="#94a3fa" /></linearGradient><linearGradient id={`${u}v${b}`} {...mauTay(b)}><stop offset=".3" stopColor="#3d489f" stopOpacity="0" /><stop offset=".75" stopColor="#3d489f" stopOpacity=".42" /></linearGradient></Fragment>)}</defs>}
      <ellipse data-k="bong" transform={A.bong} rx="33" ry="4.6" fill="var(--cmr-outline)" opacity=".24" />
      {sau.includes('T') && T('T')}{sau.includes('P') && T('P')}
      {da?.sau && <g data-k="than" transform={A.than}>{da.sau}</g>}{(!da || da.chan === 'chan') && !d.ngoi && haiChan}{da?.xich && <g data-k="xich" transform={A.xich}>{da.xich}</g>}
      <g data-k="than" transform={A.than}>
        {da ? da.than(u) : <>
        <rect x="50.5" y="95" width="67" height="22" rx="6" fill="#7787f3" />{/* cổ: nghiêng đầu không hở */}<rect x="50" y="101" width="68" height="42" rx="19" fill={`url(#${u}than)`} />
        {!lung && <g data-k="nguc" transform={A.nguc}><rect x="61.5" y="110.5" width="45" height="21.5" rx="8.6" fill="#161b3a" /><NgucRobot k={d.nguc} dem={dem} /></g>}
        {lung && <><rect x="68" y="112" width="32" height="20" rx="7" fill="#4a59cf" /><path d="M76 119 h16 M76 125 h16" stroke="#8f9ff7" strokeWidth="2.6" strokeLinecap="round" /></>}</>}
        <DoCo d={mac} lung={lung} tayCo={!!cam} />
      </g>
      {(!da || da.chan === 'chan') && d.ngoi && haiChan}{phu}
      <g data-k="than" transform={A.than}><g data-k="dau" transform={A.dau}>
        {da ? <>{da.dau(u, !!d.khongMu)}{lung ? da.lung?.(u) : <g data-k="man" transform={A.man}>{da.man?.(u)}<g transform={da.oMat}><g data-k="mat" transform={A.mat}><g data-nhin="">{da.mat(net.mat)}</g></g></g>{da.kinh}<g transform={da.oMieng} style={da.mauMieng ? { '--cmr-eye': da.mauMieng } as CSSProperties : undefined}><MiengRobot k={net.mieng} /></g></g>}</> : <>
        <g fill={`url(#${u}may)`}><circle cx="50" cy="55" r="25" /><circle cx="84" cy="39" r="31" /><circle cx="118" cy="55" r="25" /><rect x="25" y="46" width="118" height="65" rx="31" /></g>
        <path d="M34 50 Q38 37 51 35.4 Q55 24 66 18.6" stroke="#dfe5ff" strokeWidth="5.4" strokeLinecap="round" fill="none" opacity=".75" clipPath={`url(#${u}vien)`} />
        {lung && <rect x="39" y="50" width="90" height="51" rx="23" fill="none" stroke="#6676e6" strokeWidth="3" opacity=".4" />}
        {!lung && <g data-k="man" transform={A.man}><rect x="35.5" y="46.5" width="97" height="58" rx="25" fill={`url(#${u}man)`} stroke="var(--cmr-outline)" strokeWidth="3" /><ellipse cx="48.5" cy="90.5" rx="6.4" ry="3.8" fill="#ff9db5" opacity=".3" /><ellipse cx="119.5" cy="90.5" rx="6.4" ry="3.8" fill="#ff9db5" opacity=".3" /><g data-k="mat" transform={A.mat}><g data-nhin=""><MatRobot k={net.mat} /></g></g><MiengRobot k={net.mieng} /></g>}</>}
        <g data-k="do" transform={A.do}><DoDau d={mac} u={u} lung={lung} /></g>{d.vat?.some((v) => v.ten === 'taiNghe') && <TaiNghe />}
      </g></g>
      {vat(false)}{cam && <g data-k={cam.neo === 'P' ? 'hP' : 'giua'} transform={A[cam.neo === 'P' ? 'hP' : 'giua']}>{cam.ve}</g>}
      {!sau.includes('T') && T('T')}{!sau.includes('P') && T('P')}
      {vat(true)}{!da && (d.vat ?? []).filter((v) => NAM[v.ten] && (v.neo === 'T' || v.neo === 'P')).map((v) => <g key={`n${v.ten}`} data-k={`h${v.neo}`} transform={A[`h${v.neo}`]}>{NAM[v.ten]}</g>)}
    </svg>
  );
}
