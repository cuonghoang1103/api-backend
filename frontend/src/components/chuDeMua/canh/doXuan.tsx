/** Bản vẽ của cảnh Xuân: cái cây ba cỡ, bình tưới, chim và tổ. SVG tĩnh, mọi bông hoa gộp vào hai nét vẽ cho nhẹ. */
import type { MucCay } from './lichXuan';

const J = { strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
const TAN: Record<MucCay, readonly (readonly [number, number, number])[]> = {
  3: [[110, 76, 48], [66, 98, 36], [156, 98, 38], [86, 54, 32], [136, 52, 34]], 2: [[110, 112, 34], [84, 128, 24], [136, 126, 25]], 1: [[110, 166, 15], [96, 176, 11], [124, 176, 11]],
};
const THAN: Record<MucCay, readonly [string, number]> = { 3: ['M100 224Q108 180 102 140M102 150Q84 130 70 112M104 146Q128 130 150 110M122 224Q114 184 118 142', 15], 2: ['M110 224Q106 180 110 140', 9], 1: ['M110 224V176', 4.500] };
const T = (n: number) => n.toFixed(1);
/** Chỗ của bông thứ i: rải đều theo góc vàng trong từng tán, bông trước không đổi chỗ khi có bông sau. */
export function choBong(muc: MucCay, i: number): readonly [number, number] { const tan = TAN[muc], [x, y, r] = tan[i % tan.length], n = Math.floor(i / tan.length), a = n * 2.4 + (i % tan.length) * 1.3, d = r * 0.78 * Math.sqrt((n + 0.5) / (muc === 1 ? 2 : muc === 2 ? 9 : 12)); return [x + Math.cos(a) * d, y + Math.sin(a) * d]; }
const canh = (x: number, y: number, k: number) => [0, 72, 144, 216, 288].map((g) => { const a = ((g - 90) * Math.PI) / 180, cx = x + Math.cos(a) * 4.2 * k, cy = y + Math.sin(a) * 4.2 * k, r = 3.3 * k; return `M${T(cx - r)} ${T(cy)}a${T(r)} ${T(r)} 0 1 0 ${T(r * 2)} 0a${T(r)} ${T(r)} 0 1 0 ${T(-r * 2)} 0`; }).join('');
const KC: Record<MucCay, number> = { 1: 0.9, 2: 1, 3: 1.05 };
export function CayXuan({ muc, bong, w }: { muc: MucCay; bong: number; w: number }) {
  const tan = TAN[muc], ds = Array.from({ length: bong }, (_, i) => choBong(muc, i)), k = KC[muc];
  return (
    <svg width={w} height={Math.round((w * 228) / 220)} viewBox="0 0 220 228" aria-hidden="true">
      <path d={THAN[muc][0]} stroke="#7a4b2c" strokeWidth={THAN[muc][1]} fill="none" {...J} />
      {tan.map(([x, y, r]) => <circle key={`${x}${y}`} cx={x} cy={y} r={r} fill="#9fd77f" stroke="#5d9a42" strokeWidth="2.4" />)}{tan.map(([x, y, r]) => <circle key={`${x}${y}b`} cx={x} cy={y} r={r - 1.6} fill="#9fd77f" />)}
      <path d={tan.map(([x, y, r]) => `M${T(x - r * 0.6)} ${T(y - r * 0.3)}Q${T(x - r * 0.4)} ${T(y - r * 0.75)} ${T(x + r * 0.05)} ${T(y - r * 0.72)}`).join('')} stroke="#c9efb0" strokeWidth={muc === 1 ? 2 : 4} fill="none" {...J} />
      {ds.length > 0 && <><path d={ds.map(([x, y]) => canh(x, y, k)).join('')} fill="#ffc2d4" stroke="#d56d90" strokeWidth="0.9" /><path d={ds.map(([x, y]) => `M${T(x)} ${T(y)}h.01`).join('')} stroke="#ffe38a" strokeWidth={4.4 * k} {...J} /></>}
      <path d="M46 227Q110 212 174 227Z" fill="#9a6a43" stroke="#6b4426" strokeWidth="1.8" />
    </svg>
  );
}
/** Một bông vừa nở, nở to dần tại đúng chỗ của nó. */
export const BongNo = () => <svg width="18" height="18" viewBox="-9 -9 18 18" aria-hidden="true"><path d={canh(0, 0, 1)} fill="#ffa9c4" stroke="#c9527a" strokeWidth="0.9" /><circle r="2.2" fill="#ffe38a" /></svg>;
/** Bình tưới, vẽ hệ 50×38, quai ở (20, 5); `TB` là tỉ lệ trên sân, đủ nhỏ để xách đi mà đáy không chạm đất. */
export const TB = 0.62;
export const BinhTuoi = () => <svg width={50 * TB} height={38 * TB} viewBox="0 0 50 38" aria-hidden="true"><path d="M10 13Q20 -3 30 13" stroke="#2f7fae" strokeWidth="2.8" fill="none" /><path d="M32 27L45 15M42 11L49 19" stroke="#2f7fae" strokeWidth="3.6" {...J} /><path d="M8 13H32L34 37H6Z" fill="#6fc3ea" stroke="#2f7fae" strokeWidth="1.8" {...J} /><path d="M12 18V30" stroke="#d5f0fc" strokeWidth="2.6" {...J} /></svg>;
export const ChimXanh = () => <svg width="37" height="28" viewBox="-5 6 52 34" aria-hidden="true"><path d="M6 24L-4 18L-2 30Z" fill="#5fb0e8" stroke="#2b6ea3" strokeWidth="1.5" {...J} /><ellipse cx="21" cy="23" rx="16" ry="13" fill="#5fb0e8" stroke="#2b6ea3" strokeWidth="1.6" /><ellipse cx="24" cy="28" rx="9" ry="7" fill="#fff3d6" /><path d="M12 20Q20 16 22 26Q14 32 8 26Z" fill="#8fd0f7" stroke="#2b6ea3" strokeWidth="1.3" /><path d="M25.6 18.6q2.200-2.600 4.600 0" stroke="#26305c" strokeWidth="1.8" fill="none" {...J} /><path d="M36 19L45 22L36 25Z" fill="#ff9a3d" stroke="#c8642a" strokeWidth="1.1" {...J} /><circle cx="32" cy="23.600" r="2" fill="#ffb3c7" /></svg>;
export const ToChim = () => <svg width="46" height="28" viewBox="0 0 92 56" aria-hidden="true">{[26, 46, 66].map((x, i) => { const y = i === 1 ? -4 : 0; return <g key={x}><circle cx={x} cy={22 + y} r="11" fill="#ffd85c" stroke="#c98f16" strokeWidth="1.8" /><path d={`M${x - 4} ${22 + y}L${x} ${19 + y}L${x + 4} ${22 + y}L${x} ${27 + y}Z`} fill="#ff9238" stroke="#c8642a" /><circle cx={x - 5} cy={17 + y} r="1.8" fill="#3a2a12" /><circle cx={x + 5} cy={17 + y} r="1.8" fill="#3a2a12" /></g>; })}<path d="M8 30Q46 42 84 30Q80 54 46 54Q12 54 8 30Z" fill="#a8743f" stroke="#6b4426" strokeWidth="2.400" {...J} /><path d="M12 36q16 9 34 6t34-7M16 44q14 8 32 5t28-7" stroke="#7d5229" strokeWidth="2" fill="none" {...J} /></svg>;
