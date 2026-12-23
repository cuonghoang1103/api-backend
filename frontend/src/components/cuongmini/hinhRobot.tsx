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
export type ViecRobot = 'vay' | 'cacao' | 'sach' | 'taiNghe' | 'tuyet' | 'ngap' | 'nhot' | 'nhay'
  /* lúc rảnh */ | 'nhayMat' | 'nhunNhay' | 'chupAnh' | 'bongBong' | 'khuya' | 'viet'
  /* phản xạ (giacQuan.ts) */ | 'ngu' | 'giat' | 'dui' | 'toMo' | 'bitMat' | 'doi' | 'chong' | 'coVu' | 'ngacNhien' | 'ngai' | 'ruHoc';
/** Dáng đứng yên theo số khung, cho nơi tự lo chuyển động (cảnh mùa đông). Số khung: dapTuyet 0..3 · truot 0..2 · ngoi 0..1 · hungTuyet 0..3 · nem 0 lấy đà, 1 ném · cam 0 giơ cao, 1 ngang ngực (nơi gọi tự vẽ thứ được cầm). */
export type DangRobot = 'dapTuyet' | 'truot' | 'ngoi' | 'hungTuyet' | 'nem' | 'cam';
export interface HinhProps { mood: CamXucCuongMini; viec: ViecRobot | null; dang?: DangRobot; khung?: number }

/** Con đứng yên (avatar trong danh sách, có khi hàng trăm con) gộp mọi lớp vào MỘT svg cho nhẹ trang. */
export const Phang = createContext(false);
export const Hinh = ({ children }: { children: ReactNode }) => (useContext(Phang) ? <>{children}</> : <svg viewBox="0 0 168 165" focusable="false" aria-hidden>{children}</svg>);
export const Bao = ({ c, children, style }: { c: string; children: ReactNode; style?: { transform: string } }) => (useContext(Phang) ? <g data-lop={c || undefined} transform={style ? style.transform.replace('deg)', ' 84 104)') : undefined}>{children}</g> : <span className={c} style={style}>{children}</span>);
export const Lop = ({ c, children }: { c: string; children: ReactNode }) => <Bao c={`cmr-lop ${c}`.trim()}><Hinh>{children}</Hinh></Bao>;

