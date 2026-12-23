/** Bản vẽ cảnh Tết: ông đồ có khớp tay, chồng phong bao, chậu mai. Khung ông đồ 150×140, chân bàn ở đáy. */
import type { DangOng } from './lichTet';
import s from './canh.module.css';

const J = { strokeLinejoin: 'round', strokeLinecap: 'round' } as const, AO = '#2f4f9e', AOV = '#1c2f66', DA = '#ffdfc0', DAV = '#a5673a';
const Khung = ({ w, h, children, className }: { w: number; h: number; children: React.ReactNode; className?: string }) => <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} className={className} aria-hidden="true">{children}</svg>;
/** Tay: từ vai cong qua khuỷu tới đúng bàn tay. */
const Tay = ({ vai, khuyu, tay }: { vai: readonly [number, number]; khuyu: readonly [number, number]; tay: readonly [number, number] }) => <><path d={`M${vai[0]} ${vai[1]} Q${khuyu[0]} ${khuyu[1]} ${tay[0]} ${tay[1]}`} stroke={AOV} strokeWidth="17" fill="none" {...J} /><path d={`M${vai[0]} ${vai[1]} Q${khuyu[0]} ${khuyu[1]} ${tay[0]} ${tay[1]}`} stroke={AO} strokeWidth="14" fill="none" {...J} /><circle cx={tay[0]} cy={tay[1]} r="6.4" fill={DA} stroke={DAV} strokeWidth="1.5" /></>;
/** Chỗ đầu bút chạm giấy khi viết nét thứ k. */
const NET: ReadonlyArray<readonly [number, number]> = [[34, 107], [42, 109], [50, 107], [58, 109], [66, 107], [40, 114], [48, 116], [56, 114], [64, 116], [72, 114], [52, 111]];
const chu = (n: number) => NET.slice(0, Math.min(n, NET.length)).map(([x, y], i) => <path key={i} d={i % 3 === 0 ? `M${x - 3} ${y} q3-3 6 0` : i % 3 === 1 ? `M${x} ${y - 2} l1.4 4` : `M${x - 3} ${y + 1} l6-1.6`} stroke="#ffd75e" strokeWidth="1.9" fill="none" {...J} />);
/** Nơi bàn tay đưa phong bao, toạ độ trong khung ông đồ: phong bao và CuongMini lấy chỗ từ đây. */
export const TAY_DUA = [142, 104] as const;
export function OngDo({ dang, k }: { dang: DangOng; k: number }) {
  const but = NET[k % NET.length], viet = dang === 'viet', cham = dang === 'cham', dua = dang === 'dua' || dang === 'trao', nhat = dang === 'nhat', nhinXuong = viet || cham || nhat;
  // tay cầm bút: đang viết thì ngay trên đầu bút; chấm mực thì ở nghiên; lúc khác gác bút lên mép giấy
  const tayBut = cham ? ([94, 96] as const) : viet ? ([but[0] + 7, but[1] - 14] as const) : ([40, 100] as const), dauBut = cham ? ([99, 108] as const) : viet ? but : ([28, 108] as const);
  const tayTrong = dua ? TAY_DUA : nhat ? ([116, 101] as const) : ([84, 107] as const);
  return (
    <span style={{ display: 'block', position: 'relative', width: 150, height: 140 }}>
      <Khung w={150} h={140} className={s.lop}><path d="M36 128 Q32 84 54 74 H92 Q112 84 110 128Z" fill={AO} stroke={AOV} strokeWidth="2" {...J} /><path d="M72 74 L76 104 M62 78 q11 7 22-1" stroke={AOV} strokeWidth="1.6" fill="none" {...J} /><circle cx="78" cy="88" r="2" fill="#ffd75e" /><circle cx="79" cy="97" r="2" fill="#ffd75e" /></Khung>
      <span className={s.dau} style={{ transform: nhinXuong ? 'rotate(-5deg) translateY(3px)' : dang === 'gat' || dang === 'trao' ? 'rotate(7deg) translateY(4px)' : 'rotate(4deg)' }}><Khung w={150} h={90}>
        <circle cx="72" cy="46" r="28" fill={DA} stroke={DAV} strokeWidth="1.9" /><ellipse cx="72" cy="24" rx="29" ry="11" fill="#22222e" /><path d="M43 26 Q72 38 101 26 Q101 34 97 37 Q72 47 47 37 Q43 34 43 26Z" fill="#31313f" stroke="#16161e" strokeWidth="1.5" /><path d="M46 31 Q72 42 98 31" stroke="#5a5a70" strokeWidth="1.4" fill="none" />
        {nhinXuong ? <path d="M54 53 q5 4 10 0 M76 53 q5 4 10 0" stroke="#33251a" strokeWidth="2.4" fill="none" {...J} /> : <path d="M59 51 q5-4.6 10 0 M83 51 q5-4.6 10 0" stroke="#33251a" strokeWidth="2.4" fill="none" {...J} />}
        <path d={nhinXuong ? 'M52 45 q6-3.4 12-.6 M75 44.4 q6-2.8 12 .6' : 'M57 43 q6-3.4 12-.6 M82 42.4 q6-2.8 12 .6'} stroke="#fff" strokeWidth="3.6" fill="none" {...J} /><ellipse cx="54" cy="59" rx="4" ry="2.4" fill="#ff9d8a" opacity=".7" /><ellipse cx="92" cy="58" rx="4" ry="2.4" fill="#ff9d8a" opacity=".7" />
        <path d="M61 61 Q74 55 87 61 Q82 65 79 63 Q81 82 74 89 Q67 82 69 63 Q66 65 61 61Z" fill="#fff" stroke="#c9c3b8" strokeWidth="1.4" {...J} /><path d="M70.6 61.4 q3.4 3 6.8 0" stroke="#a5473a" strokeWidth="2" fill="none" {...J} /></Khung></span>
      <Khung w={150} h={140} className={s.lop}>
        <path d="M10 104 H128 L134 119 H4Z" fill="#b87a44" stroke="#532c12" strokeWidth="1.7" {...J} /><path d="M4 119 H134 V125 H4Z" fill="#8a4f2a" stroke="#532c12" strokeWidth="1.7" /><path d="M14 125 V138 M124 125 V138" stroke="#532c12" strokeWidth="6" {...J} />
        <path d="M22 105 H80 L78 118 H16Z" fill="#d42a38" stroke="#8c1220" strokeWidth="1.3" {...J} />{chu(k)}<ellipse cx="99" cy="110" rx="9" ry="4.4" fill="#34343f" stroke="#16161e" strokeWidth="1.2" /><ellipse cx="99" cy="109.4" rx="5.6" ry="2.4" fill="#0c0c12" />
        <path d={`M${dauBut[0]} ${dauBut[1]} L${(tayBut[0] + (tayBut[0] - dauBut[0]) * 1.3).toFixed(1)} ${(tayBut[1] - (dauBut[1] - tayBut[1]) * 1.3).toFixed(1)}`} stroke="#b9803c" strokeWidth="2.8" {...J} /><path d={`M${dauBut[0]} ${dauBut[1]} l${((tayBut[0] - dauBut[0]) * 0.42).toFixed(1)} ${((tayBut[1] - dauBut[1]) * 0.42).toFixed(1)}`} stroke="#2a1c18" strokeWidth="4" {...J} />
        <Tay vai={[50, 88]} khuyu={cham ? [66, 104] : [34, 104]} tay={tayBut} /><Tay vai={[96, 88]} khuyu={dua ? [116, 104] : nhat ? [110, 90] : [106, 102]} tay={tayTrong} />
      </Khung>
    </span>
  );
}
export const PhongBao = ({ w = 17 }: { w?: number }) => <svg viewBox="0 0 20 28" width={w} height={w * 1.4} aria-hidden="true"><rect x="1" y="1" width="18" height="26" rx="2.4" fill="#db2736" stroke="#7f0e1b" strokeWidth="1.2" /><path d="M1.4 3 Q10 14 18.6 3" stroke="#f7c948" strokeWidth="1.3" fill="none" /><circle cx="10" cy="10" r="3.8" fill="#ffd75e" stroke="#b97a12" strokeWidth=".8" /><rect x="8.7" y="8.7" width="2.6" height="2.6" fill="#c0182a" /><path d="M5.6 19.4 H14.4 M7.2 22.6 H12.8" stroke="#f7c948" strokeWidth="1.2" strokeLinecap="round" /></svg>;
/** Chồng phong bao nằm trên bàn. */
export const ChongBao = ({ n }: { n: number }) => <Khung w={26} h={16}>{Array.from({ length: n }, (_, i) => <g key={i} transform={`translate(${i % 2 ? 1 : 0} ${11 - i * 3.4})`}><path d="M3 0 H22 L25 4.6 H1Z" fill="#db2736" stroke="#7f0e1b" strokeWidth="1" {...J} /><circle cx="13" cy="2.3" r="1.5" fill="#ffd75e" /></g>)}</Khung>;

