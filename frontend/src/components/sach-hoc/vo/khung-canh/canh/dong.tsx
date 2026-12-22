/** Đông: cành thông phủ tuyết, quả đỏ, tuyết rơi chậm. */
import { HatRoi } from '../HatRoi';
import type { CanhProps } from '../NenKhungCanh';
import s from '../khungCanh.module.css';

const KIM = Array.from({ length: 26 }, (_, i) => i);
/** Một nhánh thông dài 260: kim hai bên, mỗi ba kim một vệt tuyết. */
const Nhanh = ({ x, y, r, c }: { x: number; y: number; r: number; c: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${c})`} strokeLinecap="round" fill="none">
    <path d="M0 0H262" stroke="#5b4636" strokeWidth="5" />
    {KIM.map((i) => { const p = 6 + i * 10, d = 46 - i * 1.1; return <g key={i}><path d={`M${p} 0l${d * 0.62} ${-d}M${p + 4} 0l${d * 0.62} ${d}M${p} 0l${d * 0.95} ${-d * 0.52}M${p + 3} 0l${d * 0.95} ${d * 0.52}`} stroke={i % 2 ? '#3f6b52' : '#2f5743'} strokeWidth="3" />{i % 3 === 0 && <path d={`M${p + d * 0.3} ${-d * 0.5}l${d * 0.26} ${-d * 0.42}`} stroke="#fff" strokeWidth="6" />}</g>; })}
    <path d="M10-3H240" stroke="#fff" strokeWidth="4" strokeDasharray="22 14" />
  </g>
);
const Qua = ({ x, y }: { x: number; y: number }) => <g transform={`translate(${x} ${y})`}>{[[0, 0], [17, 7], [6, 17]].map(([a, b], i) => <g key={i}><circle cx={a} cy={b} r="9.5" fill="#b3261c" /><circle cx={a - 3} cy={b - 3} r="2.6" fill="#f3a79c" /></g>)}</g>;
export default function Dong({ hieuUng }: CanhProps) {
  return (
    <>
      <i className={s.nang} data-mau="tuyet" />
      <svg className={`${s.goc} ${s.phaiTren}`} viewBox="0 0 520 260"><Nhanh x={530} y={14} r={166} c={1.25} /><Nhanh x={534} y={52} r={140} c={0.95} /><Nhanh x={380} y={44} r={150} c={0.66} /><Qua x={404} y={62} /><Qua x={468} y={40} /></svg>
      <svg className={`${s.goc} ${s.traiDuoiThuong}`} viewBox="0 0 520 260"><Nhanh x={-14} y={250} r={-22} c={1.15} /><Nhanh x={-10} y={220} r={-58} c={0.85} /><Qua x={84} y={206} /></svg>
      {hieuUng && <HatRoi loai="tuyet" />}
    </>
  );
}
