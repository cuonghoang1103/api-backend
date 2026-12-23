/**
 * Hình đi kèm mỗi trò (kịch bản ở lichTro.ts). `sau` vẽ sau lưng robot, `truoc` vẽ che trước robot, `mac` dính vào robot (nghiêng, nhảy, lật theo nó).
 * Khung cảnh 108×60, đáy là mép khung nơi robot đứng.
 */
import type { CSSProperties, ReactNode } from 'react';
import type { Buoc, Tro, Vat } from './lichTro';
import { BongTuyet, LuoiTruot, MatBang, NguoiTuyet, Vun } from './doVat';
import { BanhChung, BiNgoTo, Buom, ButLong, CanhHoa, CauDoi, CayHoa, Choi, DauLan, DayDieu, Dieu, DongLa, GioKeo, HatDe, Keo, KhanMa, LaRoi, LiXi, Ma, RoHatDe, VunVat } from './doVatLe';
import s from './cuongMini.module.css';

const O = ({ x, y = 0, an, hien, z, children }: { x: number; y?: number; an?: boolean; /** hiện dần từ dưới lên */ hien?: boolean; z?: number; children: ReactNode }) => <span className={s.do} data-an={an || undefined} data-hien={hien || undefined} style={{ transform: `translate(${x}px, ${y}px)`, zIndex: z } as CSSProperties}>{children}</span>;
export interface Canh { sau?: (b: Buoc) => ReactNode; truoc?: (b: Buoc) => ReactNode; mac?: (b: Buoc) => ReactNode }
/** Vật dựng dần bên trái robot; bước cuối thì mờ đi. */
const dung = (ve: (muc: number) => ReactNode, x = 2, y = 0): Canh => ({ sau: (b) => <O x={x} y={y} an={b.muc === undefined}>{ve(b.muc ?? 5)}</O> });
const CHU_DOI = ['AN', 'PHÚC', 'LỘC', 'THỌ'];
export const CANH: Record<Tro, Canh> = {
  tuyet: dung((m) => <NguoiTuyet muc={m} />), truot: { sau: () => <O x={0} y={4}><MatBang /></O>, mac: (b) => <span className={s.luoi}><LuoiTruot mot={b.khung === 1} /></span> },
  cacao: {}, hung: {}, hungHoa: {}, hungLa: {}, tra: { truoc: () => <span className={s.roiCham}><LaRoi /></span> },
  cayDao: dung((m) => <CayHoa muc={m} />), cayMai: dung((m) => <CayHoa muc={m} mai />), khacBi: dung((m) => <BiNgoTo muc={m} />), banhChung: dung((m) => <BanhChung muc={m} />, 0), dongLa: dung((m) => <DongLa muc={m} />, -8, 1),
  hatDe: dung((m) => <RoHatDe muc={m} />, 4), xinKeo: dung((m) => <GioKeo muc={m} />, 6),
  cauDoi: { sau: (b) => <O x={12} an={b.muc === undefined}><CauDoi chu="PHÚC" muc={Math.max(0, (b.muc ?? 5) - 1)} /></O>, mac: (b) => (b.khung === 3 ? null : <span className={s.but} data-xuong={b.khung || undefined}><ButLong /></span>) },
  liXi: { sau: (b) => <>{b.muc === 3 || b.muc === undefined ? <O x={14} an={b.muc === undefined} hien><CauDoi chu={CHU_DOI[1]} /></O> : null}{(b.muc === 1 || b.muc === 2) && <O x={20} y={-2}><LiXi co={b.muc === 2 ? 22 : 19} /></O>}</> },
  muaLan: { mac: (b) => <span className={s.trum} data-lan=""><DauLan chop={b.muc === 1} /></span> },
  buom: { truoc: (b) => (b.muc === 2 ? <O x={44} y={-46}><span className={s.vay}><Buom /></span></O> : <O x={b.muc === 1 ? 84 : 6} y={b.muc === 1 ? -36 : -42} an={b.muc === undefined} z={2}><span className={s.vay}><Buom /></span></O>) },
  dieu: { sau: (b) => <><O x={0}><DayDieu tu={b.x + 43} /></O><O x={74} y={-22}><span className={s.lieng}><Dieu /></span></O></> },
  nhayLa: { sau: (b) => <O x={-8} y={1} an={b.muc === undefined}><DongLa muc={b.muc ?? 2} /></O>, truoc: (b) => (b.y !== undefined && b.y > 0 ? <O x={4} y={1}><DongLa muc={b.y > 15 ? 3 : 0} /></O> : null) },
  ma: { sau: (b) => <><O x={(b.muc ?? 4) === 0 ? 6 : 18} y={(b.muc ?? 4) === 0 ? -8 : -12} an={(b.muc ?? 4) === 0 || (b.muc ?? 4) >= 4}><span className={s.lieng}><Ma hu={b.muc === 2} /></span></O></>, truoc: (b) => <O x={-6} y={1} an={b.muc === undefined}><span className={s.nho}><BiNgoTo muc={4} /></span></O> },
  trumKhan: { sau: (b) => <O x={-6} y={1} an={b.muc === undefined}><span className={s.nho}><BiNgoTo muc={(b.muc ?? 3) >= 2 ? 4 : 1} /></span></O>, mac: (b) => ((b.muc ?? 3) >= 2 ? null : <span className={s.trum}><KhanMa hu={b.muc === 1} /></span>) },
  cuoiChoi: { mac: () => <span className={s.choi}><Choi /></span> },
};
const ROI: Partial<Record<Vat, ReactNode>> = { bong: <BongTuyet />, canhHoa: <CanhHoa />, la: <LaRoi />, keo: <Keo />, liXi: <LiXi />, hatDe: <HatDe /> };
const VANG: Partial<Record<Vat, ReactNode>> = { vun: <Vun />, vunLa: <VunVat loai="la" />, vunHoa: <VunVat loai="dao" />, vunXu: <VunVat loai="xu" />, vunKeo: <VunVat loai="keo" /> };
/** Thứ rơi vào tay hoặc văng ra trong đúng một bước. */
export const VatBuoc = ({ b, i }: { b: Buoc; i: number }) => (!b.vat ? null : ROI[b.vat] ? <span key={`r${i}`} className={s.bong} style={{ left: b.x + 20 }}>{ROI[b.vat]}</span> : <span key={`v${i}`} className={s.vun} style={{ left: b.x - 28 }}>{VANG[b.vat]}</span>);
