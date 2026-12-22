/** Mưa đêm: nhìn qua cửa kính, đèn phố nhoè phía xa, nhà có vài ô sáng. */
import { HatRoi } from '../HatRoi';
import type { CanhProps } from '../NenKhungCanh';
import s from '../khungCanh.module.css';

const DEN = [[70, 560, 40, 0], [180, 610, 26, 1], [290, 540, 52, 0], [420, 620, 32, 2], [560, 566, 44, 1], [690, 616, 28, 0], [800, 548, 50, 3], [930, 612, 36, 0], [1050, 560, 30, 1], [1160, 618, 46, 2], [1290, 552, 34, 0], [1390, 606, 54, 1], [1500, 560, 30, 3], [620, 660, 60, 0], [1120, 680, 64, 0], [240, 690, 62, 1]];
const NHA = [[0, 150, 380], [150, 90, 300], [240, 130, 420], [370, 70, 260], [440, 160, 350], [600, 100, 440], [700, 140, 300], [840, 90, 390], [930, 170, 330], [1100, 80, 430], [1180, 150, 290], [1330, 110, 400], [1440, 160, 340]];
export default function MuaDem({ hieuUng }: CanhProps) {
  return (
    <>
      <svg className={s.canh} viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice">
        <defs>
          <linearGradient id="kc-dem" x2="0" y2="1"><stop stopColor="#101a2a" /><stop offset=".55" stopColor="#22354c" /><stop offset="1" stopColor="#3a4a5c" /></linearGradient>
          {['#ffc46b', '#ff9a5c', '#9fd0ee', '#ffe2a3'].map((m, i) => <radialGradient key={m} id={`kc-den${i}`}><stop stopColor={m} stopOpacity=".95" /><stop offset=".6" stopColor={m} stopOpacity=".45" /><stop offset="1" stopColor={m} stopOpacity="0" /></radialGradient>)}
        </defs>
        <path d="M0 0h1600v900H0z" fill="url(#kc-dem)" />
        {NHA.map(([x, w, h], i) => (
          <g key={x} transform={`translate(${x} ${720 - h})`}><path d={`M0 0h${w}v${h + 200}H0z`} fill={i % 2 ? '#16243a' : '#1b2b42'} />
            {Array.from({ length: Math.floor(w / 26) * 7 }, (_, k) => k).filter((k) => (k * 7 + i * 5) % 9 < 2).map((k) => <path key={k} d={`M${12 + (k % Math.floor(w / 26)) * 25} ${24 + Math.floor(k / Math.floor(w / 26)) * 38}h12v18h-12z`} fill={(k + i) % 3 ? '#f3c475' : '#a9c9de'} opacity=".62" />)}
          </g>
        ))}
        {DEN.map(([x, y, r, m], i) => <circle key={i} cx={x} cy={y + 60} r={r * 1.5} fill={`url(#kc-den${m})`} />)}
        <g fill="rgba(220,235,248,.5)">{Array.from({ length: 70 }, (_, i) => <ellipse key={i} cx={(i * 379) % 1600} cy={(i * 211) % 900} rx={1.6 + (i % 4) * 0.9} ry={2.4 + (i % 4) * 1.3} />)}</g>
        <g stroke="rgba(210,228,245,.2)" strokeWidth="2.4" strokeLinecap="round">{Array.from({ length: 18 }, (_, i) => <path key={i} d={`M${(i * 337 + 60) % 1600} ${(i * 173) % 700}q4 40-1 ${60 + (i % 5) * 26}`} fill="none" />)}</g>
      </svg>
      {hieuUng && <HatRoi loai="mua" />}
    </>
  );
}
