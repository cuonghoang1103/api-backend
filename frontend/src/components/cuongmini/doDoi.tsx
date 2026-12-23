/**
 * Đồ đội theo mùa và lễ của CuongMini. Cùng khung vẽ 168×165 với hinhRobot.tsx: đỉnh đầu y=8, mép trên màn hình mặt y=46, cổ y=101..112.
 * Ba chỗ gắn: `DoDau` nằm trong lớp đầu nên nghiêng, gật, ngủ gục, nhảy đều đi theo; `DoCo` quàng ở cổ, đi theo thân; `DoCam` là thứ cầm tay,
 * chỉ có lúc đứng rảnh (các việc khác tay đang bận). Mỗi con chỉ vẽ món đang dùng, không vẽ sẵn rồi giấu bằng CSS.
 * Đang dùng món nào: `<html data-do="…">` do lớp mùa đặt (lib/chuDeMua/useChuDeMua.ts), hoặc prop `do`.
 */
import { useSyncExternalStore, type ReactNode } from 'react';
import { Lop, Tay } from './hinhRobot';

export const CAC_DO = ['noel', 'tet', 'xuan', 'ha', 'thu', 'trungThu', 'halloween', 'namMoi', 'valentine', 'phuNu', 'sinhNhat', 'quocLe'] as const;
export type DoRobot = (typeof CAC_DO)[number];
const laDo = (x: string | null): x is DoRobot => (CAC_DO as readonly string[]).includes(x ?? '');

