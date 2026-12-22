/** Bình minh ở biển: trời hồng, mặt trời sát chân trời, sóng lặng, cát ở gần. */
import { HatRoi } from '../HatRoi';
import type { CanhProps } from '../NenKhungCanh';
import s from '../khungCanh.module.css';

const MAY = [[180, 150, 1.2], [620, 90, 0.8], [1120, 170, 1.35], [1440, 90, 0.9], [380, 250, 0.7]];
const SONG = [[520, '#6fa9ab', 0.5], [560, '#5b9ba1', 0.6], [606, '#4a8b94', 0.65], [660, '#3b7a86', 0.7]] as const;
export default function Bien({ hieuUng }: CanhProps) {
  return (
    <>
      <svg className={s.canh} viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice">
        <defs>
          <linearGradient id="kc-troi" x2="0" y2="1"><stop stopColor="#8fb3c6" /><stop offset=".45" stopColor="#f0c0a6" /><stop offset=".85" stopColor="#fbdcab" /><stop offset="1" stopColor="#fdeac4" /></linearGradient>
          <linearGradient id="kc-nuoc" x2="0" y2="1"><stop stopColor="#a9c9bd" /><stop offset=".3" stopColor="#6ba5a8" /><stop offset="1" stopColor="#2f6d7a" /></linearGradient>
          <linearGradient id="kc-cat" x2="0" y2="1"><stop stopColor="#cdb48b" /><stop offset="1" stopColor="#e9d3a8" /></linearGradient>
          <radialGradient id="kc-mt"><stop stopColor="#fffbe8" /><stop offset=".16" stopColor="#fff3cd" /><stop offset=".2" stopColor="#ffe3a4" stopOpacity=".7" /><stop offset="1" stopColor="#ffd79a" stopOpacity="0" /></radialGradient>
        </defs>
        <path d="M0 0h1600v500H0z" fill="url(#kc-troi)" /><circle cx="1010" cy="452" r="300" fill="url(#kc-mt)" />
        {MAY.map(([x, y, c], i) => <g key={i} transform={`translate(${x} ${y}) scale(${c})`} fill="#fff3e4" opacity=".62"><ellipse rx="150" ry="13" /><ellipse cx="-46" cy="-13" rx="66" ry="15" /><ellipse cx="42" cy="-17" rx="84" ry="19" /><ellipse cx="96" cy="8" rx="110" ry="9" /></g>)}
        <path d="M0 500V470Q120 432 250 462T470 484L560 500zM1240 500q90-42 180-30t180 4v26z" fill="#7f8fa0" opacity=".55" />
        <path d="M0 498h1600v402H0z" fill="url(#kc-nuoc)" /><path d="M950 498h120l130 300H800z" fill="#fff0c4" opacity=".34" />
        {SONG.map(([y, m, o], i) => <path key={y} d={`M0 ${y}${Array.from({ length: 8 }, (_, k) => `q50 ${-9 - i * 3} 100 0t100 0`).join('')}V${y + 70}H0z`} fill={m} opacity={o} transform={`translate(${-i * 37} 0) scale(1.03 1)`} />)}
        <path d="M0 772q200-46 420-14t440 2 420-10 320 16v134H0z" fill="#eef5ee" opacity=".85" /><path d="M0 790q200-46 420-14t440 2 420-10 320 16v116H0z" fill="url(#kc-cat)" />
        <g fill="none" stroke="#5d6b78" strokeWidth="4" strokeLinecap="round" opacity=".7"><path d="M500 210q14-14 26 0 12-14 26 0M590 170q10-10 19 0 9-10 19 0M560 262q9-9 17 0 8-9 17 0" /></g>
      </svg>
      {hieuUng && <HatRoi loai="lap-lanh" />}
    </>
  );
}
