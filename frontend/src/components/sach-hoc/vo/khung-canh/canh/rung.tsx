/** Rừng sớm: bốn lớp thông trong sương, vệt nắng xiên. */
import { HatRoi } from '../HatRoi';
import type { CanhProps } from '../NenKhungCanh';
import s from '../khungCanh.module.css';

/** Một cây thông: ba tầng tán, thân ngắn. Toạ độ gốc cây ở chân. */
const cay = (x: number, y: number, h: number) => { const w = h * 0.2; return `M${x} ${y - h}l${w * 0.5} ${h * 0.36}h${-w * 0.2}l${w * 0.42} ${h * 0.28}h${-w * 0.24}l${w * 0.52} ${h * 0.3}H${x + h * 0.02}v${h * 0.06}H${x - h * 0.02}v${-h * 0.06}H${x - w}l${w * 0.52} ${-h * 0.3}h${-w * 0.24}l${w * 0.42} ${-h * 0.28}h${-w * 0.2}z`; };
const lop = (n: number, y: number, h: number, le: number) => Array.from({ length: n }, (_, i) => { const l = Math.sin(i * 12.9 + le) * 0.5 + 0.5; return cay(((i + 0.5) * 1600) / n + (l - 0.5) * 60, y + l * 26, h * (0.72 + l * 0.5)); }).join('') + `M0 ${y - 6}q400-40 800 0t800 0V900H0z`;
const LOP: [string, string][] = [[lop(26, 520, 190, 1), '#b9cfb8'], [lop(20, 610, 270, 4), '#8fb093'], [lop(14, 720, 380, 9), '#5b8568'], [lop(9, 880, 560, 2), '#2c5540']];
export default function Rung({ hieuUng }: CanhProps) {
  return (
    <>
      <svg className={s.canh} viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice">
        <defs>
          <linearGradient id="kc-suong" x2="0" y2="1"><stop stopColor="#eef2dc" /><stop offset=".6" stopColor="#dbe7cf" /><stop offset="1" stopColor="#bcd3b8" /></linearGradient>
          <linearGradient id="kc-mo" x2="0" y2="1"><stop stopColor="#eef4e2" stopOpacity="0" /><stop offset=".7" stopColor="#eef4e2" stopOpacity=".7" /><stop offset="1" stopColor="#eef4e2" stopOpacity="0" /></linearGradient>
          <linearGradient id="kc-vet" x2="0" y2="1"><stop stopColor="#fff8d6" stopOpacity=".85" /><stop offset="1" stopColor="#fff8d6" stopOpacity="0" /></linearGradient>
        </defs>
        <path d="M0 0h1600v900H0z" fill="url(#kc-suong)" />
        {LOP.map(([d, m], i) => <g key={i}><path d={d} fill={m} />{i < 3 && <path d={`M0 ${400 + i * 90}h1600v${190 + i * 40}H0z`} fill="url(#kc-mo)" />}</g>)}
        {[[1180, 60], [1330, 110], [1490, 70]].map(([x, w]) => <path key={x} d={`M${x} 0h${w}l-620 900h${-w * 2.4}z`} fill="url(#kc-vet)" opacity=".5" />)}
      </svg>
      {hieuUng && <HatRoi loai="bui" />}
    </>
  );
}
