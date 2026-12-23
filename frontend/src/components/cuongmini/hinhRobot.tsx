/**
 * Bản vẽ CuongMini (gốc, 24/12/2026). Mọi nơi trên web dùng đúng con này; sửa hình thì sửa ở đây.
 * Khung 168×165. Đầu mây tâm (84,64), màn hình mặt 36..132 × 47..104, thân tâm (84,122), vai (47,113) và (121,113).
 * Màu lấy từ biến --cmr-* đặt trên `.cmr`. Biểu cảm nằm ở mắt, miệng, tay và màn hình nhỏ trên ngực; không treo gì trên đầu.
 *
 * MỖI PHẦN CỬ ĐỘNG LÀ MỘT <Lop> (thẻ span xếp chồng, bên trong là svg đứng yên). Hoạt hình đặt trên span: Chrome chạy nó ở luồng hợp thành,
 * còn đặt vào phần tử bên trong svg thì cả trang phải dựng khung liên tục (đo 23/12: luồng chính 1,5% lên 15,6%).
 */
import { createContext, useContext, type ReactNode } from 'react';
import type { CamXucCuongMini } from './CuongMiniRobot';

/** Việc nhỏ lúc rảnh (dieuKhienRobot.ts chọn) và lúc bị chọc. */
export type ViecRobot = 'vay' | 'cacao' | 'sach' | 'taiNghe' | 'tuyet' | 'ngap' | 'nhot' | 'nhay';
/** Dáng đứng yên theo số khung, cho nơi tự lo chuyển động (cảnh mùa đông). Số khung: dapTuyet 0..3 · truot 0..2 · ngoi 0..1 · hungTuyet 0..3. */
export type DangRobot = 'dapTuyet' | 'truot' | 'ngoi' | 'hungTuyet';
export interface HinhProps { mood: CamXucCuongMini; viec: ViecRobot | null; dang?: DangRobot; khung?: number }

/** Con đứng yên (avatar trong danh sách, có khi hàng trăm con) gộp mọi lớp vào MỘT svg cho nhẹ trang. */
export const Phang = createContext(false);
export const Hinh = ({ children }: { children: ReactNode }) => (useContext(Phang) ? <>{children}</> : <svg viewBox="0 0 168 165" focusable="false" aria-hidden>{children}</svg>);
export const Bao = ({ c, children, style }: { c: string; children: ReactNode; style?: { transform: string } }) => (useContext(Phang) ? <g data-lop={c || undefined}>{children}</g> : <span className={c} style={style}>{children}</span>);
export const Lop = ({ c, children }: { c: string; children: ReactNode }) => <Bao c={`cmr-lop ${c}`.trim()}><Hinh>{children}</Hinh></Bao>;

