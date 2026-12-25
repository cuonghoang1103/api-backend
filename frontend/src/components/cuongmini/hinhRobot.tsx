/**
 * Bản vẽ CuongMini: đầu, mặt, thân, tay chân, đồ vật. Khung 168×165. Dáng và chỗ đặt tay chân ở dang.ts; đồ đội theo mùa ở doDoi.tsx.
 * Mặt do chủ web duyệt 24/12/2026: lúc nghỉ là nửa vầng phẳng trên, KHÔNG miệng, màu dịu. Đừng vẽ mắt chấm tròn sáng, đừng cho cười suốt ("đáng sợ").
 */
import type { ReactNode } from 'react';
import type { KieuMat, KieuMieng, KieuNguc } from './dang';

export type { DangRobot, ViecRobot } from './dang';

const M = 'var(--cmr-eye)'; const NET = { stroke: M, strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' } as const;
const Doi = ({ ve }: { ve: (x: number, s: 1 | -1) => ReactNode }) => <>{ve(65, -1)}{ve(103, 1)}</>;
/** Mắt nửa vầng, mí cong mềm, cho các nét đang diễn. `cao` 0..1 = mở tới đâu. */
const nua = (x: number, cao = 1) => { const y = 75 + (1 - cao) * 8; const h = 2.6 + 2.8 * cao; return `M${x - 11.4} ${y} C${x - 11.4} ${y - h * 0.74} ${x - 8.4} ${y - h * 0.94} ${x} ${y - h} C${x + 8.4} ${y - h * 0.94} ${x + 11.4} ${y - h * 0.74} ${x + 11.4} ${y} v${2.2 * cao} a11.4 ${4.6 + 6.4 * cao} 0 0 1 -22.8 0 z`; };
/** Mắt lúc nghỉ, chủ web chọn trong sáu phương án. Đừng đổi hình. */
const phang = (x: number) => `M${x - 11} 74 h22 a2.5 2.5 0 0 1 2.5 2.5 v4 a13.5 13.5 0 0 1 -27 0 v-4 a2.5 2.5 0 0 1 2.5 -2.5 z`;
const cong = (y1: number, y2: number, w: number) => <Doi ve={(x) => <path key={x} d={`M${x - 10} ${y1} Q${x} ${y2} ${x + 10} ${y1}`} {...NET} strokeWidth={w} />} />;
const may = (x: number, xa: number, ya: number, xb: number, yb: number) => <path d={`M${x + xa} ${ya} Q${x} ${Math.min(ya, yb) - 3} ${x + xb} ${yb}`} {...NET} strokeWidth="3.2" opacity=".8" />;

export function MatRobot({ k }: { k: KieuMat }) {
  switch (k) {
    case 'nghi': return <Doi ve={(x) => <path key={x} d={phang(x)} fill={M} />} />;
    case 'mo': return <Doi ve={(x) => <path key={x} d={nua(x)} fill={M} />} />;
    case 'lim': return <Doi ve={(x) => <path key={x} d={nua(x, 0.78)} fill={M} />} />;
    case 'cui': return <Doi ve={(x) => <path key={x} d={nua(x, 0.42)} fill={M} />} />;
    case 'nham': return cong(77.5, 83.6, 5);
    case 'cuoi': return cong(81.5, 69, 5.6);
    case 'ngap': return cong(79.5, 74, 4.8);
    case 'nheo': return <Doi ve={(x, s) => <path key={x} d={`M${x + 7.6 * s} 70.6 L${x - 6.6 * s} 77 L${x + 7.6 * s} 83.4`} {...NET} strokeWidth="5.2" />} />;
    case 'nhay': return <><path d="M55 77.5 Q65 83.6 75 77.5" {...NET} strokeWidth="5" /><path d={nua(103, 0.78)} fill={M} /></>;
    case 'chong': return <Doi ve={(x) => <path key={x} d={`M${x} 77 m-1.5 0 a2 2 0 1 1 3.6 1.6 a5 5 0 1 1 -7.4 -4 a8.6 8.6 0 1 1 3.6 12.8`} {...NET} strokeWidth="3.2" />} />;
    case 'gian': return <Doi ve={(x, s) => <g key={x}><path d={nua(x, 0.6)} fill={M} /><path d={`M${x - 9 * s} 70.5 L${x + 8.6 * s} 64`} {...NET} strokeWidth="4" /></g>} />;
    case 'buon': return <Doi ve={(x, s) => <g key={x}><path d={nua(x, 0.62)} fill={M} /><path d={`M${x - 8 * s} 66 L${x + 7.4 * s} 69.6`} {...NET} strokeWidth="3.2" opacity=".8" /></g>} />;
    case 'lech': return <><path d={nua(65)} fill={M} />{may(65, -8, 63.6, 8, 62.4)}<path d={nua(103, 0.55)} fill={M} />{may(103, -8, 68.4, 8, 70)}</>;
    case 'ngac': return <Doi ve={(x) => <g key={x}><path d={nua(x)} fill={M} />{may(x, -7.6, 63, 7.6, 63)}</g>} />;
    case 'dui': return <><path d="M55 78 Q65 83.4 75 78" {...NET} strokeWidth="5" /><path d={nua(103, 0.4)} fill={M} /></>;
    case 'ngai': return <Doi ve={(x, s) => <path key={x} d={`M${x - 9} ${80 + s} Q${x} 73.4 ${x + 9} ${80 - s}`} {...NET} strokeWidth="4.8" />} />;
    case 'che': return null;
  }
}
export function MiengRobot({ k }: { k: KieuMieng | null }) {
  switch (k) {
    case 'cuoi': return <path d="M79.4 92.4 Q84 96.4 88.6 92.4" {...NET} strokeWidth="3.1" />;
    case 'to': return <path d="M77.6 90 h12.8 a6.4 6.4 0 0 1 -12.8 0 z" fill={M} />;
    case 'o': return <ellipse cx="84" cy="94" rx="3.8" ry="4.4" fill={M} />;
    case 'nho': return <path d="M81.4 93 h5.2" {...NET} strokeWidth="3" />;
    case 'noi': return <ellipse cx="84" cy="93.4" rx="4" ry="3" fill={M} />;
    case 'mim': return <path d="M80 94 h8" {...NET} strokeWidth="3.1" />;
    case 'buon': return <path d="M79.6 95.6 Q84 91.6 88.4 95.6" {...NET} strokeWidth="3.1" />;
    case 'song': return <path d="M77 94 q2.4 -3.4 4.7 0 q2.3 3.4 4.6 0 q2.3 -3.4 4.7 0" {...NET} strokeWidth="3" />;
    case 'ngap': return <ellipse cx="84" cy="93.4" rx="6.4" ry="6.6" fill={M} />;
    case 'phung': return <><circle cx="51" cy="90" r="9.6" fill="#ff9db5" opacity=".85" /><circle cx="117" cy="90" r="9.6" fill="#ff9db5" opacity=".85" /><ellipse cx="84" cy="94" rx="3" ry="2.6" fill={M} /></>;
    case 'ngai': return <><ellipse cx="51" cy="90" rx="10" ry="6" fill="#ff86a6" opacity=".8" /><ellipse cx="117" cy="90" rx="10" ry="6" fill="#ff86a6" opacity=".8" /><path d="M79 93 q2.5 3.2 5 0 q2.5 3.2 5 0" {...NET} strokeWidth="2.9" /></>;
    case 'tho': return <ellipse cx="84" cy="93.6" rx="3" ry="2.5" fill={M} />;
    case 'le': return <><path d="M78.4 90.6 h11.2 a5.6 5.6 0 0 1 -11.2 0 z" fill={M} /><ellipse cx="84" cy="95.6" rx="3.6" ry="2.8" fill="#ff9db5" /></>;
    default: return null; // lúc nghỉ không có miệng: cười suốt trông đáng sợ
  }
}
/** Màn hình nhỏ trên ngực. */
export function NgucRobot({ k = 'dau', dem = 0 }: { k?: KieuNguc; dem?: number }) {
  const t = { ...NET, strokeWidth: 3.2 };
  switch (k) {
    case 'tim': return <path d="M84 128.6 C74 121.4 76.6 113.8 81 114.4 q2.2 .3 3 2.6 q.8 -2.3 3 -2.6 C91.4 113.8 94 121.4 84 128.6 z" fill="#ff9db5" />;
    case 'den': return <>{[70, 79.3, 88.6, 97.9].map((x, i) => <rect key={x} x={x - 2.8} y="118.4" width="5.6" height="5.6" rx="1.8" fill={M} opacity={i === dem % 4 ? 1 : 0.24} />)}</>;
    case 'hoi': return <><path d="M80 117.4 a4.2 4.2 0 1 1 6 3.9 q-2 .9 -2 2.4" {...t} /><circle cx="84" cy="127.6" r="1.8" fill={M} /></>;
    case 'pin': return <><rect x="70" y="115" width="24" height="13" rx="3.4" {...t} strokeWidth="2.6" /><path d="M97.6 119.4 v4.2" {...t} /><rect x="73.2" y="118.2" width="4.6" height="6.6" rx="1.2" fill="#ff8f86" /></>;
    case 'mang': return <><path d="M74 119 Q84 111.5 94 119 M78.4 123.4 Q84 119.4 89.6 123.4" {...t} strokeWidth="2.8" opacity=".5" /><path d="M76 128 L92 113.6" {...t} stroke="#ff8f86" strokeWidth="2.8" /></>;
    case 'song': return <>{[72, 78, 84, 90, 96].map((x, i) => { const c = [5, 11, 15, 9, 6][(i + dem * 2) % 5]; return <rect key={x} x={x - 1.6} y={121.3 - c / 2} width="3.2" height={c} rx="1.6" fill={M} />; })}</>;
    case 'trang': return <path d="M88.6 115.4 a7 7 0 1 0 3.4 9.4 a5.6 5.6 0 0 1 -3.4 -9.4 z" fill={M} opacity=".55" />;
    default: return <><path d="M71 116.4 l5.2 4.6 l-5.2 4.6" {...t} strokeWidth="3.4" /><rect x="81.5" y="123.2" width="14.5" height="3.4" rx="1.7" fill={M} /></>;
  }
}
export const Lop = ({ children }: { c?: string; children: ReactNode }) => <g>{children}</g>;

// ── Đồ vật. Gốc (0,0) là chỗ bàn tay cầm, hoặc giữa hai bàn tay ──
const tuyet = { fill: '#fff', stroke: '#8dbdf0', strokeWidth: 1.6 } as const; const L = { strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' } as const;
const sao = (r: number, t = 0.42) => `M${Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5; const q = i % 2 ? r * t : r; return `${(Math.cos(a) * q).toFixed(2)} ${(Math.sin(a) * q).toFixed(2)}`; }).join(' L')}z`;
const zz = (x: number, y: number, k: number, o: number) => <path key={x} d={`M${x} ${y} h${11 * k} l${-11 * k} ${12 * k} h${11 * k}`} {...L} stroke="var(--cmr-z)" strokeWidth={4.2 * k} opacity={o} />;
const ngu = (n: number) => <>{n >= 1 && zz(30, 22, 1.15, n === 3 ? 0.35 : 1)}{n >= 2 && zz(12, -2, 1.55, 1)}{n >= 3 && zz(-12, -34, 2.05, 1)}</>;
const tua = (m: string) => <g fill={m} stroke={m} strokeWidth="3" strokeLinejoin="round"><path d="M0 -19 L5 -10 L15 -13 L11 -3 L20 2 L10.4 6 L12 16 L3 11 L-4 19 L-6.4 9 L-17 10 L-11 1.6 L-18 -6 L-8 -8 L-8 -18 z" /><circle r="5.4" fill="#fff" stroke="none" opacity=".5" /></g>;
const bong = (ds: ReadonlyArray<readonly [number, number, number]>) => <>{ds.map(([x, y, r]) => <g key={y}><circle cx={x} cy={y} r={r} fill="#cfeaff" fillOpacity=".3" stroke="#8cc6f5" strokeWidth="1.8" /><path d={`M${x - r * 0.5} ${y - r * 0.15} a${r * 0.55} ${r * 0.55} 0 0 1 ${r * 0.42} ${-r * 0.42}`} {...L} stroke="#fff" strokeWidth="1.8" /></g>)}</>;
const TRANG_SACH = <><path d="M0 -6 Q-15 -14 -33 -10 V15 Q-15 11 0 19 Q15 11 33 15 V-10 Q15 -14 0 -6 z" fill="#ff9f5a" /><path d="M0 -3 Q-14 -10.6 -30 -7.4 V11.8 Q-14 8.4 0 15.6 z M0 -3 Q14 -10.6 30 -7.4 V11.8 Q14 8.4 0 15.6 z" fill="#fff7ea" /><path d="M-25 -2 l17 3.4 M-25 3.4 l17 3.4 M8 1.4 l17 -3.4 M8 6.8 l17 -3.4" {...L} stroke="#c7b7d8" strokeWidth="2" /></>;
export const VAT: Record<string, ReactNode> = {
  coc: <><path d="M-17 -11 h34 v16 a10 10 0 0 1 -10 10 h-14 a10 10 0 0 1 -10 -10 z" fill="#ef6070" /><path d="M-17 -11 h8.6 v26 a10 10 0 0 1 -8.6 -10 z" fill="#ff8590" /><ellipse cy="-11" rx="17" ry="4.2" fill="#7a4632" /><circle cx="-5" cy="-12" r="3.1" fill="#fff4e6" /><circle cx="4.4" cy="-11" r="2.6" fill="#fff4e6" /></>,
  sach: TRANG_SACH, sachLat: <>{TRANG_SACH}<path d="M0 -3 Q7 -22 14 -15 V4 Q7 0 0 15.6 z" fill="#ffe6c7" stroke="#e8c79b" strokeWidth="1" /></>,
  sachKhep: <g transform="rotate(-8)"><rect x="-19" y="-15" width="38" height="30" rx="4" fill="#ef6070" /><rect x="-16" y="-12.5" width="33" height="25" rx="2.6" fill="#fff7ea" /><rect x="-19" y="-15" width="7" height="30" rx="3" fill="#c93f52" /><path d="M-7 -5 h18 M-7 1 h13" {...L} stroke="#c7b7d8" strokeWidth="2.4" /></g>,
  vo: <><path d="M-39 -12 L0 -7.4 L39 -12 L43 8 L0 13.6 L-43 8 z" fill="#5a68d8" /><path d="M-36 -13 Q-17 -15.6 0 -9 Q17 -15.6 36 -13 L39.6 4.6 Q18 2 0 9 Q-18 2 -39.6 4.6 z" fill="#fffaf0" /><path d="M0 -9 V9" stroke="#d9cfe6" strokeWidth="2" /><path d="M-29 -7 l19 2.4 M-30 -1.6 l20 2.4 M9 -5 l17 -2" {...L} stroke="#b9b2dd" strokeWidth="2.2" /></>,
  but: <><path d="M0 0 L12 -23" {...L} stroke="#ffc548" strokeWidth="5.2" /><path d="M0 0 L1.8 -3.4" {...L} stroke="#3d3560" strokeWidth="4" /></>,
  goi: <g transform="rotate(-4)"><rect x="-30" y="-19" width="60" height="37" rx="14" fill="#fff4e2" stroke="#e6cfae" strokeWidth="2" /><path d="M4 -9 a9 9 0 1 0 5 11.6 a7.2 7.2 0 0 1 -5 -11.6 z" fill="#ffc548" /><path d={sao(4.4, 0.36)} transform="translate(-17 -6)" fill="#8494f4" /></g>,
  may: <><path d="M-17 -13 h7 l3 -5 h13 l3 5 h9 a5 5 0 0 1 5 5 v18 a5 5 0 0 1 -5 5 h-36 a5 5 0 0 1 -5 -5 v-18 a5 5 0 0 1 5 -5 z" fill="#ffb64a" /><path d="M-22 -4 h45 v5 h-45 z" fill="#f2904a" /><circle r="10" fill="#fff" /><circle r="6.8" fill="#2b3566" /><circle cx="-2.2" cy="-2.4" r="2.1" fill="#fff" opacity=".85" /></>,
  chop: <><path d={sao(38, 0.34)} fill="#fffbe0" opacity=".95" /><circle r="12" fill="#fff" /></>,
  lo: <><rect x="-8" y="-12" width="16" height="20" rx="4.4" fill="#ff7d93" /><rect x="-6" y="-17" width="12" height="6" rx="2" fill="#ffc548" /><path d="M-4 -3 h8" {...L} stroke="#fff" strokeWidth="2.4" /></>,
  que: <><path d="M0 0 L-14 -8" {...L} stroke="#ff7d93" strokeWidth="4" /><circle cx="-20" cy="-11.4" r="6.4" fill="#dff4ff" fillOpacity=".5" stroke="#ff7d93" strokeWidth="3.2" /></>,
  bong1: bong([[74, 82, 6], [62, 70, 4]]), bong2: bong([[70, 72, 7], [54, 56, 9], [40, 44, 5]]), bong3: bong([[62, 40, 8], [42, 20, 10], [22, 4, 6], [70, 14, 5]]),
  ngonV: <path d="M-3.6 -6 L-7.6 -21 M3.6 -6.6 L6.6 -22" {...L} stroke="var(--cmr-body-light)" strokeWidth="6.2" />,
  banTay: <><ellipse cy="-3" rx="15.4" ry="13" fill="var(--cmr-body-light)" /><path d="M-5 -13.4 v8 M4.6 -13.4 v8" {...L} stroke="var(--cmr-tay)" strokeWidth="2.2" /></>,
  tuaT: tua('#ff7d93'), tuaP: tua('#ffc548'),
  taiNghe: null, // vẽ trong lớp đầu
  cauTay: <circle r="10" {...tuyet} />, cauDau: <><circle r="19" {...tuyet} /><path d="M14 -4 A15 15 0 0 1 -6 14" {...L} stroke="#c9d8f4" strokeWidth="4" /></>,
  /** lòng bàn tay ngửa lên, đón đồ từ trên rơi xuống */ longTay: <ellipse cy="-3" rx="6.2" ry="3.7" fill="#e3e8ff" />,
  bongTuyet: <path d="M0 -8 v16 M-7 -4 l14 8 M7 -4 l-14 8" {...L} stroke="var(--cmr-tuyet)" strokeWidth="2.6" />,
  z0: ngu(0), z1: ngu(1), z2: ngu(2), z3: ngu(3),
};
/** Ngón nắm vẽ đè lên đồ cầm tay: lòng bàn tay ở sau, đồ ở giữa, ngón ở trước. */
const nam = (goc: number) => <g transform={`rotate(${goc}) scale(.84)`} fill="var(--cmr-body-light)" stroke="#7687f0" strokeWidth="1">{[-8.2, -2.7, 2.8].map((y) => <rect key={y} x="-8" y={y} width="16" height="5.8" rx="2.9" />)}</g>;
export const NAM: Partial<Record<string, ReactNode>> = { but: nam(27.5), que: nam(-60), lo: nam(0) };
/** Tai nghe ôm lấy đầu mây, vẽ trong lớp đầu. */
export const TaiNghe = () => <><path d="M28 72 C26 26 56 9.5 84 9.5 C112 9.5 142 26 140 72" stroke="#ffb64a" strokeWidth="6" strokeLinecap="round" fill="none" /><rect x="18" y="61" width="15" height="30" rx="7.5" fill="#f2904a" /><rect x="135" y="61" width="15" height="30" rx="7.5" fill="#f2904a" /><rect x="21.6" y="66" width="4.4" height="15" rx="2.2" fill="#ffd9a8" /></>;
