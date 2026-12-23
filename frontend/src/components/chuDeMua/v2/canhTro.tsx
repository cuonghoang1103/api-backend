/**
 * Hình đi kèm mỗi trò (kịch bản ở lichTro.ts). `sau` vẽ sau lưng robot, `truoc` vẽ che trước robot, `mac` dính vào robot (nghiêng, nhảy, lật theo nó).
 * Khung cảnh 108×60, đáy là mép khung nơi robot đứng.
 */
import type { CSSProperties, ReactNode } from 'react';
import type { Buoc, Tro, Vat } from './lichTro';
import { BongTuyet, LuoiTruot, MatBang, NguoiTuyet, Vun } from './doVat';
import { BanhChung, BiNgoTo, Buom, ButLong, CanhHoa, CauDoi, CayHoa, Choi, DauLan, DayDieu, Dieu, DongLa, GioKeo, HatDe, Keo, KhanMa, LaRoi, LiXi, Ma, RoHatDe, VunVat } from './doVatLe';
import { BangSo, BanhKem, BanhTrung, BinhTuoi, BoHoa, Bong, BongBay, Can, CayVe, CoTay, ChauHong, DenOngSao, Kem, LaThu, OngPhao, QuatCanh, QuatThan, QueSang, QuocKy, Song, Thiep, Tho, TimNho, Trang, VanLuot, VongBong } from './doVatLe2';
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
  kem: { mac: (b) => <span className={s.tayPhai}><Kem muc={b.muc ?? 0} /></span> },
  luotVan: { sau: () => <O x={0} y={3}><Song /></O>, mac: () => <span className={s.van}><VanLuot /></span> },
  thoiBong: { mac: () => <span className={s.tayPhai}><VongBong /></span> },
  quatMat: { sau: () => <O x={2}><span className={s.quat}><QuatThan /><span className={s.canhQuat}><QuatCanh /></span></span></O> },
  veKeu: dung((m) => <CayVe keu={m === 1} />, 0),
  ruocDen: { mac: () => <><span className={s.can}><Can /></span><span className={s.denTreo}><span className={s.lieng}><DenOngSao /></span></span></> },
  ngamTrang: { sau: (b) => <><O x={4} y={b.muc ? -20 : -8}><Trang /></O><O x={16}><Tho cuoi={!!b.muc} /></O></> },
  banhTrung: dung((m) => <BanhTrung muc={m} />, -4),
  choiTho: { sau: (b) => <O x={[2, 10, 18, 10, 2, 14][b.muc ?? 5]} y={(b.muc ?? 0) % 2 ? -12 : 0} an={b.muc === undefined}><Tho cuoi={(b.muc ?? 0) % 2 === 1} /></O> },
  phaoBong: { mac: () => <><span className={s.que} /><span className={s.sang}><span className={s.loe}><QueSang /></span></span></> },
  banPhao: { sau: (b) => <O x={14} an={b.muc === undefined}><OngPhao /></O> }, demNguoc: dung((m) => <BangSo so={['3', '2', '1', String(new Date(Date.now() + 15 * 864e5).getFullYear())][Math.min(3, m)]} />, 0),
  bongBay: { mac: () => <span className={s.bongTay}><span className={s.lieng}><BongBay /></span></span> }, bongTim: { mac: () => <span className={s.bongTay}><span className={s.lieng}><BongBay tim mau="#ff5d82" net="#b02a55" /></span></span> },
  banhKem: dung((m) => <BanhKem muc={m} />), thoiNen: dung((m) => <BanhKem muc={5} tat={m === 1} />),
  guiTim: dung((m) => <LaThu mo={m === 1} />, 2), boHoa: dung((m) => <BoHoa muc={m} />), hungTim: {}, hungHong: {}, thiep: dung((m) => <Thiep muc={m} />, 2),
  tuoiHoa: { sau: (b) => <O x={-6} an={b.muc === undefined}><ChauHong muc={b.muc ?? 5} /></O>, mac: (b) => (b.khung === 1 && b.dang === 'cam' ? <span className={s.binh}><BinhTuoi /></span> : null) },
  camCo: { mac: () => <span className={s.coTay}><CoTay /></span> },
  chaoCo: { sau: () => <O x={-4}><QuocKy /></O> },
};
const ROI: Partial<Record<Vat, ReactNode>> = { bong: <BongTuyet />, canhHoa: <CanhHoa />, la: <LaRoi />, keo: <Keo />, liXi: <LiXi />, hatDe: <HatDe />, timRoi: <TimNho />, hongRoi: <TimNho mau="#ffa9bc" /> };
const VANG: Partial<Record<Vat, ReactNode>> = { vun: <Vun />, vunLa: <VunVat loai="la" />, vunHoa: <VunVat loai="dao" />, vunXu: <VunVat loai="xu" />, vunKeo: <VunVat loai="keo" />, vunGiay: <VunVat loai="giay" />, vunHong: <VunVat loai="tim" /> };
/** Bay lên từ tay hoặc từ lá thư: bong bóng, trái tim. */
const BAY: Partial<Record<Vat, ReactNode>> = { bongNuoc: <><i><Bong co={16} /></i><i><Bong co={11} /></i><i><Bong co={20} /></i></>, timBay: <><i><TimNho /></i><i><TimNho co={10} mau="#ffa9bc" /></i><i><TimNho co={12} mau="#ef4d7c" /></i></> };
/** Thứ rơi vào tay hoặc văng ra trong đúng một bước. */
export const VatBuoc = ({ b, i }: { b: Buoc; i: number }) => (!b.vat ? null : BAY[b.vat] ? <span key={`b${i}`} className={s.bay} style={{ left: b.vat === 'timBay' ? 14 : b.x + 34 }}>{BAY[b.vat]}</span> : ROI[b.vat] ? <span key={`r${i}`} className={s.bong} style={{ left: b.x + 20 }}>{ROI[b.vat]}</span> : <span key={`v${i}`} className={s.vun} style={{ left: b.x - 28 }}>{VANG[b.vat]}</span>);