const M = 'var(--cmr-eye)'; const NET = { stroke: M, strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' } as const;
const Doi = ({ ve }: { ve: (x: number, s: 1 | -1) => ReactNode }) => <>{ve(65, -1)}{ve(103, 1)}</>;
type KieuMatNghi = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
/** ĐỔI MẶT NGHỈ = đổi một chữ ở đây; mọi nét mặt mở mắt khác theo cùng. Tạm dùng F trong lúc chủ web chọn (24/12/2026). */
export const MAT_DANG_DUNG = 'F' as KieuMatNghi;
/**
 * Mắt nửa vầng, mí cong mềm, hơi lim dim. `cao` 0..1 = mở tới đâu.
 * 24/12/2026, chủ web chê hai lần: mắt to mở trừng thì xấu, mắt chấm tròn sáng kèm miệng cười thì đáng sợ. Đừng vẽ mắt tròn, đừng thêm đốm sáng trắng;
 * lúc nghỉ không có miệng, chỉ cười khi chào, trả lời xong hoặc ăn mừng.
 */
const nuaCong = (x: number, cao = 1) => { const y = 75 + (1 - cao) * 8; const h = 2.6 + 2.8 * cao; return `M${x - 11.4} ${y} C${x - 11.4} ${y - h * 0.74} ${x - 8.4} ${y - h * 0.94} ${x} ${y - h} C${x + 8.4} ${y - h * 0.94} ${x + 11.4} ${y - h * 0.74} ${x + 11.4} ${y} v${2.2 * cao} a11.4 ${4.6 + 6.4 * cao} 0 0 1 -22.8 0 z`; };
/** Mắt của bản đầu tiên: phẳng trên, tròn dưới. */
const nuaPhang = (x: number, cao = 1) => { const y = 74 + (1 - cao) * 9; return `M${x - 11} ${y} h22 a2.5 2.5 0 0 1 2.5 2.5 v${4 * cao} a13.5 ${5 + 8.5 * cao} 0 0 1 -27 0 v${-4 * cao} a2.5 2.5 0 0 1 2.5 -2.5 z`; };
const nuaNho = (x: number, cao = 1) => `M${x - 8.4} ${78 + (1 - cao) * 3} h16.8 a8.4 ${3.6 + 6 * cao} 0 0 1 -16.8 0z`;
const nua = MAT_DANG_DUNG === 'A' ? nuaPhang : MAT_DANG_DUNG === 'C' || MAT_DANG_DUNG === 'E' ? nuaNho : nuaCong;
const cong = (y1: number, y2: number, w: number) => <Doi ve={(x) => <path key={x} d={`M${x - 10.3} ${y1} Q${x} ${y2} ${x + 10.3} ${y1}`} {...NET} strokeWidth={w} />} />;

/**
 * Mặt lúc nghỉ, sáu phương án chờ chủ web chọn (24/12/2026). Chọn xong thì giữ một, bỏ các nhánh kia. Context chỉ để vẽ bảng so sánh.
 * A nửa vầng như bản đầu · B gạch cong buồn ngủ · C hai chấm thấp, cách xa, má hồng · D cung nhạt hiền · E bầu dục có mí, hơi nhìn xuống ·
 * F bản 23/12 (mí cong), bỏ miệng cười.
 */
export const KieuMat = createContext<KieuMatNghi>(MAT_DANG_DUNG);
function MatNghi() {
  const k = useContext(KieuMat); const ma = (o: number) => <><ellipse cx="50" cy="91" rx="8" ry="4.8" fill="#ff9db5" opacity={o} /><ellipse cx="118" cy="91" rx="8" ry="4.8" fill="#ff9db5" opacity={o} /></>;
  if (k === 'B') return <Lop c="cmr-nhin"><Doi ve={(x) => <path key={x} d={`M${x - 9.5} 78 Q${x} 82.4 ${x + 9.5} 78`} {...NET} strokeWidth="5.4" />} />{ma(0.3)}</Lop>;
  if (k === 'C') return <Lop c="cmr-nhin"><ellipse cx="61" cy="82" rx="5" ry="5.6" fill={M} /><ellipse cx="107" cy="82" rx="5" ry="5.6" fill={M} />{ma(0.45)}</Lop>;
  if (k === 'D') return <Lop c="cmr-nhin"><g opacity=".82"><Doi ve={(x) => <path key={x} d={`M${x - 8.6} 81.5 Q${x} 72.5 ${x + 8.6} 81.5`} {...NET} strokeWidth="4.6" />} /></g>{ma(0.35)}</Lop>;
  if (k === 'E') return <Lop c="cmr-nhin"><g transform="translate(-1.5 3)"><Doi ve={(x) => <g key={x}><path d={`M${x - 8.4} 77 h16.8 a8.4 9.6 0 0 1 -16.8 0z`} fill={M} /><path d={`M${x - 10.4} 76.6 Q${x} 72.4 ${x + 10.4} 76.6`} {...NET} strokeWidth="3" opacity=".75" /></g>} /></g>{ma(0.28)}</Lop>;
  if (k === 'F') return <Lop c="cmr-nhin"><Doi ve={(x) => <g key={x}><path d={nuaCong(x)} fill={M} /><circle cx={x - 4.2} cy="76.4" r="2.3" fill="#fff" opacity=".55" /></g>} />{ma(0.25)}</Lop>;
  return <Lop c="cmr-nhin"><Doi ve={(x) => <path key={x} d={nuaPhang(x)} fill={M} />} /></Lop>;
}

export function Mat({ mood, viec, dang, khung = 0, nhay }: HinhProps & { nhay: boolean }) {
  const cuoi = <Lop c="">{cong(82, 67.5, 6)}</Lop>; const nham = <Lop c="">{cong(77.5, 84.5, 5)}</Lop>;
  const nhan = <Lop c=""><Doi ve={(x, s) => <path key={x} d={`M${x + 8 * s} 70 L${x - 7 * s} 77 L${x + 8 * s} 84`} {...NET} strokeWidth="5.5" />} /></Lop>;
  if (dang) {
    if (dang === 'truot') return khung === 2 ? null : cuoi;
    if ((dang === 'nem' && khung === 1) || dang === 'cam') return cuoi;
    if ((dang === 'dapTuyet' && khung === 3) || (dang === 'ngoi' && khung === 1)) return cuoi;
    if (dang === 'hungTuyet' && khung === 2) return nhan;
    if (dang === 'hungTuyet' && khung === 3) return <Lop c=""><Doi ve={(x) => <path key={x} d={`M${x} 77 m-1.5 0 a2 2 0 1 1 3.6 1.6 a5 5 0 1 1 -7.4 -4 a8.6 8.6 0 1 1 3.6 12.8`} {...NET} strokeWidth="3" />} /></Lop>;
    const lech = dang === 'dapTuyet' ? `translate(${khung % 2 ? 3 : -3} 4)` : dang === 'hungTuyet' ? 'translate(2 -4)' : dang === 'nem' ? 'translate(-4 -2)' : 'translate(0 2)';
    return <Lop c=""><g transform={lech}><Doi ve={(x) => <g key={x}><path d={nua(x, dang === 'hungTuyet' && khung === 1 ? 0.5 : 1)} fill={M} /></g>} /></g></Lop>;
  }
  if (viec === 'nhot') return nhan; if (viec === 'bitMat') return null;
  if (viec === 'ngu' || (mood === 'ngu' && !viec)) return nham;
  if (viec === 'viet' || viec === 'nhunNhay') return nham;
  if (viec === 'coVu') return cuoi;
  if (viec === 'ngai') return <Lop c=""><Doi ve={(x, s) => <path key={x} d={`M${x - 9} ${80 + s} Q${x} 73 ${x + 9} ${80 - s}`} {...NET} strokeWidth="5" />} /></Lop>;
  if (viec === 'chong') return <Doi ve={(x, s) => <Lop key={x} c={s === 1 ? 'cmr-xoay cmr-xoay1' : 'cmr-xoay'}><path d={`M${x} 77 m-1.5 0 a2 2 0 1 1 3.6 1.6 a5 5 0 1 1 -7.4 -4 a8.6 8.6 0 1 1 3.6 12.8`} {...NET} strokeWidth="3.4" /></Lop>} />;
  if (viec === 'doi') return <Lop c=""><g transform="translate(-3 1)"><Doi ve={(x, s) => <g key={x}><path d={nua(x, 0.62)} fill={M} /><path d={`M${x - 9 * s} 69 L${x + 9 * s} 62.5`} {...NET} strokeWidth="4.2" /></g>} /></g></Lop>;
  if (viec === 'dui') return <Lop c=""><path d="M55.7 78.5 Q65 83.5 74.3 78.5" {...NET} strokeWidth="5" /><path d={nua(103, 0.5)} fill={M} /></Lop>;
  if (viec === 'khuya') return <Lop c=""><Doi ve={(x, s) => <g key={x}><path d={nua(x, 0.36)} fill={M} /><path d={`M${x - 7 * s} 67 L${x + 7 * s} 69.4`} {...NET} strokeWidth="3" opacity=".7" /></g>} /></Lop>;
  if (viec === 'nhayMat') return <Lop c=""><path d={nua(65)} fill={M} /><path d="M93.7 80 Q103 70.5 112.3 80" {...NET} strokeWidth="5.4" /></Lop>;
  if (viec === 'chupAnh') return <Lop c=""><path d="M55.7 77 Q65 83 74.3 77" {...NET} strokeWidth="5" /><path d={nua(103)} fill={M} /></Lop>;
  if (viec === 'ngacNhien' || viec === 'giat') return <Lop c=""><Doi ve={(x) => <g key={x}><path d={nua(x)} fill={M} /><path d={`M${x - 7.5} 62.6 Q${x} 57 ${x + 7.5} 62.6`} {...NET} strokeWidth="3.4" opacity=".85" /></g>} /></Lop>;
  if (viec === 'toMo') return <Lop c="cmr-liec"><Doi ve={(x, s) => <g key={x}><path d={nua(x)} fill={M} />{s === 1 && <path d={`M${x - 7.5} 63.5 Q${x} 58 ${x + 7.5} 62`} {...NET} strokeWidth="3.4" opacity=".85" />}</g>} /></Lop>;
  if (viec === 'ngap') return <Lop c="">{cong(79.5, 73.5, 4.8)}</Lop>;
  if (viec === 'cacao' || viec === 'taiNghe') return nham;
  if (viec === 'vay' || viec === 'nhay' || mood === 'vui' || mood === 'vay' || mood === 'mung') return cuoi;
  if (mood === 'noi') return nham; // cúi nhìn trang vở đang viết
  if (nhay) return nham;
  if (mood === 'buon' || mood === 'matMang' || mood === 'lo' || mood === 'boiRoi') return (<Lop c=""><Doi ve={(x, s) => (<g key={x}>
    <path d={nua(x, mood === 'boiRoi' && s === 1 ? 0.6 : 0.88)} fill={M} />
    <path d={mood === 'boiRoi' ? (s === 1 ? `M${x - 8} 62.5 Q${x} 56.5 ${x + 9} 60.5` : `M${x - 8} 62.5 L${x + 8} 62.5`) : `M${x - 9 * s} 59.5 L${x + 8 * s} 64`} {...NET} strokeWidth="3.6" opacity=".85" />
  </g>)} /></Lop>);
  if (viec === 'bongBong') return <Lop c=""><Doi ve={(x) => <path key={x} d={nua(x, 0.55)} fill={M} />} /></Lop>;
  if (viec === 'sach') return <Lop c="cmr-doc"><Doi ve={(x) => <path key={x} d={nua(x, 0.5)} fill={M} />} /></Lop>;
  return <MatNghi />;
}

export function Mieng({ mood, viec, dang, khung = 0 }: HinhProps) {
  const to = 'M78 90.5 h12 a6 6 0 0 1 -12 0 z'; const cuoi = <Lop c=""><path d="M79.6 92.6 Q84 96.4 88.4 92.6" {...NET} strokeWidth="3" /></Lop>;
  if (dang) {
    if (dang === 'truot') return khung === 2 ? null : <Lop c=""><path d={to} fill={M} /></Lop>;
    if (dang === 'dapTuyet') return khung === 3 ? <Lop c=""><path d={to} fill={M} /></Lop> : null;
    if (dang === 'hungTuyet') return <Lop c="">{khung === 0 ? <><path d={to} fill={M} /><ellipse cx="84" cy="96" rx="4.2" ry="3" fill="#ff9db5" /></> : khung === 1 ? <path d="M80 95 q2 -3 4 0 q2 3 4 0" {...NET} strokeWidth="3.2" /> : khung === 2 ? <ellipse cx="84" cy="93" rx="7" ry="6" fill={M} /> : <path d="M78 95 q3 -4 6 0 q3 4 6 0" {...NET} strokeWidth="3.2" />}</Lop>;
    return (dang === 'nem' && khung === 1) || dang === 'cam' ? cuoi : null;
  }
  if (viec === 'ngap') return <Lop c="cmr-ngap"><ellipse cx="84" cy="93" rx="6" ry="5.5" fill={M} /></Lop>;
  if (viec === 'ngu' || (mood === 'ngu' && !viec)) return <Lop c="cmr-tho"><ellipse cx="84" cy="93.5" rx="3.6" ry="3" fill={M} /></Lop>;
  if (viec === 'doi') return <Lop c="cmr-phong"><circle cx="50" cy="91" r="10.5" fill="#ff9db5" opacity=".92" /><circle cx="117" cy="91" r="10.5" fill="#ff9db5" opacity=".92" /><path d="M78.5 95.5 Q83 90 87.5 95.5" {...NET} strokeWidth="3.8" /></Lop>;
  if (viec === 'chong') return <Lop c=""><path d="M75 94 q3 -4.4 6 0 q3 4.4 6 0 q3 -4.4 6 0" {...NET} strokeWidth="3.4" /></Lop>;
  if (viec === 'ngai') return <Lop c=""><ellipse cx="51" cy="90" rx="10.5" ry="6.2" fill="#ff86a6" opacity=".85" /><ellipse cx="117" cy="90" rx="10.5" ry="6.2" fill="#ff86a6" opacity=".85" /><path d="M78.5 93.5 q2.75 3.6 5.5 0 q2.75 3.6 5.5 0" {...NET} strokeWidth="3.2" /></Lop>;
  if (viec === 'ngacNhien' || viec === 'giat' || viec === 'bongBong') return <Lop c=""><ellipse cx="84" cy="94" rx={viec === 'bongBong' ? 3.4 : 4.4} ry={viec === 'bongBong' ? 3.2 : 5} fill={M} /></Lop>;
  if (viec === 'khuya' || viec === 'dui') return <Lop c=""><path d="M79 94 q2.5 -2.6 5 0 q2.5 2.6 5 0" {...NET} strokeWidth="3" /></Lop>;
  if (viec === 'nhayMat' || viec === 'vay' || mood === 'vay' || viec === 'cacao' || viec === 'taiNghe' || viec === 'nhunNhay') return cuoi;
  if (viec === 'coVu') return <Lop c=""><path d={to} fill={M} /></Lop>;
  if (viec === 'nhot' || viec === 'nhay' || mood === 'mung' || mood === 'vui') return <Lop c=""><path d={to} fill={M} /></Lop>;
  if (mood === 'noi') return <Lop c="cmr-mieng"><path d="M78 90 h12 a6 6 0 0 1 -12 0 z" fill={M} /></Lop>;
  if (mood === 'buon' || mood === 'matMang' || mood === 'lo') return <Lop c=""><path d="M79 96 Q84 91.5 89 96" {...NET} strokeWidth="3.4" /></Lop>;
  if (mood === 'boiRoi') return <Lop c=""><path d="M81 94 h6.5" {...NET} strokeWidth="3.4" /></Lop>;
  return null; // lúc nghỉ không có miệng: cười suốt trông đáng sợ
}

/** Màn hình nhỏ trên ngực: nơi báo trạng thái, thay cho mọi thứ từng treo trên đầu. */
export function Nguc({ mood, viec, dang, khung }: HinhProps) {
  const t = { ...NET, strokeWidth: 3.2 };
  if (dang === 'truot' && khung === 2) return null;
  if (!dang && mood === 'nghi') { const o = (x: number, k?: number) => <rect key={x} x={x - 2.8} y="118.4" width="5.6" height="5.6" rx="1.8" fill={M} opacity={k} />; return <><Lop c="">{[70, 79.3, 88.6, 97.9].map((x) => o(x, 0.24))}</Lop><Lop c="cmr-den">{o(70)}</Lop></>; }
  if (!dang && mood === 'boiRoi') return <Lop c=""><path d="M80 117.4 a4.2 4.2 0 1 1 6 3.9 q-2 .9 -2 2.4" {...t} /><circle cx="84" cy="127.6" r="1.8" fill={M} /></Lop>;
  if (!dang && mood === 'buon') return <><Lop c=""><rect x="70" y="115" width="24" height="13" rx="3.4" {...t} strokeWidth="2.6" /><path d="M97.6 119.4 v4.2" {...t} /></Lop><Lop c="cmr-can"><rect x="73.2" y="118.2" width="4.6" height="6.6" rx="1.2" fill="#ff8f86" /></Lop></>;
  if (!dang && mood === 'matMang') return <Lop c=""><path d="M74 119 Q84 111.5 94 119 M78.4 123.4 Q84 119.4 89.6 123.4" {...t} strokeWidth="2.8" opacity=".5" /><path d="M76 128 L92 113.6" {...t} stroke="#ff8f86" strokeWidth="2.8" /></Lop>;
  if ((!dang && (mood === 'vui' || mood === 'mung')) || viec === 'nhay' || viec === 'ngai' || viec === 'coVu' || (dang === 'dapTuyet' && khung === 3)) return <Lop c={dang ? '' : 'cmr-tim'}><path d="M84 128.6 C74 121.4 76.6 113.8 81 114.4 q2.2 .3 3 2.6 q.8 -2.3 3 -2.6 C91.4 113.8 94 121.4 84 128.6 z" fill="#ff9db5" /></Lop>;
  if (viec === 'ngu' || (mood === 'ngu' && !viec && !dang)) return <Lop c=""><path d="M88.6 115.4 a7 7 0 1 0 3.4 9.4 a5.6 5.6 0 0 1 -3.4 -9.4 z" fill={M} opacity=".55" /></Lop>;
  if (viec === 'taiNghe' || viec === 'nhunNhay') return <>{[[72, 84, 96], [78, 90]].map((n, i) => <Lop key={i} c={`cmr-song cmr-song${i}`}>{n.map((x) => <rect key={x} x={x - 1.6} y={x === 84 ? 113.6 : 115.6} width="3.2" height={x === 84 ? 15.6 : 11.6} rx="1.6" fill={M} />)}</Lop>)}</>;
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
  if (dang === 'nem') return <Lop c="">{khung === 1 ? <><Tay d="M46 114 Q30 106 16 96" x={13} y={94} /><Tay d="M122 114 Q128 122 134 130" x={136} y={132} /></> : <><Tay d="M46 114 Q34 110 24 114" x={22} y={114} /><Tay d="M122 114 Q144 106 146 84" x={146} y={81} /><circle cx="148" cy="67" r="10" fill="#fff" stroke="#8dbdf0" strokeWidth="1.6" /></>}</Lop>;
  if (dang === 'cam') return <Lop c="">{T0}{khung === 1 ? <Tay d="M121 114 Q134 120 124 108" x={123} y={106} /> : <Tay d="M122 114 Q138 106 140 86" x={140.5} y={83} />}</Lop>;
  if (viec === 'cacao') return <><Lop c="cmr-uong">{coc(0)}</Lop><Lop c="cmr-khoi"><path d="M77 111 q-4 -5 0 -9 q4 -4 0 -9 M91 111 q-4 -5 0 -9 q4 -4 0 -9" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" fill="none" /></Lop></>;
  if (viec === 'sach') return (<>
    <Lop c=""><path d="M84 128 Q68 119 50 123 V149 Q68 145 84 153 Q100 145 118 149 V123 Q100 119 84 128 z" fill="#ff9f5a" /><path d="M84 131 Q69 123 53.5 126 V145.5 Q69 142.5 84 149.5 z M84 131 Q99 123 114.5 126 V145.5 Q99 142.5 84 149.5 z" fill="#fff7ea" /><path d="M59 131.5 l17 3.4 M59 136.6 l17 3.4 M92 134.9 l17 -3.4 M92 140 l17 -3.4" stroke="#c7b7d8" strokeWidth="2" strokeLinecap="round" /></Lop>
    <Lop c="cmr-lat"><path d="M84 131 Q99 123 114.5 126 V145.5 Q99 142.5 84 149.5 z" fill="#ffe6c7" /></Lop><Lop c=""><Tay d="M47 114 Q40 128 48 138" x={50} y={139} /><Tay d="M121 114 Q128 128 120 138" x={118} y={139} /></Lop></>);
  if (viec === 'tuyet') return <><Lop c=""><Tay d="M47 114 Q33 118 32 104" x={32} y={102} /><Tay d="M121 114 Q136 118 137 102" x={137} y={100} /></Lop><Lop c="cmr-bong"><path d="M138 72 v16 M131 76 l14 8 M145 76 l-14 8" stroke="var(--cmr-tuyet)" strokeWidth="2.6" strokeLinecap="round" /></Lop></>;
  if (viec === 'ngap') return <><Lop c="">{T0}</Lop><Lop c="cmr-che"><Tay d="M121 114 Q128 108 108 100" x={104} y={99} /></Lop></>;
  if (viec === 'nhot') return <Lop c=""><Tay d="M47 114 Q43 122 60 124" x={62} y={124} /><Tay d="M121 114 Q125 122 108 124" x={106} y={124} /></Lop>;
  if (viec === 'dui') return <><Lop c="">{P0}</Lop><Lop c="cmr-dui"><Tay d="M47 114 Q36 100 58 84" x={62} y={81} /></Lop></>;
  if (viec === 'bitMat') return <Lop c="cmr-bit">{[[47, 41, 63], [121, 127, 105]].map(([a, b, x]) => <g key={x}><path d={`M${a} 114 Q${b} 98 ${x} 82`} stroke="var(--cmr-tay)" strokeWidth="16.5" strokeLinecap="round" fill="none" /><ellipse cx={x} cy="77" rx="16" ry="13" fill="var(--cmr-body-light)" /><path d={`M${x - 5} 66.5 v8 M${x + 4.5} 66.5 v8`} stroke="var(--cmr-tay)" strokeWidth="2.2" strokeLinecap="round" /></g>)}</Lop>;
  if (viec === 'doi') return <Lop c=""><Tay d="M47 113 Q44 127 84 126" x={90} y={125} /><Tay d="M121 113 Q124 129 82 131" x={77} y={132} /></Lop>;
  if (viec === 'chong') return <Lop c=""><Tay d="M46 114 Q36 118 28 112" x={26} y={111} /><Tay d="M122 114 Q132 120 141 116" x={143} y={115} /></Lop>;
  if (viec === 'ngai') return <Lop c=""><Tay d="M47 114 Q44 128 72 130" x={76} y={129} /><Tay d="M121 114 Q124 128 96 130" x={92} y={129} /></Lop>;
  if (viec === 'ngacNhien' || viec === 'giat') return <Lop c=""><Tay d="M46 114 Q36 108 40 98" x={41} y={96} /><Tay d="M122 114 Q132 108 128 98" x={127} y={96} /></Lop>;
  if (viec === 'coVu') return <>{([[-1, 'cmr-tua'], [1, 'cmr-tua cmr-tua1']] as const).map(([s, c]) => <Lop key={s} c={c}><g transform={s === 1 ? 'translate(168 0) scale(-1 1)' : undefined}><path d="M46 114 Q32 104 26 88" stroke="var(--cmr-tay)" strokeWidth="16.5" strokeLinecap="round" fill="none" /><g transform="translate(23 80)"><path d="M0 -17 L4.4 -8.6 L13.4 -11.6 L10 -2.8 L18 2 L9.4 5.4 L11 14.4 L2.8 10 L-3.6 17 L-5.8 8 L-15 9 L-9.8 1.4 L-16 -5.4 L-7 -7 L-7 -16 z" fill={s === 1 ? '#ffc548' : '#ff7d93'} strokeLinejoin="round" stroke={s === 1 ? '#ffc548' : '#ff7d93'} strokeWidth="3" /><circle r="5.2" fill="#fff" opacity=".55" /></g></g></Lop>)}</>;
  if (viec === 'nhayMat') return <><Lop c="">{T0}</Lop><Lop c="cmr-chu-v"><path d="M133 87 L129.5 72 M140 86.4 L143 71" stroke="var(--cmr-body-light)" strokeWidth="6.4" strokeLinecap="round" /><Tay d="M122 114 Q136 110 136 95" x={136.5} y={93} /></Lop></>;
  if (viec === 'nhunNhay') return <><Lop c="cmr-tay-nhun"><Tay d="M46 114 Q32 108 27 94" x={26} y={92} /></Lop><Lop c="cmr-tay-nhun cmr-tay-nhun1"><Tay d="M122 114 Q136 108 141 94" x={142} y={92} /></Lop></>;
  if (viec === 'chupAnh') return <Lop c="cmr-may"><path d="M88 66 h7 l3 -5 h12 l3 5 h8 a5 5 0 0 1 5 5 v18 a5 5 0 0 1 -5 5 h-33 a5 5 0 0 1 -5 -5 v-18 a5 5 0 0 1 5 -5 z" fill="#ffb64a" /><path d="M83 76 h43 v5 h-43 z" fill="#f2904a" /><circle cx="104" cy="79.5" r="10" fill="#fff" /><circle cx="104" cy="79.5" r="6.8" fill="#2b3566" /><circle cx="101.8" cy="77" r="2.2" fill="#fff" opacity=".85" /><Tay d="M47 114 Q52 104 78 92" x={82} y={90} /><Tay d="M121 114 Q134 106 128 92" x={127} y={88} /></Lop>;
  if (viec === 'bongBong') return <><Lop c="">{T0}</Lop><Lop c="cmr-que"><path d="M116 101 L103 92.5" stroke="#ff7d93" strokeWidth="4" strokeLinecap="round" /><circle cx="97.5" cy="89" r="6.4" fill="#dff4ff" fillOpacity=".5" stroke="#ff7d93" strokeWidth="3.4" /><Tay d="M121 114 Q131 112 120 104" x={118} y={103} /></Lop></>;
  if (viec === 'khuya') return <Lop c=""><g transform="rotate(-5 84 132)"><rect x="53" y="112" width="62" height="38" rx="14" fill="#fff4e2" stroke="#e6cfae" strokeWidth="2" /><path d="M88 122 a9 9 0 1 0 5 11.6 a7.2 7.2 0 0 1 -5 -11.6 z" fill="#ffc548" /><path d="M66 121 l1.4 3 l3 1.4 l-3 1.4 l-1.4 3 l-1.4 -3 l-3 -1.4 l3 -1.4 z" fill="#8494f4" /></g><Tay d="M47 114 Q40 128 58 134" x={61} y={134} /><Tay d="M121 114 Q128 128 110 132" x={107} y={132} /></Lop>;
  if (viec === 'ruHoc') return <><Lop c=""><g transform="rotate(-8 40 118)"><rect x="20" y="102" width="38" height="30" rx="4" fill="#ef6070" /><rect x="23" y="104.5" width="33" height="25" rx="2.6" fill="#fff7ea" /><rect x="20" y="102" width="7" height="30" rx="3" fill="#c93f52" /><path d="M32 112 h18 M32 118 h13" stroke="#c7b7d8" strokeWidth="2.4" strokeLinecap="round" /></g><Tay d="M47 114 Q40 122 42 128" x={42} y={128} /></Lop><Lop c="cmr-vay-goi"><Tay d="M122 114 Q140 112 144 98" x={145} y={96} /></Lop></>;
  if (viec === 'toMo') return <Lop c="">{T0}<Tay d="M121 115 Q128 118 116 108" x={113} y={105} /></Lop>;
  if (viec === 'ngu' || (mood === 'ngu' && !viec)) return <Lop c=""><Tay d="M47 114 Q44 128 66 132" x={70} y={132} /><Tay d="M121 114 Q124 128 102 132" x={98} y={132} /></Lop>;
  if (mood === 'nghi') return <Lop c="">{T0}<Tay d="M121 115 Q127 121 111 111" x={107} y={108} /></Lop>;
  if (mood === 'noi' || viec === 'viet') return (<>
    <Lop c=""><path d="M46 137 L84 141.5 L122 137 L126 157 L84 162.5 L42 157 z" fill="#5a68d8" /><path d="M49 136 Q68 133.5 84 140 Q100 133.5 119 136 L122.5 153.5 Q101 151 84 158 Q67 151 45.5 153.5 z" fill="#fffaf0" /><path d="M84 140 V158" stroke="#d9cfe6" strokeWidth="2" /><path d="M56 142 l19 2.2 M55 147 l20 2.2 M93 144.6 l9 -1.2" stroke="#b9b2dd" strokeWidth="2.2" strokeLinecap="round" /><Tay d="M47 114 Q38 128 48 141" x={50} y={142} /></Lop>
    <Lop c="cmr-dong"><path d="M93 149.6 l19 -2.4" stroke="#7d6fe0" strokeWidth="2.4" strokeLinecap="round" /></Lop>
    <Lop c="cmr-viet"><path d="M95 149 L107 127" stroke="#ffc548" strokeWidth="5.4" strokeLinecap="round" /><path d="M95 149 L96.6 146" stroke="#3d3560" strokeWidth="4" strokeLinecap="round" /><Tay d="M121 114 Q125 128 106 136" x={104} y={136} /></Lop></>);
  if (mood === 'mung' || viec === 'nhay') return <Lop c="">{GIO}</Lop>;
  if (mood === 'vay' || mood === 'vui' || viec === 'vay') return <><Lop c="">{T0}</Lop><Lop c="cmr-vay"><Tay d="M122 114 Q139 111 142 96" x={142.5} y={94} /></Lop></>;
  return <Lop c="">{T0}{P0}</Lop>;
}

/** Chữ z vẽ bằng nét tròn đầu, cùng kiểu với nét mắt. */
const Z = ({ x, y, k }: { x: number; y: number; k: number }) => <path d={`M${x} ${y} h${11 * k} l${-11 * k} ${12 * k} h${11 * k}`} stroke="var(--cmr-z)" strokeWidth={4.4 * k} strokeLinecap="round" strokeLinejoin="round" fill="none" />;
const Not = ({ x, y, mau }: { x: number; y: number; mau: string }) => <g transform={`translate(${x} ${y})`}><ellipse cx="0" cy="12" rx="5.4" ry="4.2" fill={mau} transform="rotate(-18 0 12)" /><path d="M4.8 11 V-7 Q11 -4 12.4 2" stroke={mau} strokeWidth="3" strokeLinecap="round" fill="none" /></g>;
/** Thứ bay quanh robot: chữ z lúc ngủ, nốt nhạc, bong bóng xà phòng, chớp máy ảnh, cục khói lúc dỗi. */
export function Kem({ mood, viec }: Pick<HinhProps, 'mood' | 'viec'>) {
  if (viec === 'ngu' || (mood === 'ngu' && !viec)) return <>{([[28, 20, 1.3], [8, -6, 1.75], [-18, -40, 2.3]] as const).map(([x, y, k], i) => <Lop key={x} c={`cmr-z cmr-z${i}`}><Z x={x} y={y} k={k} /></Lop>)}</>;
  if (viec === 'nhunNhay') return <><Lop c="cmr-not"><Not x={13} y={36} mau="#ff7d93" /></Lop><Lop c="cmr-not cmr-not1"><Not x={152} y={36} mau="#ffb64a" /></Lop></>;
  if (viec === 'bongBong') return <>{([[96, 84, 6], [92, 82, 8.5], [98, 86, 5]] as const).map(([x, y, k], i) => <Lop key={i} c={`cmr-bb cmr-bb${i}`}><circle cx={x} cy={y} r={k} fill="#cfeaff" fillOpacity=".35" stroke="#8cc6f5" strokeWidth="1.8" /><path d={`M${x - k * 0.5} ${y - k * 0.15} a${k * 0.55} ${k * 0.55} 0 0 1 ${k * 0.42} ${-k * 0.42}`} stroke="#fff" strokeWidth="1.8" strokeLinecap="round" fill="none" /></Lop>)}</>;
  if (viec === 'chupAnh') return <Lop c="cmr-chop-may"><path d="M104 44 L108.6 68 L132 58 L117 78 L140 88 L116 91 L120 114 L104 97 L88 114 L92 91 L68 88 L91 78 L76 58 L99.4 68 z" fill="#fffbe0" /><circle cx="104" cy="79.5" r="13" fill="#fff" /></Lop>;
  if (viec === 'doi') return <Lop c="cmr-hu"><path d="M150 84 a5.6 5.6 0 0 1 1 -11 a7 7 0 0 1 13 1.4 a5 5 0 0 1 -1 9.6 z" fill="#c9d3f2" opacity=".9" /></Lop>;
  return null;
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
