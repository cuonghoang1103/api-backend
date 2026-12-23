/** Đồ vật mùa đông đi kèm CuongMini: người tuyết đắp dần, mặt băng, lưỡi trượt, vụn tuyết, bông tuyết. Nét và màu theo robot. */
const V = '#5b6fb5', DAY = '#c9d8f4', SANG = '#ffffff';
const Cau = ({ x, y, r }: { x: number; y: number; r: number }) => <><circle cx={x} cy={y} r={r} fill={SANG} stroke={V} strokeWidth="1.5" /><path d={`M${x + r * 0.86} ${y - r * 0.18} A${r * 0.9} ${r * 0.9} 0 0 1 ${x - r * 0.3} ${y + r * 0.84} A${r * 1.15} ${r * 1.15} 0 0 0 ${x + r * 0.86} ${y - r * 0.18}Z`} fill={DAY} /><ellipse cx={x - r * 0.38} cy={y - r * 0.42} rx={r * 0.2} ry={r * 0.12} fill="#fff" opacity=".9" transform={`rotate(-30 ${x - r * 0.38} ${y - r * 0.42})`} /></>;
/** muc 0..5: gò nhỏ · thân · thêm đầu · mũ · mũi cà rốt · cười. Khung 46×56, đáy ở 55. */
export function NguoiTuyet({ muc }: { muc: number }) {
  return (
    <svg viewBox="0 0 46 56" width="46" height="56" aria-hidden="true">
      <ellipse cx="23" cy="53.6" rx="19" ry="2.8" fill={SANG} stroke={V} strokeWidth="1.2" />
      {muc === 0 ? <Cau x={23} y={47} r={7} /> : <Cau x={23} y={39} r={14} />}
      {muc >= 2 && <><Cau x={23} y={19.5} r={9.6} /><path d="M37 36 L44 29 M42 31 L43.8 33.4 M9.4 36 L2.6 30" stroke="#8a5a38" strokeWidth="1.7" strokeLinecap="round" fill="none" /><circle cx="23" cy="35" r="1.5" fill="#26305c" /><circle cx="23" cy="41" r="1.5" fill="#26305c" /><circle cx="20.4" cy="17.6" r="1.6" fill="#26305c" /><circle cx="27.4" cy="17.6" r="1.6" fill="#26305c" /></>}
      {muc >= 3 && <><path d="M15.4 11.6 L31.4 9.6" stroke="#26305c" strokeWidth="3" strokeLinecap="round" /><path d="M17.8 10.6 L17 2.6 Q22.6 .6 28.2 1.6 L29.4 9.2Z" fill="#313c72" stroke="#26305c" strokeWidth="1" /><path d="M17.7 9.6 L29.2 8 L28.8 5.4 L17.4 7Z" fill="#e25565" /></>}
      {muc >= 4 && <path d="M24.4 20 L34.6 22.2 Q35 23 34 23 L24.2 23.2Z" fill="#ff9a3d" stroke="#c8642a" strokeWidth=".9" strokeLinejoin="round" />}
      {muc >= 5 && <><path d="M19.6 24.4 Q23 27.4 26.8 24.8" stroke="#26305c" strokeWidth="1.3" strokeLinecap="round" fill="none" /><path d="M14 28.4 Q23 32.6 32 28 L32.4 30.4 Q23 35.4 13.8 31Z" fill="#e25565" /><path d="M28.6 30.4 L31.6 38 L27.8 38.4 L25.8 31.6Z" fill="#c93f52" /></>}
    </svg>
  );
}
export const MatBang = () => <svg viewBox="0 0 108 9" width="108" height="9" aria-hidden="true"><ellipse cx="54" cy="4.6" rx="53" ry="3.9" fill="#cfe8ff" stroke="#8dbdf0" strokeWidth="1" /><path d="M22 3.6 H46 M58 5.6 H88 M72 3 H80" stroke="#fff" strokeWidth="1.3" strokeLinecap="round" /></svg>;
export const LuoiTruot = ({ mot }: { mot?: boolean }) => <svg viewBox="0 0 52 6" width="52" height="6" aria-hidden="true">{(mot ? [26] : [18.5, 33.5]).map((x) => <path key={x} d={`M${x - 6.4} 1.2 V3 M${x + 4.6} 1.2 V3 M${x - 8} 3.4 H${x + 6} Q${x + 8.6} 3.4 ${x + 8.4} 1.4`} stroke="#8fa3d8" strokeWidth="1.6" strokeLinecap="round" fill="none" />)}</svg>;
export const BongTuyet = ({ co = 11 }: { co?: number }) => <svg viewBox="0 0 20 20" width={co} height={co} aria-hidden="true"><path d="M10 1.4V18.6M2.55 5.7L17.45 14.3M17.45 5.7L2.55 14.3M7.6 3.4L10 5.6L12.4 3.4M7.6 16.6L10 14.4L12.4 16.6" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".9" /><path d="M10 1.4V18.6M2.55 5.7L17.45 14.3M17.45 5.7L2.55 14.3M7.6 3.4L10 5.6L12.4 3.4M7.6 16.6L10 14.4L12.4 16.6" stroke="#7fb2ee" strokeWidth="1.8" strokeLinecap="round" /></svg>;
export const Vun = () => <svg viewBox="0 0 108 30" width="108" height="30" aria-hidden="true">{[[12, 18, 2.2], [22, 8, 1.6], [30, 20, 1.5], [78, 19, 1.6], [87, 8, 1.7], [97, 17, 2.3], [38, 5, 1.2], [70, 4, 1.3]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill="#fff" stroke="#8dbdf0" strokeWidth=".8" />)}</svg>;