/* Một MutationObserver chung cho mọi con trên trang. */
let mo: MutationObserver | null = null; const nghe = new Set<() => void>();
const dangKy = (f: () => void) => {
  nghe.add(f); if (!mo) { mo = new MutationObserver(() => nghe.forEach((g) => g())); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-do', 'data-mua'] }); }
  return () => { nghe.delete(f); if (!nghe.size) { mo?.disconnect(); mo = null; } };
};
/** Bản lớp mùa cũ chỉ đặt data-mua: mùa đông thì đội mũ Noel. */
const doc = (): DoRobot | null => { const h = document.documentElement; const x = h.getAttribute('data-do'); return laDo(x) ? x : x === null && h.getAttribute('data-mua') === 'dong' ? 'noel' : null; };
/** `ep`: ép một món, `null` = không đội gì, bỏ trống = theo mùa của trang. */
export function useDo(ep: DoRobot | null | undefined): DoRobot | null { const mua = useSyncExternalStore(dangKy, doc, () => null); return ep === undefined ? mua : ep; }

// ── Mảnh dùng chung ──
const Hoa = ({ x, y, r, mau, nhuy = '#ffd166', xoay = 0 }: { x: number; y: number; r: number; mau: string; nhuy?: string; xoay?: number }) => <g transform={`translate(${x} ${y}) rotate(${xoay})`}>{[0, 72, 144, 216, 288].map((g) => <path key={g} d={`M0 0 C${-r * 0.62} ${-r * 0.35} ${-r * 0.6} ${-r * 1.05} ${-r * 0.16} ${-r * 1.04} L0 ${-r * 0.88} L${r * 0.16} ${-r * 1.04} C${r * 0.6} ${-r * 1.05} ${r * 0.62} ${-r * 0.35} 0 0z`} fill={mau} stroke="#e8749b" strokeWidth=".9" transform={`rotate(${g})`} />)}<circle r={r * 0.26} fill={nhuy} /></g>;
const Hong = ({ x, y, r, mau = '#e5405e' }: { x: number; y: number; r: number; mau?: string }) => <g transform={`translate(${x} ${y})`}><circle r={r} fill={mau} /><path d={`M${-r * 0.78} ${-r * 0.1} Q${-r * 0.1} ${r * 0.9} ${r * 0.8} ${-r * 0.02} M${-r * 0.5} ${-r * 0.42} Q0 ${r * 0.36} ${r * 0.54} ${-r * 0.4} M${-r * 0.2} ${-r * 0.5} q${r * 0.24} ${r * 0.42} ${r * 0.46} 0`} stroke="#a61f3e" strokeWidth={r * 0.17} strokeLinecap="round" fill="none" /></g>;
const LaXanh = ({ x, y, g, k = 1 }: { x: number; y: number; g: number; k?: number }) => <path d="M0 0 Q6 -7 15 0 Q6 7 0 0z M2 0 H12" fill="#4faf6d" stroke="#2f7d4b" strokeWidth=".9" transform={`translate(${x} ${y}) rotate(${g}) scale(${k})`} />;
const LaPhong = ({ x, y, k, g, mau = '#e8763a' }: { x: number; y: number; k: number; g: number; mau?: string }) => <path d="M0 9 V3 L-7 5 L-5.6 1.4 L-10 -2 L-6 -3 L-7 -7.4 L-2.8 -5 L0 -11 L2.8 -5 L7 -7.4 L6 -3 L10 -2 L5.6 1.4 L7 5 L0 3" fill={mau} stroke="#a8481c" strokeWidth="1" strokeLinejoin="round" transform={`translate(${x} ${y}) rotate(${g}) scale(${k})`} />;
const tim = (x: number, y: number, k: number) => `M${x} ${y + 7 * k} C${x - 11 * k} ${y - 1 * k} ${x - 8 * k} ${y - 9 * k} ${x - 3.4 * k} ${y - 8 * k} q${2.6 * k} ${0.6 * k} ${3.4 * k} ${3 * k} q${0.8 * k} ${-2.4 * k} ${3.4 * k} ${-3 * k} C${x + 8 * k} ${y - 9 * k} ${x + 11 * k} ${y - 1 * k} ${x} ${y + 7 * k} z`;
const sao = (x: number, y: number, r: number, t = 0.42) => `M${Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5; const q = i % 2 ? r * t : r; return `${(x + Math.cos(a) * q).toFixed(2)} ${(y + Math.sin(a) * q).toFixed(2)}`; }).join(' L')}z`;

// ── Trên đầu ──
function MuGiay({ nen, soc, ngon, hoaTiet }: { nen: string; soc: string; ngon: ReactNode; hoaTiet: ReactNode }) {
  return <g transform="rotate(9 84 26)"><path d="M56 25 L82 -21 Q84 -24 86 -21 L112 25 Q84 34 56 25z" fill={nen} />{hoaTiet}<path d="M56 25 Q84 34 112 25 L113.4 29.6 Q84 39.4 54.6 29.6z" fill={soc} />{ngon}</g>;
}
/** `lung`: robot đang quay lưng, bỏ những chi tiết nằm ở mặt trước của mũ. */
export function DoDau({ d, u, lung }: { d: DoRobot | null; u: string; lung: boolean }) {
  switch (d) {
    case 'noel': return (<>
      <Lop c="cmr-mu-chop"><path d="M96 4 L122 4 L136 22 L131 38 L106 38 z" fill="#8f2236" /><path d="M92 -10.6 C120 -10 137 3 143 21 L131 26 C127 16 120 13 108 15 z" fill="#c33246" /><circle cx="138.6" cy="27" r="9.4" fill="#fff" /><path d="M131.2 31 a9.4 9.4 0 0 0 14.4 1.8" stroke="#c9d3f2" strokeWidth="2.6" strokeLinecap="round" fill="none" /></Lop>
      <Lop c="">
        <defs><linearGradient id={`${u}mu`} x1="60" y1="-10" x2="110" y2="34" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#f2616d" /><stop offset="1" stopColor="#c02f45" /></linearGradient></defs>
        <path d="M42 33 C46 6 74 -14 104 -9 C113 -7.4 118 -3 120 3 C122 9 118 11 114 13 C122 19 127 27 127 33 z" fill={`url(#${u}mu)`} />
        <path d="M39 38 Q36 27 47 27 Q52 20 61 24 Q69 17 78 22 Q86 16 94 22 Q103 17 109 24 Q119 21 122 28 Q133 28 129 38 Q127 45 117 42 Q108 47 99 42 Q91 47 83 42 Q74 47 66 42 Q57 47 50 43 Q41 45 39 38 z" fill="#fff" /><path d="M46 41.6 Q52 44.6 60 42.4 M70 43.4 Q76 45 83 42 M92 43.6 Q99 45 106 42.6 M113 42.6 Q122 44 127.6 38.6" stroke="#cdd6f3" strokeWidth="2.4" strokeLinecap="round" fill="none" />
        <path d="M57 4 Q66 -9 82 -12 Q96 -14 104 -9.4 Q98 -4 90 -5.6 Q83 -2 76 -3 Q68 4 57 4 z" fill="#fff" />
      </Lop></>);
    // Khăn đóng: vành khăn xếp nhiều nếp, chữ nhân ở giữa trán, đỉnh để hở
    case 'tet': return (<Lop c="">
      <defs><linearGradient id={`${u}do`} x1="0" y1="2" x2="0" y2="40" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#ef4b4b" /><stop offset="1" stopColor="#b91f2e" /></linearGradient></defs>
      <path d="M37 40 C31 16 52 1 84 0 C116 1 137 16 131 40 C118 32.6 101 30 84 30 C67 30 50 32.6 37 40z" fill={`url(#${u}do)`} />
      <ellipse cx="84" cy="7.4" rx="31" ry="6.4" fill="#8e1524" /><ellipse cx="84" cy="9" rx="26.4" ry="4.6" fill="#aebaff" />
      {lung ? <path d="M36 33 C50 24 66 22 84 22 C102 22 118 24 132 33 M37 25 C52 17 68 15.6 84 15.6 C100 15.6 116 17 131 25" stroke="#8e1524" strokeWidth="1.8" fill="none" /> : <path d="M36 34 C48 25.6 62 23.4 74 24 L84 29.6 L94 24 C106 23.4 120 25.6 132 34 M36.4 27.6 C49 19.6 62 17.6 73 18 L84 24 L95 18 C106 17.6 119 19.6 131.6 27.6 M40 20.6 C51 14.6 62 13.6 72 14 L84 18.6 L96 14 C106 13.6 117 14.6 128 20.6" stroke="#8e1524" strokeWidth="1.9" strokeLinejoin="round" fill="none" />}
      <path d="M37 40 C50 32.6 67 30 84 30 C101 30 118 32.6 131 40" stroke="#ffcf4d" strokeWidth="3.4" strokeLinecap="round" fill="none" /><path d="M53 7.4 A31 6.4 0 0 1 115 7.4" stroke="#ffcf4d" strokeWidth="2.6" fill="none" />
      {!lung && <circle cx="84" cy="33" r="4.6" fill="#ffcf4d" stroke="#c98a12" strokeWidth="1.2" />}
    </Lop>);
    case 'xuan': return (<Lop c="">
      <path d="M30 45 C38 24 58 13 84 12 C110 13 130 24 138 45" stroke="#6fbf7f" strokeWidth="4" strokeLinecap="round" fill="none" />
      <LaXanh x={43} y={28} g={-150} k={0.8} /><LaXanh x={66} y={14} g={-60} k={0.7} /><LaXanh x={96} y={13} g={-40} k={0.8} /><LaXanh x={139} y={44} g={50} k={0.9} />
      <Hoa x={37} y={36} r={8.6} mau="#ffc3d8" xoay={10} /><Hoa x={57} y={19} r={7} mau="#ffe1ec" xoay={40} /><Hoa x={80} y={11} r={8} mau="#ffc3d8" /><Hoa x={103} y={14} r={9} mau="#ffe1ec" xoay={20} /><Hoa x={121} y={25} r={12} mau="#ffb0cb" xoay={-14} /><Hoa x={135} y={41} r={9} mau="#ffd3e2" xoay={30} />
    </Lop>);
    case 'ha': return (<Lop c="">
      <path d="M50 30 C48 2 66 -10 84 -10 C102 -10 120 2 118 30z" fill="#f4d488" /><path d="M58 6 Q84 -2 110 6 M53 15 Q84 7 115 15" stroke="#d9ae55" strokeWidth="1.8" fill="none" />
      <path d="M50 21 Q84 11 118 21 L118.4 31 Q84 22 49.6 31z" fill="#ef6070" />
      <ellipse cx="84" cy="33.6" rx="64" ry="10.4" fill="#f4d488" /><path d="M24 36 Q84 53 144 36 M34 31 Q84 41 134 31" stroke="#d9ae55" strokeWidth="1.9" strokeLinecap="round" fill="none" />
      {!lung && <><path d="M46 21 h27 q3 0 2.4 3 q-1.6 11 -13.4 11 q-13 0 -16.6 -11 q-1 -3 .6 -3z M95 21 h27 q1.6 0 .6 3 q-3.6 11 -16.6 11 q-11.8 0 -13.4 -11 q-.6 -3 2.4 -3z" fill="#26305c" stroke="#141937" strokeWidth="1.6" /><path d="M75 23.6 Q84 19.6 93 23.6" stroke="#141937" strokeWidth="3.2" fill="none" /><path d="M52 24.4 l8 0 M101 24.4 l8 0" stroke="#8fd3ff" strokeWidth="2.6" strokeLinecap="round" /></>}
    </Lop>);
    case 'thu': return <Lop c=""><LaPhong x={128} y={29} k={1.35} g={28} /><LaPhong x={113} y={18} k={0.95} g={-16} mau="#f2b03d" /></Lop>;
    case 'trungThu': return (<Lop c="">
      <path d="M60 18 C46 -2 44 -26 54 -31 C66 -33 73 -8 73 14z" fill="#fff" stroke="#d6dcf5" strokeWidth="1.6" /><path d="M61.5 9 C53 -6 51 -22 56 -25 C63 -25 67.6 -6 68 8z" fill="#ffb7cb" />
      <path d="M95 14 C95 -8 102 -30 114 -28 C119 -26 118 -20 115 -16 C124 -14 131 -8 129 -3 C122 -2 112 2 108 18z" fill="#fff" stroke="#d6dcf5" strokeWidth="1.6" strokeLinejoin="round" /><path d="M100 10 C101 -6 106 -21 112 -22 C113 -18 110 -12 108 -8 C105 -2 104 4 104.4 11z" fill="#ffb7cb" />
      <path d="M36 36 C46 18 62 11 84 11 C106 11 122 18 132 36" stroke="#ffc548" strokeWidth="6.4" strokeLinecap="round" fill="none" /><path d={sao(84, 12, 8.6)} fill="#e5405e" stroke="#ffe08a" strokeWidth="1.6" strokeLinejoin="round" />
    </Lop>);
    case 'halloween': return (<Lop c="">
      <defs><linearGradient id={`${u}pt`} x1="60" y1="-26" x2="110" y2="34" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#8d5bd6" /><stop offset="1" stopColor="#4d2a94" /></linearGradient></defs>
      <path d="M52 32 C62 12 70 -6 80 -18 C90 -29 108 -30 121 -20 C124 -17 122 -13 118 -14 C108 -16 104 -12 106 -3 C108 10 112 22 117 32z" fill={`url(#${u}pt)`} /><path d="M106 -3 Q97 -4 92 -10" stroke="#3a1f73" strokeWidth="2" strokeLinecap="round" fill="none" />
      <path d="M56 24 Q84 33 114.4 23.4 L117.4 33 Q84 43 51.6 33z" fill="#ff9a3d" />{!lung && <rect x="75" y="25.6" width="17" height="13" rx="2.4" fill="none" stroke="#ffe08a" strokeWidth="3.2" />}
      <path d="M22 37 Q50 26.6 55 31.6 Q84 42 114 31.6 Q120 26.6 146 37 Q120 48 84 48 Q48 48 22 37z" fill="#5c35a8" /><path d="M31 38.4 Q84 51 137 38.4" stroke="#8d5bd6" strokeWidth="2" strokeLinecap="round" fill="none" opacity=".8" />
      <path d={sao(78, 6, 4.4)} fill="#ffe08a" /><path d={sao(95, 14, 3)} fill="#ffe08a" />
    </Lop>);
    case 'namMoi': return <Lop c=""><MuGiay nen="#3b3f8f" soc="#ffcf4d" hoaTiet={<path d="M75.2 -9 L91.4 -11.4 M69 2.4 L98.6 -1.4 M62.6 13.6 L105.4 9 M57.6 22.6 L111 18.8" stroke="#ffcf4d" strokeWidth="3.8" strokeLinecap="round" />} ngon={<path d={sao(84, -25, 9.4)} fill="#ffe08a" stroke="#e0a41c" strokeWidth="1.4" strokeLinejoin="round" />} /></Lop>;
    case 'sinhNhat': return <Lop c=""><MuGiay nen="#46b8d8" soc="#ff7d93" hoaTiet={<>{([[84, -8, 3, '#fff'], [77, 5, 3.4, '#ffe08a'], [92, 6, 3.2, '#ff9db5'], [70, 17, 3.2, '#fff'], [85, 18, 3.6, '#ff9db5'], [100, 18, 3.2, '#ffe08a']] as const).map(([x, y, r, m]) => <circle key={`${x}${y}`} cx={x} cy={y} r={r} fill={m} />)}</>} ngon={<><circle cx="84" cy="-23" r="8" fill="#ffd166" /><path d="M78 -27 l3 2 M84 -30 v3 M90 -27 l-3 2 M79 -18 l3 -2 M89 -18 l-3 -2" stroke="#e0a41c" strokeWidth="1.6" strokeLinecap="round" /></>} /></Lop>;
    case 'valentine': return <Lop c=""><g transform="rotate(16 114 24)"><path d="M114 24 C100 8 86 10 87 23 C87 37 101 38 114 24z M114 24 C128 8 142 10 141 23 C141 37 127 38 114 24z" fill="#ff7d9c" stroke="#d94a70" strokeWidth="1.6" strokeLinejoin="round" /><path d="M92 19 Q99 21 105 24 M92 29 Q99 27 105 24 M136 19 Q129 21 123 24 M136 29 Q129 27 123 24" stroke="#d94a70" strokeWidth="1.6" strokeLinecap="round" fill="none" /><path d={tim(114, 25, 1.15)} fill="#e5405e" stroke="#fff" strokeWidth="1.8" /></g></Lop>;
    case 'phuNu': return <Lop c=""><LaXanh x={128} y={36} g={38} k={1.1} /><LaXanh x={104} y={20} g={-155} k={0.95} /><Hong x={119} y={27} r={11.6} /><Hong x={104} y={17} r={7} mau="#ff8fa6" /></Lop>;
    default: return null;
  }
}

// ── Ở cổ và trước ngực ──
export function DoCo({ d, lung, tayCo }: { d: DoRobot | null; lung: boolean; /** đang cầm cờ thì thôi cài huy hiệu */ tayCo: boolean }) {
  if (d === 'thu') return <Lop c=""><path d="M100 106 L117 104 L120 143 L103 145z" fill="#c9622b" /><path d="M101.6 122 L118.6 120.4 M102.4 131 L119.4 129.4" stroke="#f6d9a8" strokeWidth="3.6" /><path d="M104 145 v6 M109 144.6 v6.4 M114 144.2 v6.2 M119 143.6 v5.6" stroke="#c9622b" strokeWidth="2.8" strokeLinecap="round" /><path d="M46 103 Q84 118 122 103 Q127 109 122 115 Q84 127 46 115 Q41 109 46 103z" fill="#e07a3a" /><path d="M56 107.6 l-1.6 9 M67 110.4 l-1 9.4 M78 111.8 v9.6 M90 111.8 v9.6 M101 110.4 l1 9.4 M112 107.6 l1.6 9" stroke="#c05c25" strokeWidth="2" strokeLinecap="round" /></Lop>;
  if (d === 'tet') return <Lop c=""><path d="M53 101 Q84 113 115 101 Q118 106 114 110 Q84 121 54 110 Q50 106 53 101z" fill="#d5303a" /><path d="M54 110 Q84 121 114 110" stroke="#ffcf4d" strokeWidth="2.8" strokeLinecap="round" fill="none" />{!lung && <circle cx="84" cy="112.6" r="3.2" fill="#ffcf4d" stroke="#c98a12" strokeWidth="1" />}</Lop>;
  if (d === 'quocLe' && !lung && !tayCo) return <Lop c=""><rect x="50.6" y="108.4" width="10.6" height="7.4" rx="1.2" fill="#da251d" /><path d={sao(55.9, 112.1, 2.7, 0.4)} fill="#ffff00" /></Lop>;
  return null;
}
export const TuyetVai = () => <Lop c=""><path d="M37 111 Q38 103.6 46 104.6 Q54 104 54.6 110.4 Q50 113.6 46 111.6 Q41 114.6 37 111 z M113.4 110.4 Q114 104 122 104.6 Q130 103.6 131 111 Q127 114.6 122 111.6 Q118 113.6 113.4 110.4 z" fill="#fff" /></Lop>;

/** Thứ cầm tay lúc đứng rảnh, thay cho hai tay buông. null = tay không. Tay phải hoặc hai tay; robot vẫn chớp mắt, nhìn theo chuột như thường. */
export function doCam(d: DoRobot | null): ReactNode {
  const trai = <Tay d="M46 114 L41.5 128" x={41} y={130} />;
  if (d === 'phuNu') return <Lop c=""><path d="M71 139 L84 116 L97 139 Q84 148 71 139z" fill="#fff4e2" stroke="#e6cfae" strokeWidth="1.6" /><path d="M76 118 L84 134 M84 114 V134 M92 118 L84 134" stroke="#4faf6d" strokeWidth="2.6" strokeLinecap="round" /><LaXanh x={70} y={116} g={-150} k={0.7} /><LaXanh x={98} y={116} g={-30} k={0.7} /><Hong x={73} y={112} r={7.6} mau="#ff8fa6" /><Hong x={95} y={112} r={7.6} mau="#ffb3c1" /><Hong x={84} y={107} r={8.8} /><path d="M76 135 q8 5 16 0" stroke="#e5405e" strokeWidth="3.4" strokeLinecap="round" fill="none" /><Tay d="M47 114 Q43 130 67 136" x={70} y={136} /><Tay d="M121 114 Q125 130 101 136" x={98} y={136} /></Lop>;
  if (d === 'trungThu') return <Lop c="">{trai}<path d="M137 126 L148 78" stroke="#b07a3c" strokeWidth="3.4" strokeLinecap="round" /><path d="M148 79 V88" stroke="#c98a12" strokeWidth="1.6" /><circle cx="148" cy="103" r="15.4" fill="#ffd166" opacity=".28" /><path d={sao(148, 103, 15.6)} fill="#e5405e" stroke="#ffe08a" strokeWidth="2.2" strokeLinejoin="round" /><path d={sao(148, 103, 8)} fill="#ffb43d" /><path d="M148 118 v7 M145 118 v5.4 M151 118 v5.4" stroke="#ffb43d" strokeWidth="1.8" strokeLinecap="round" /><Tay d="M122 114 Q130 120 135 126" x={136.5} y={127} /></Lop>;
  if (d === 'quocLe') return <Lop c="">{trai}<path d="M137 132 L146 78" stroke="#a9793f" strokeWidth="3" strokeLinecap="round" /><path d="M146.2 78.4 L171.4 82.6 L168.6 99.4 L143.4 95.2z" fill="#da251d" /><path d={sao(157.4, 89, 5.6, 0.4)} fill="#ffff00" transform="rotate(9 157.4 89)" /><Tay d="M122 114 Q130 120 135 126" x={136.5} y={127} /></Lop>;
  if (d === 'valentine') return <Lop c="">{trai}<path d={tim(137, 111, 1.55)} fill="#ff5f7e" stroke="#d94a70" strokeWidth="1.8" /><path d="M129 106 q1.6 -4.4 5 -4" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" fill="none" opacity=".85" /><Tay d="M122 114 Q128 122 133 122" x={135.5} y={122} /></Lop>;
  return null;
}

/** Ngủ theo mùa: thu đắp lá, Halloween trùm khăn ma, hè phe phẩy quạt. Vẽ sau tay, đè lên thân. null = ngủ như thường. */
export function doNgu(d: DoRobot | null): ReactNode {
  if (d === 'thu') return <Lop c="">{([[44, 150, 1.2, -30, '#e8763a'], [60, 143, 1.3, 14, '#f2b03d'], [78, 139, 1.35, -12, '#d9562f'], [97, 141, 1.3, 24, '#e8763a'], [113, 147, 1.25, -20, '#f2b03d'], [126, 153, 1.05, 34, '#d9562f'], [70, 152, 1.2, 40, '#e8763a'], [89, 153, 1.25, -8, '#f2b03d'], [106, 155, 1.05, 12, '#d9562f'], [54, 157, 1, 18, '#f2b03d']] as const).map(([x, y, k, g, m]) => <LaPhong key={`${x}${y}`} x={x} y={y} k={k} g={g} mau={m} />)}</Lop>;
  if (d === 'halloween') return <Lop c=""><path d="M38 116 Q42 100 60 103 Q84 111 108 103 Q126 100 130 116 L134 152 q-6 8 -12.4 1 q-6.4 7 -12.8 0 q-6.4 7 -12.4 0 q-6.4 7 -12.4 0 q-6.4 7 -12.8 0 q-6.4 7 -12.4 0 q-6.4 7 -12.8 0 q-6 6 -11.6 -1z" fill="#fff" stroke="#cdd6f3" strokeWidth="1.8" /><ellipse cx="73" cy="124" rx="4.4" ry="6" fill="#26305c" /><ellipse cx="95" cy="124" rx="4.4" ry="6" fill="#26305c" /><path d="M79 136 q5 4.6 10 0" stroke="#26305c" strokeWidth="2.8" strokeLinecap="round" fill="none" /></Lop>;
  if (d === 'ha') return <><Lop c=""><Tay d="M47 114 Q44 128 66 132" x={70} y={132} /></Lop><Lop c="cmr-quat"><path d="M126 121 L139 92" stroke="#c98a12" strokeWidth="4" strokeLinecap="round" /><path d="M131 104 C112 92 114 66 136 60 C158 58 164 84 146 99 Q139 105 131 104z" fill="#7fd0b0" stroke="#3f9a7a" strokeWidth="1.8" /><path d="M136 100 L124 72 M137.6 99 L137 64 M139.6 98 L152 72" stroke="#3f9a7a" strokeWidth="1.6" strokeLinecap="round" /><Tay d="M121 114 Q126 120 125 122" x={126} y={121} /></Lop></>;
  return null;
}
/** Con đang ngủ theo mùa có vẽ lại tay không: hè thì tay phải cầm quạt. */
export const nguThayTay = (d: DoRobot | null) => d === 'ha';