const M = 'var(--cmr-eye)'; const NET = { stroke: M, strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' } as const;
const Doi = ({ ve }: { ve: (x: number, s: 1 | -1) => ReactNode }) => <>{ve(65, -1)}{ve(103, 1)}</>;
/** Mắt nửa vầng, mí hơi cong, đáy tròn: nét riêng của CuongMini. `cao` 0..1 = mở tới đâu. */
const nua = (x: number, cao = 1) => { const y = 74 + (1 - cao) * 8; const h = 3 + 3.4 * cao; return `M${x - 12.4} ${y} C${x - 12.4} ${y - h * 0.74} ${x - 9} ${y - h * 0.94} ${x} ${y - h} C${x + 9} ${y - h * 0.94} ${x + 12.4} ${y - h * 0.74} ${x + 12.4} ${y} v${2.6 * cao} a12.4 12.4 0 0 1 -24.8 0 z`; };
const Sang = ({ x }: { x: number }) => <><circle cx={x - 4.6} cy="76" r="3.1" fill="#fff" opacity=".92" /><circle cx={x + 4.8} cy="82.6" r="1.5" fill="#fff" opacity=".6" /></>;
const cong = (y1: number, y2: number, w: number) => <Doi ve={(x) => <path key={x} d={`M${x - 10.3} ${y1} Q${x} ${y2} ${x + 10.3} ${y1}`} {...NET} strokeWidth={w} />} />;

export function Mat({ mood, viec, dang, khung = 0, nhay }: HinhProps & { nhay: boolean }) {
  const cuoi = <Lop c="">{cong(82, 67.5, 6)}</Lop>; const nham = <Lop c="">{cong(77.5, 84.5, 5)}</Lop>;
  const nhan = <Lop c=""><Doi ve={(x, s) => <path key={x} d={`M${x + 8 * s} 70 L${x - 7 * s} 77 L${x + 8 * s} 84`} {...NET} strokeWidth="5.5" />} /></Lop>;
  if (dang) {
    if (dang === 'truot') return khung === 2 ? null : cuoi;
    if ((dang === 'dapTuyet' && khung === 3) || (dang === 'ngoi' && khung === 1)) return cuoi;
    if (dang === 'hungTuyet' && khung === 2) return nhan;
    if (dang === 'hungTuyet' && khung === 3) return <Lop c=""><Doi ve={(x) => <path key={x} d={`M${x} 77 m-1.5 0 a2 2 0 1 1 3.6 1.6 a5 5 0 1 1 -7.4 -4 a8.6 8.6 0 1 1 3.6 12.8`} {...NET} strokeWidth="3" />} /></Lop>;
    const lech = dang === 'dapTuyet' ? `translate(${khung % 2 ? 3 : -3} 4)` : dang === 'hungTuyet' ? 'translate(2 -5)' : 'translate(0 2)';
    return <Lop c=""><g transform={lech}><Doi ve={(x) => <g key={x}><path d={nua(x, dang === 'hungTuyet' && khung === 1 ? 0.5 : 1)} fill={M} />{!(dang === 'hungTuyet' && khung === 1) && <Sang x={x} />}</g>} /></g></Lop>;
  }
  if (viec === 'nhot') return nhan;
  if (viec === 'ngap') return <Lop c="">{cong(79.5, 73.5, 4.8)}</Lop>;
  if (viec === 'cacao' || viec === 'taiNghe') return nham;
  if (viec === 'vay' || viec === 'nhay' || mood === 'vui' || mood === 'vay' || mood === 'mung' || mood === 'noi') return cuoi;
  if (mood === 'ngu' || nhay) return nham;
  if (mood === 'buon' || mood === 'matMang' || mood === 'lo' || mood === 'boiRoi') return (<Lop c=""><Doi ve={(x, s) => (<g key={x}>
    <path d={nua(x, mood === 'boiRoi' && s === 1 ? 0.6 : 0.88)} fill={M} />{!(mood === 'boiRoi' && s === 1) && <g transform="translate(0 1.6)"><Sang x={x} /></g>}
    <path d={mood === 'boiRoi' ? (s === 1 ? `M${x - 8} 62.5 Q${x} 56.5 ${x + 9} 60.5` : `M${x - 8} 62.5 L${x + 8} 62.5`) : `M${x - 9 * s} 59.5 L${x + 8 * s} 64`} {...NET} strokeWidth="3.6" opacity=".85" />
  </g>)} /></Lop>);
  if (viec === 'sach') return <Lop c="cmr-doc"><Doi ve={(x) => <path key={x} d={nua(x, 0.5)} fill={M} />} /></Lop>;
  return <Lop c="cmr-nhin"><Doi ve={(x) => <g key={x}><path d={nua(x, mood === 'nghi' ? 0.86 : 1)} fill={M} /><Sang x={x} /></g>} /></Lop>;
}

export function Mieng({ mood, viec, dang, khung = 0 }: HinhProps) {
  const to = 'M76.5 89 h15 a7.5 7.5 0 0 1 -15 0 z'; const cuoi = <Lop c=""><path d="M78 92 Q84 97.4 90 92" {...NET} strokeWidth="3.4" /></Lop>;
  if (dang) {
    if (dang === 'truot') return khung === 2 ? null : <Lop c=""><path d={to} fill={M} /></Lop>;
    if (dang === 'dapTuyet') return khung === 3 ? <Lop c=""><path d={to} fill={M} /></Lop> : cuoi;
    if (dang === 'hungTuyet') return <Lop c="">{khung === 0 ? <><path d={to} fill={M} /><ellipse cx="84" cy="96" rx="4.2" ry="3" fill="#ff9db5" /></> : khung === 1 ? <path d="M80 95 q2 -3 4 0 q2 3 4 0" {...NET} strokeWidth="3.2" /> : khung === 2 ? <ellipse cx="84" cy="93" rx="7" ry="6" fill={M} /> : <path d="M78 95 q3 -4 6 0 q3 4 6 0" {...NET} strokeWidth="3.2" />}</Lop>;
    return cuoi;
  }
  if (viec === 'ngap') return <Lop c="cmr-ngap"><ellipse cx="84" cy="93" rx="6" ry="5.5" fill={M} /></Lop>;
  if (viec === 'nhot' || viec === 'nhay' || mood === 'mung' || mood === 'vui') return <Lop c=""><path d={to} fill={M} /></Lop>;
  if (mood === 'noi') return <Lop c="cmr-mieng"><path d="M78 90 h12 a6 6 0 0 1 -12 0 z" fill={M} /></Lop>;
  if (mood === 'buon' || mood === 'matMang' || mood === 'lo') return <Lop c=""><path d="M79 96 Q84 91.5 89 96" {...NET} strokeWidth="3.4" /></Lop>;
  if (mood === 'boiRoi' || mood === 'nghi') return <Lop c=""><path d="M81 94 h6.5" {...NET} strokeWidth="3.4" /></Lop>;
  if (mood === 'ngu') return <><Lop c=""><circle cx="84" cy="94" r="2.4" fill={M} /></Lop><Lop c="cmr-bot"><circle cx="95" cy="93" r="7" fill="#bfe9ff" opacity=".78" /></Lop></>;
  return cuoi;
}

/** Màn hình nhỏ trên ngực: nơi báo trạng thái, thay cho mọi thứ từng treo trên đầu. */
export function Nguc({ mood, viec, dang, khung }: HinhProps) {
  const t = { ...NET, strokeWidth: 3.2 };
  if (dang === 'truot' && khung === 2) return null;
  if (!dang && mood === 'nghi') { const o = (x: number, k?: number) => <rect key={x} x={x - 2.8} y="118.4" width="5.6" height="5.6" rx="1.8" fill={M} opacity={k} />; return <><Lop c="">{[70, 79.3, 88.6, 97.9].map((x) => o(x, 0.24))}</Lop><Lop c="cmr-den">{o(70)}</Lop></>; }
  if (!dang && mood === 'boiRoi') return <Lop c=""><path d="M80 117.4 a4.2 4.2 0 1 1 6 3.9 q-2 .9 -2 2.4" {...t} /><circle cx="84" cy="127.6" r="1.8" fill={M} /></Lop>;
  if (!dang && mood === 'buon') return <><Lop c=""><rect x="70" y="115" width="24" height="13" rx="3.4" {...t} strokeWidth="2.6" /><path d="M97.6 119.4 v4.2" {...t} /></Lop><Lop c="cmr-can"><rect x="73.2" y="118.2" width="4.6" height="6.6" rx="1.2" fill="#ff8f86" /></Lop></>;
  if (!dang && mood === 'matMang') return <Lop c=""><path d="M74 119 Q84 111.5 94 119 M78.4 123.4 Q84 119.4 89.6 123.4" {...t} strokeWidth="2.8" opacity=".5" /><path d="M76 128 L92 113.6" {...t} stroke="#ff8f86" strokeWidth="2.8" /></Lop>;
  if ((!dang && (mood === 'vui' || mood === 'mung')) || viec === 'nhay' || (dang === 'dapTuyet' && khung === 3)) return <Lop c={dang ? '' : 'cmr-tim'}><path d="M84 128.6 C74 121.4 76.6 113.8 81 114.4 q2.2 .3 3 2.6 q.8 -2.3 3 -2.6 C91.4 113.8 94 121.4 84 128.6 z" fill="#ff9db5" /></Lop>;
  if (viec === 'taiNghe') return <>{[[72, 84, 96], [78, 90]].map((n, i) => <Lop key={i} c={`cmr-song cmr-song${i}`}>{n.map((x) => <rect key={x} x={x - 1.6} y={x === 84 ? 113.6 : 115.6} width="3.2" height={x === 84 ? 15.6 : 11.6} rx="1.6" fill={M} />)}</Lop>)}</>;
  return <><Lop c=""><path d="M71 116.4 l5.2 4.6 l-5.2 4.6" {...t} strokeWidth="3.4" /></Lop><Lop c={mood === 'noi' && !dang ? 'cmr-nhap' : ''}><rect x="81.5" y="123.2" width="14.5" height="3.4" rx="1.7" fill={M} /></Lop></>;
}

/** Một cánh tay: từ vai tới bàn tay. */
const Tay = ({ d, x, y }: { d: string; x: number; y: number }) => <><path d={d} stroke="var(--cmr-tay)" strokeWidth="16.5" strokeLinecap="round" strokeLinejoin="round" fill="none" /><circle cx={x} cy={y} r="9" fill="var(--cmr-body-light)" /></>;
const T0 = <Tay d="M46 114 L41.5 128" x={41} y={130} />; const P0 = <Tay d="M122 114 L126.5 128" x={127} y={130} />;
const GIO = <><Tay d="M46 114 Q34 104 30 92" x={29.5} y={90} /><Tay d="M122 114 Q134 104 138 92" x={138.5} y={90} /></>;
const coc = (y: number) => <g transform={`translate(0 ${y})`}><path d="M66 119 h36 v17 a10 10 0 0 1 -10 10 h-16 a10 10 0 0 1 -10 -10 z" fill="#ef6070" /><path d="M66 119 h9 v27 a10 10 0 0 1 -9 -10 z" fill="#ff8590" /><ellipse cx="84" cy="119" rx="18" ry="4.4" fill="#7a4632" /><circle cx="79" cy="118" r="3.2" fill="#fff4e6" /><circle cx="88" cy="119" r="2.7" fill="#fff4e6" /><Tay d={`M47 ${114 - y} Q43 134 60 134`} x={62} y={134} /><Tay d={`M121 ${114 - y} Q125 134 108 134`} x={106} y={134} /></g>;

/** Tay và đồ vật, vẽ sau đầu để giơ lên không chui ra sau. */
export function TayVaDo({ mood, viec, dang, khung = 0 }: HinhProps) {
  if (dang === 'ngoi') return <Lop c="">{coc(khung === 1 ? -19 : 0)}</Lop>;
  if (dang === 'truot') return <Lop c=""><Tay d="M46 114 Q32 114 22 106" x={20} y={105} /><Tay d="M122 114 Q136 112 146 102" x={148} y={101} /></Lop>;
  if (dang === 'dapTuyet') return <Lop c="">{khung === 3 ? GIO : khung % 2 ? <><Tay d="M46 114 Q34 118 26 126" x={24} y={128} /><Tay d="M122 114 Q104 124 60 134" x={57} y={135} /></> : <><Tay d="M46 114 Q32 112 20 112" x={18} y={112} /><Tay d="M122 114 Q104 118 64 122" x={60} y={122} /></>}</Lop>;
  if (dang === 'hungTuyet') return <Lop c="">{khung === 0 ? <><Tay d="M47 114 Q33 118 30 104" x={30} y={102} /><Tay d="M121 114 Q136 118 139 102" x={139} y={100} /></> : khung === 2 ? <><Tay d="M47 114 Q38 126 28 134" x={26} y={136} /><Tay d="M121 114 Q130 126 140 134" x={142} y={136} /></> : khung === 1 ? <>{T0}<Tay d="M121 114 Q128 108 108 102" x={104} y={101} /></> : <>{T0}{P0}</>}</Lop>;
  if (viec === 'cacao') return <><Lop c="cmr-uong">{coc(0)}</Lop><Lop c="cmr-khoi"><path d="M77 111 q-4 -5 0 -9 q4 -4 0 -9 M91 111 q-4 -5 0 -9 q4 -4 0 -9" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" fill="none" /></Lop></>;
  if (viec === 'sach') return (<>
    <Lop c=""><path d="M84 128 Q68 119 50 123 V149 Q68 145 84 153 Q100 145 118 149 V123 Q100 119 84 128 z" fill="#ff9f5a" /><path d="M84 131 Q69 123 53.5 126 V145.5 Q69 142.5 84 149.5 z M84 131 Q99 123 114.5 126 V145.5 Q99 142.5 84 149.5 z" fill="#fff7ea" /><path d="M59 131.5 l17 3.4 M59 136.6 l17 3.4 M92 134.9 l17 -3.4 M92 140 l17 -3.4" stroke="#c7b7d8" strokeWidth="2" strokeLinecap="round" /></Lop>
    <Lop c="cmr-lat"><path d="M84 131 Q99 123 114.5 126 V145.5 Q99 142.5 84 149.5 z" fill="#ffe6c7" /></Lop><Lop c=""><Tay d="M47 114 Q40 128 48 138" x={50} y={139} /><Tay d="M121 114 Q128 128 120 138" x={118} y={139} /></Lop></>);
  if (viec === 'tuyet') return <><Lop c=""><Tay d="M47 114 Q33 118 32 104" x={32} y={102} /><Tay d="M121 114 Q136 118 137 102" x={137} y={100} /></Lop><Lop c="cmr-bong"><path d="M138 72 v16 M131 76 l14 8 M145 76 l-14 8" stroke="var(--cmr-tuyet)" strokeWidth="2.6" strokeLinecap="round" /></Lop></>;
  if (viec === 'ngap') return <><Lop c="">{T0}</Lop><Lop c="cmr-che"><Tay d="M121 114 Q128 108 108 100" x={104} y={99} /></Lop></>;
  if (viec === 'nhot') return <Lop c=""><Tay d="M47 114 Q43 122 60 124" x={62} y={124} /><Tay d="M121 114 Q125 122 108 124" x={106} y={124} /></Lop>;
  if (mood === 'nghi') return <Lop c="">{T0}<Tay d="M121 115 Q127 121 111 111" x={107} y={108} /></Lop>;
  if (mood === 'noi') return (<>
    <Lop c=""><path d="M46 137 L84 141.5 L122 137 L126 157 L84 162.5 L42 157 z" fill="#5a68d8" /><path d="M49 136 Q68 133.5 84 140 Q100 133.5 119 136 L122.5 153.5 Q101 151 84 158 Q67 151 45.5 153.5 z" fill="#fffaf0" /><path d="M84 140 V158" stroke="#d9cfe6" strokeWidth="2" /><path d="M56 142 l19 2.2 M55 147 l20 2.2 M93 144.6 l9 -1.2" stroke="#b9b2dd" strokeWidth="2.2" strokeLinecap="round" /><Tay d="M47 114 Q38 128 48 141" x={50} y={142} /></Lop>
    <Lop c="cmr-dong"><path d="M93 149.6 l19 -2.4" stroke="#7d6fe0" strokeWidth="2.4" strokeLinecap="round" /></Lop>
    <Lop c="cmr-viet"><path d="M95 149 L107 127" stroke="#ffc548" strokeWidth="5.4" strokeLinecap="round" /><path d="M95 149 L96.6 146" stroke="#3d3560" strokeWidth="4" strokeLinecap="round" /><Tay d="M121 114 Q125 128 106 136" x={104} y={136} /></Lop></>);
  if (mood === 'mung' || viec === 'nhay') return <Lop c="">{GIO}</Lop>;
  if (mood === 'vay' || mood === 'vui' || viec === 'vay') return <><Lop c="">{T0}</Lop><Lop c="cmr-vay"><Tay d="M122 114 Q139 111 142 96" x={142.5} y={94} /></Lop></>;
  return <Lop c="">{T0}{P0}</Lop>;
}

/** Chân: đứng, trượt một chân, hoặc ngồi bệt. */
export function Chan({ dang, khung }: Pick<HinhProps, 'dang' | 'khung'>) {
  const f = 'var(--cmr-body-light)';
  if (dang === 'ngoi') return <><ellipse cx="58" cy="149" rx="14" ry="9.6" fill={f} /><ellipse cx="110" cy="149" rx="14" ry="9.6" fill={f} /></>;
  if (dang === 'truot' && khung === 1) return <><path d="M99 138 Q112 146 126 142" stroke={f} strokeWidth="18" strokeLinecap="round" fill="none" /><rect x="66" y="134" width="20" height="22" rx="9.6" fill={f} /></>;
  return <><rect x="60" y="134" width="20" height="22" rx="9.6" fill={f} /><rect x="88" y="134" width="20" height="22" rx="9.6" fill={f} /></>;
}

/** Tai nghe ôm lấy đầu mây. */
export const TaiNghe = () => (<Lop c=""><path d="M24 74 C20 20 58 5 84 5 C110 5 148 20 144 74" stroke="#ffb64a" strokeWidth="6.5" strokeLinecap="round" fill="none" /><rect x="13" y="60" width="17" height="33" rx="8.5" fill="#f2904a" /><rect x="138" y="60" width="17" height="33" rx="8.5" fill="#f2904a" /><rect x="17" y="65" width="5" height="17" rx="2.5" fill="#ffd9a8" /></Lop>);

/** Mũ Noel và tuyết: luôn có trong DOM, chỉ hiện khi <html data-mua="dong"> hoặc `.cmr[data-mu]` (cuongMiniRobot.css). Chóp mũ là lớp riêng để đung đưa. */
export const MuNoel = ({ u }: { u: string }) => (<Bao c="cmr-noel">
  <Lop c="cmr-mu-chop"><path d="M96 4 L122 4 L136 22 L131 38 L106 38 z" fill="#8f2236" /><path d="M92 -10.6 C120 -10 137 3 143 21 L131 26 C127 16 120 13 108 15 z" fill="#c33246" /><circle cx="138.6" cy="27" r="9.4" fill="#fff" /><path d="M131.2 31 a9.4 9.4 0 0 0 14.4 1.8" stroke="#c9d3f2" strokeWidth="2.6" strokeLinecap="round" fill="none" /></Lop>
  <Lop c="">
    <path d="M42 33 C46 6 74 -14 104 -9 C113 -7.4 118 -3 120 3 C122 9 118 11 114 13 C122 19 127 27 127 33 z" fill={`url(#${u}mu)`} />
    <path d="M39 38 Q36 27 47 27 Q52 20 61 24 Q69 17 78 22 Q86 16 94 22 Q103 17 109 24 Q119 21 122 28 Q133 28 129 38 Q127 45 117 42 Q108 47 99 42 Q91 47 83 42 Q74 47 66 42 Q57 47 50 43 Q41 45 39 38 z" fill="#fff" /><path d="M46 41.6 Q52 44.6 60 42.4 M70 43.4 Q76 45 83 42 M92 43.6 Q99 45 106 42.6 M113 42.6 Q122 44 127.6 38.6" stroke="#cdd6f3" strokeWidth="2.4" strokeLinecap="round" fill="none" />
    <path d="M57 4 Q66 -9 82 -12 Q96 -14 104 -9.4 Q98 -4 90 -5.6 Q83 -2 76 -3 Q68 4 57 4 z" fill="#fff" />
  </Lop>
</Bao>);
export const TuyetVai = () => <Bao c="cmr-noel"><Lop c=""><path d="M37 111 Q38 103.6 46 104.6 Q54 104 54.6 110.4 Q50 113.6 46 111.6 Q41 114.6 37 111 z M113.4 110.4 Q114 104 122 104.6 Q130 103.6 131 111 Q127 114.6 122 111.6 Q118 113.6 113.4 110.4 z" fill="#fff" /></Lop></Bao>;
export const LapLanh = () => <Lop c="cmr-lap-lanh"><g fill="#ffd675">{[[14, 40, 1], [158, 40, 1.2], [160, 72, 0.8]].map(([x, y, k]) => <path key={x + y} transform={`translate(${x} ${y}) scale(${k})`} d="M0 -8 L2 -2 L8 0 L2 2 L0 8 L-2 2 L-8 0 L-2 -2 z" />)}</g></Lop>;