const Bong = ({ x, y, k }: { x: number; y: number; k: number }) => <g transform={`translate(${x} ${y}) scale(${k})`}>{[0, 72, 144, 216, 288].map((g) => <path key={g} d="M0 0 C-7 -4 -6.4 -12 -1.6 -13 Q0 -11.6 1.6 -13 C6.4 -12 7 -4 0 0Z" transform={`rotate(${g})`} fill="#ffd23f" stroke="#c08a0c" strokeWidth="1" />)}{[20, 92, 164, 236, 308].map((g) => <path key={g} d="M0 0 V-5.4" transform={`rotate(${g})`} stroke="#c4571b" strokeWidth="1.1" {...J} />)}<circle r="2" fill="#c4571b" /></g>;
const CHO: ReadonlyArray<readonly [number, number, number]> = [[52, 50, 0.82], [28, 44, 0.82], [66, 40, 0.8], [70, 70, 0.73], [46, 26, 0.86], [38, 70, 0.73], [82, 58, 0.74], [18, 64, 0.69], [60, 16, 0.69], [90, 38, 0.65]];
/** Chậu mai: `no` bông đã nở, còn lại là nụ. */
export const ChauMai = ({ no }: { no: number }) => <Khung w={104} h={134}><path d="M52 112 Q46 90 53 66 Q56 46 48 26 M50 84 Q34 74 22 62 M53 70 Q70 62 82 56 M51 52 Q38 48 28 42 M54 46 Q62 42 66 38 M50 34 Q56 24 60 16 M78 58 Q86 48 90 40 M50 80 Q60 76 68 72" stroke="#6b4129" strokeWidth="5" fill="none" {...J} />{CHO.map(([x, y, k], i) => (i < no ? <Bong key={x} x={x} y={y} k={k} /> : <ellipse key={x} cx={x} cy={y} rx="4" ry="5.4" fill="#ffe07a" stroke="#c08a0c" strokeWidth="1.1" />))}{[[36, 58], [62, 58], [74, 48], [42, 38]].map(([x, y]) => <path key={x} d={`M${x} ${y} q8-7 14-2 q-6 7-14 2z`} fill="#86c064" stroke="#437a2c" strokeWidth="1" />)}<path d="M24 108 H80 L73 132 H31Z" fill="#fdfdff" stroke="#4c69b8" strokeWidth="2" {...J} /><path d="M31 119 q5-5 10 0 t10 0 t10 0 t10 0" stroke="#4c69b8" strokeWidth="1.8" fill="none" /><rect x="20" y="103" width="64" height="7.4" rx="3.4" fill="#e9eefc" stroke="#4c69b8" strokeWidth="1.8" /></Khung>;
