/** Hạ: nắng xiên qua cửa, bóng lá cau, một góc lá sen. */
import { HatRoi } from '../HatRoi';
import type { CanhProps } from '../NenKhungCanh';
import s from '../khungCanh.module.css';

const TAU = Array.from({ length: 15 }, (_, i) => i);
/** Một tàu cau: sống lá cong và các lá chét hai bên. */
const TauCau = ({ x, y, r, c }: { x: number; y: number; r: number; c: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${c})`}>
    <path d="M0 0Q190-46 380 20" fill="none" stroke="currentColor" strokeWidth="6" />
    {TAU.map((i) => {
      const t = (i + 1) / 16, px = 380 * t, py = -92 * t * (1 - t) + 20 * t * t, d = 150 * Math.sin(Math.PI * Math.min(1, t * 0.8 + 0.18));
      return <g key={i} transform={`translate(${px} ${py})`}><path d={`M0 0Q${d * 0.5} ${-d * 0.32} ${d * 0.72} ${-d * 0.86}Q${d * 0.26} ${-d * 0.46} 0 0`} fill="currentColor" /><path d={`M0 0Q${d * 0.46} ${d * 0.4} ${d * 0.62} ${d * 0.92}Q${d * 0.2} ${d * 0.48} 0 0`} fill="currentColor" /></g>;
    })}
  </g>
);
const LaSen = ({ x, y, c, m }: { x: number; y: number; c: number; m: string }) => (
  <g transform={`translate(${x} ${y}) scale(${c})`}>
    <path d="M0-100C62-100 104-58 100 0S54 98 0 96-104 52-100-4-58-100-14-98L0-8z" fill={m} />
    {[20, 58, 96, 134, 172, 210, 248, 286, 324].map((a) => <path key={a} transform={`rotate(${a})`} d="M0-8Q5-50 0-90" fill="none" stroke="rgba(240,255,215,.42)" strokeWidth="2.4" />)}
    <circle r="7" fill="rgba(240,255,215,.6)" />
  </g>
);
export default function Ha({ hieuUng }: CanhProps) {
  return (
    <>
      <i className={s.nang} data-mau="vang" /><i className={s.tia} />
      <svg className={`${s.bongLa}`} viewBox="0 0 900 600" preserveAspectRatio="xMaxYMin slice"><TauCau x={930} y={-30} r={158} c={1.35} /><TauCau x={960} y={150} r={196} c={1.2} /><TauCau x={-40} y={640} r={-46} c={1.2} /></svg>
      <svg className={`${s.goc} ${s.senGoc}`} viewBox="0 0 300 260">
        <LaSen x={96} y={170} c={1.05} m="#4f8353" /><LaSen x={224} y={214} c={0.62} m="#6d9d5c" />
        <g transform="translate(196 118) scale(.92)">{[-64, 64, -40, 40, -16, 16, 0].map((a, i) => <path key={i} transform={`rotate(${a})`} d="M0 26C-24 4-19-38 0-58 19-38 24 4 0 26z" fill={i < 2 ? '#e77f9a' : i < 4 ? '#f09fb3' : '#f9c8d2'} stroke="#dc6c8a" strokeWidth=".8" />)}</g>
      </svg>
      {hieuUng && <HatRoi loai="bui" />}
    </>
  );
}
