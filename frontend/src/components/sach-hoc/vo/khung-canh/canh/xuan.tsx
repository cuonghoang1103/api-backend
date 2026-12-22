/** Xuân: cành hoa đào ở hai góc, cánh hoa rơi. */
import { HatRoi } from '../HatRoi';
import type { CanhProps } from '../NenKhungCanh';
import s from '../khungCanh.module.css';

/* [x, y, cỡ, xoay] — hoa nở; NU: nụ. */
const HOA = [[402, 60, 25, 10], [352, 96, 20, 60], [300, 70, 23, 140], [246, 122, 18, 30], [196, 104, 21, 200], [150, 152, 16, 80], [456, 118, 22, 250], [388, 158, 17, 20], [330, 178, 21, 110], [92, 168, 13, 40]];
const NU = [[276, 40], [216, 76], [122, 112], [62, 196], [352, 218], [430, 172], [304, 212]];
const LA = [[232, 92, 40], [168, 130, 100], [318, 122, -20], [420, 92, 60], [276, 96, 150]];
export function CanhDao({ lop }: { lop: string }) {
  return (
    <svg className={lop} viewBox="0 0 520 260">
      <defs>
        <radialGradient id="kc-dao"><stop offset="0" stopColor="#fbdbe1" /><stop offset=".7" stopColor="#f3a5b6" /><stop offset="1" stopColor="#e88399" /></radialGradient>
        <g id="kc-hoa">{[0, 72, 144, 216, 288].map((a) => <path key={a} transform={`rotate(${a})`} d="M0 0C-.62-.3-.56-1-.12-1.04L0-.9l.12-.14C.56-1 .62-.3 0 0z" fill="url(#kc-dao)" />)}<circle r=".2" fill="#b83a56" />{[20, 80, 140, 200, 260, 320].map((a) => <g key={a} transform={`rotate(${a})`}><path d="M0 0V-.48" stroke="#c4506a" strokeWidth=".035" /><circle cy="-.5" r=".055" fill="#f2c230" /></g>)}</g>
      </defs>
      <g fill="none" stroke="#5a3a2c" strokeLinecap="round"><path d="M530 24C450 62 400 92 326 104S180 132 40 200" strokeWidth="8" /><path d="M398 86C390 130 372 160 340 226M300 108C288 76 282 60 274 36M212 122C196 92 200 84 218 72M150 152C134 134 126 124 120 108M462 56C462 100 452 128 430 176" strokeWidth="4" /></g>
      {LA.map(([x, y, r], i) => <path key={i} transform={`translate(${x} ${y}) rotate(${r})`} d="M0 0C10-9 24-8 32 0 22 7 10 7 0 0z" fill="#7da35a" />)}
      {NU.map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}><circle r="7" fill="#e77d95" /><path d="M-5 4A7 7 0 0 0 5 4L0 9z" fill="#6d8f4c" /></g>)}
      {HOA.map(([x, y, c, r], i) => <use key={i} href="#kc-hoa" transform={`translate(${x} ${y}) rotate(${r}) scale(${c})`} />)}
    </svg>
  );
}
export default function Xuan({ hieuUng }: CanhProps) {
  return <><i className={s.nang} data-mau="hong" /><CanhDao lop={`${s.goc} ${s.phaiTren}`} /><CanhDao lop={`${s.goc} ${s.traiDuoi}`} />{hieuUng && <HatRoi loai="hoa" />}</>;
}
