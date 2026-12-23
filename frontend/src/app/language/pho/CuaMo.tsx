/**
 * Những lớp chỉ có khi cửa đang mở, đặt chồng khít lên ảnh tiệm: phần nhìn vào trong (ảnh riêng, đèn sáng), cánh cửa, rèm hay cánh chắn (cắt ra từ chính
 * ảnh tiệm nên khớp từng điểm, đúng cả ngày lẫn đêm), con robot đang bước vào, và phần đứng trước che nó lại.
 */
import type { CSSProperties } from 'react';
import CuongMiniRobot from '@/components/cuongmini/CuongMiniRobot';
import type { MaTieng } from '@/lib/tienDoBaKhoa';
import { CUA, type Khung } from './vaoCua';
import trongAnh from './anh/trong-anh.webp';
import trongTrung from './anh/trong-trung.webp';
import s from './pho.module.css';

const duong = (x: unknown): string => (typeof x === 'string' ? x : (x as { src: string }).src);
export const ANH_TRONG: Partial<Record<MaTieng, string>> = { en: duong(trongAnh), zh: duong(trongTrung) };
/** Vùng cắt chứa robot nới xuống dưới ngưỡng cửa một chút: lúc chưa bước vào, bàn chân còn ở ngoài ngưỡng. */
const noi = ([l, t, r]: Khung, duoi: number): Khung => [l, t, r, duoi];
const o = ([l, t, r, b]: Khung): CSSProperties => ({ left: `${l}%`, top: `${t}%`, width: `${r - l}%`, height: `${b - t}%` });
/** Một mảnh cắt từ ảnh tiệm: khung nhỏ, bên trong là cả ảnh tiệm kéo về đúng chỗ. */
function Manh({ k, lop, viec }: { k: Khung; lop?: string; viec?: string }) {
  const [l, t, r, b] = k; const w = r - l; const h = b - t;
  return <span className={`${s.manh} ${lop ?? ''}`} data-viec={viec} style={o(k)}><span className={s.manhTrong} style={{ width: `${10000 / w}%`, height: `${10000 / h}%`, left: `${(-l * 100) / w}%`, top: `${(-t * 100) / h}%` }}><i className={s.nha} /><i className={s.den} /></span></span>;
}
/** Bốn khung quay lưng xếp chồng, bật tắt opacity theo bước chân. */
const LungDi = ({ rong }: { rong: number }) => <>{[0, 1, 2, 3].map((i) => <span key={i} className={s.khungChan} data-khung={i}><CuongMiniRobot size={rong} dang="vao" khung={i} chuyen={0} /></span>)}</>;

const NUA: Record<'trai' | 'phai', Khung> = { trai: [8.4, 59.1, 17.5, 89.4], phai: [17.5, 59.1, 26.6, 89.4] };
export function CuaMo({ code, rongTiem }: { code: MaTieng; rongTiem: number }) {
  const { o: khung, chan, rong } = CUA[code]; const px = (rongTiem * rong) / 100; const anh = ANH_TRONG[code];
  const robot = (k: Khung | null) => {
    const [l, t, r, b] = k ?? [0, 0, 100, 100]; const x = ((chan[0] - l) / (r - l)) * 100; const y = ((chan[1] - t) / (b - t)) * 100;
    return <span className={k ? s.oCat : s.oKhongCat} style={o(k ?? [0, 0, 100, 100])}><span className={s.trongRobot} data-viec="robot" style={{ left: `${x}%`, top: `${y}%`, width: px, height: px * 0.98, marginLeft: -px / 2, marginTop: -px * 0.945 }}><i className={s.bong} /><LungDi rong={px} /></span></span>;
  };
  return (
    <span className={s.cuaMo} aria-hidden>
      {code === 'en' && <><img src={anh} alt="" className={s.trongAnh} style={o(khung)} /><Manh k={khung} viec="canh" lop={s.canhCua} />{robot(noi(khung, 95))}</>}
      {code === 'zh' && <><img src={anh} alt="" className={s.trongAnh} style={o(khung)} />{robot(noi(khung, 93))}<Manh k={NUA.trai} viec="rem-trai" lop={s.remTrai} /><Manh k={NUA.phai} viec="rem-phai" lop={s.remPhai} /><Manh k={[7.4, 53.6, 21.4, 63.7]} lop={s.longDen} /><Manh k={[12.6, 63, 16.2, 68]} /></>}
      {code === 'ja' && <><span className={s.gaTrong} style={o([36.7, 78.5, 42.4, 88])}><i className={s.nha} /><i className={s.den} /></span><Manh k={[36.7, 79.6, 42.2, 86.2]} viec="chan" lop={s.canhChan} />{robot(null)}<Manh k={[32, 77.5, 36.9, 93.4]} /><Manh k={[50.1, 77.5, 55, 93.4]} /><i className={s.maySang} data-viec="may-sang" /></>}
      <i className={s.anhHat} data-viec="anh-hat" style={{ left: `${khung[0] - 6}%`, width: `${khung[2] - khung[0] + 12}%`, top: `${khung[3] - 0.6}%` }} />
    </span>
  );
}
