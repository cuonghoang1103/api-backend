'use client';
/**
 * Cảnh Xuân: cái cây của bạn. Cây ở lại suốt mùa, mỗi bài học xong nở thêm một bông (khách: mỗi ngày ghé một bông), đủ lớn thì chim về làm tổ. Nghỉ học thì
 * cây đứng yên, không héo. Mỗi ngày CuongMini xách bình ra tưới một lần; bấm vào cây thì nó tưới lại và cây cho biết đang có bao nhiêu bông.
 */
import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { CuongMiniRobot } from '@/components/cuongmini/CuongMiniRobot';
import { TAY } from '@/components/cuongmini/dang';
import { useNutNoiStore } from '@/components/cuongmini/nutNoiStore';
import type { CanhProps } from './LopCanh';
import { TB, BinhTuoi, BongNo, CayXuan, ChimXanh, ToChim, choBong } from './doXuan';
import { useKich } from './kich';
import { SAN_XUAN, cayCua, kichNghi, kichTuoi, loiCay, type BuocXuan, type Cay } from './lichXuan';
import { CAO_MINI, CO_MINI, raSan, type DangCanh } from './tayMini';
import { useCayXuan } from './useCayXuan';
import s from './canh.module.css';

const W_CAY = 142, TC = W_CAY / 220, CHU = { vi: { hoi: 'Hỏi CuongMini', cay: 'Xem cây của bạn' }, en: { hoi: 'Ask CuongMini', cay: 'Look at your tree' } } as const;
function dangCua(b: BuocXuan): DangCanh {
  if (b.dang === 'di') return { dang: 'di', khung: b.k, tay: TAY.di[b.k].phai };
  if (b.dang === 'xem' || b.dang === 'ngoi') return { dang: 'xem', khung: b.dang === 'ngoi' ? 1 : 0, tay: [84, 128] };
  if (b.dang === 'cam' || b.dang === 'tuoi') return { dang: 'cam', khung: 1, tay: TAY.cam[1].phai };
  return { mood: b.dang === 'khen' ? 'mung' : 'thuong', tay: [84, 128] };
}
const CayTinh = memo(CayXuan);
/** Một khung hình của cảnh, thuần theo bước kịch bản. */
export function KhungXuan({ b, bo, cay, moi = 0 }: { b: BuocXuan; bo: number; cay: Cay; moi?: number }) {
  const san = SAN_XUAN[bo] ?? SAN_XUAN[0], d = dangCua(b), di = b.dang === 'di', tay = raSan(b.x, !!b.trai, d.tay), tuoi = b.dang === 'tuoi', binh = b.binh === 'tay' ? { x: tay[0] - 20 * TB, y: -Math.max(1, tay[1] - 33 * TB) } : { x: b.x + b.binh, y: 0 }, dai = di ? b.ms : 300;
  return (
    <>
      <span className={s.vat} style={{ left: san.cay }}><CayTinh muc={cay.muc} bong={cay.bong - moi} w={W_CAY} /></span>
      {cay.to && <span className={s.vat} style={{ left: san.cay + 48, bottom: 49 }}><ToChim /></span>}{cay.chim && <span className={s.vat} style={{ left: san.cay + 86, bottom: 121 }}><ChimXanh /></span>}
      {Array.from({ length: moi }, (_, i) => { const [x, y] = choBong(cay.muc, cay.bong - moi + i); return <i key={i} className={s.bongNo} style={{ left: san.cay + x * TC - 9, bottom: (228 - y) * TC - 9, animationDelay: `${0.5 + i * 0.28}s` }}><BongNo /></i>; })}
      <span className={s.vat} style={{ transform: `translate(${b.x}px, 2px)`, transitionDuration: `${dai}ms`, transitionTimingFunction: di ? 'linear' : undefined, width: CO_MINI, height: CAO_MINI }}><span className={s.lat} style={b.trai ? { transform: 'scaleX(-1)' } : undefined}><CuongMiniRobot size={CO_MINI} dang={d.dang} khung={d.khung} mood={d.mood} tinh={!d.dang && b.dang !== 'khen'} choi={false} /></span></span>
      <span className={s.vat} style={{ transform: `translate(${binh.x.toFixed(1)}px, ${binh.y.toFixed(1)}px) rotate(${tuoi ? 28 : 0}deg) scaleX(${b.trai && b.binh === 'tay' ? -1 : 1})`, transformOrigin: `${20 * TB}px ${5 * TB}px`, transitionDuration: `${dai}ms`, transitionTimingFunction: di ? 'linear' : undefined }}><BinhTuoi /></span>
      {tuoi && [0, 1, 2].map((i) => <i key={i} className={s.giot} style={{ left: tay[0] + 9 + i * 3, bottom: tay[1] - 20, animationDelay: `${0.3 + i * 0.14}s` }} />)}
    </>
  );
}
/** Ảnh nhỏ cho bảng chọn. */
export const AnhXuan = () => <span style={{ position: 'absolute', left: '8%', bottom: '8%', width: 400, height: 150, zoom: 0.36 }}><KhungXuan b={kichNghi(0)[1]} bo={0} cay={cayCua(46)} /></span>;
export default function CanhXuan({ bo, chay, en, yen }: CanhProps) {
  const t = CHU[en ? 'en' : 'vi'], mo = useNutNoiStore((x) => x.mo), { diem, khach, moi, canTuoi, daTuoi } = useCayXuan(), san = SAN_XUAN[bo] ?? SAN_XUAN[0], [ds, setDs] = useState<BuocXuan[]>(() => kichNghi(bo)), [noi, setNoi] = useState(false), lan = useRef(false);
  useEffect(() => { if (yen || lan.current || diem == null || !canTuoi) return; lan.current = true; setDs(kichTuoi(bo)); }, [yen, diem, canTuoi, bo]);
  useEffect(() => { if (yen) setDs(kichNghi(bo).slice(1, 2)); }, [yen, bo]);
  const b = useKich(ds, chay && !yen, useCallback(() => setDs(kichNghi(bo)), [bo])), coTuoi = b.dang === 'tuoi', tuoiRef = useRef(daTuoi); tuoiRef.current = daTuoi;
  useEffect(() => { if (coTuoi) tuoiRef.current(); }, [coTuoi]);
  useEffect(() => { if (!noi) return undefined; const h = setTimeout(() => setNoi(false), 7000); return () => clearTimeout(h); }, [noi]);
  if (diem == null) return null; const cay = cayCua(diem);
  return (
    <>
      <KhungXuan b={b} bo={bo} cay={cay} moi={yen ? 0 : moi} />
      <button type="button" className={s.nut} style={{ left: b.x + 10, bottom: 0, width: CO_MINI - 20, height: CAO_MINI - 4 }} onClick={mo} aria-label={t.hoi} title={t.hoi} />
      <button type="button" className={s.nut} style={{ left: san.cay + 26, bottom: 0, width: W_CAY - 48, height: cay.muc === 3 ? 140 : cay.muc === 2 ? 96 : 54 }} onClick={() => { setNoi(true); if (!yen) setDs((c) => (c.some((x) => x.dang === 'tuoi') ? c : kichTuoi(bo))); }} aria-label={t.cay} title={t.cay} />
      <span role="status" className={noi ? `${s.nhac} ${s.loi}` : undefined} style={noi ? { left: Math.max(0, san.cay - 214), bottom: 98 } : undefined}>{noi ? loiCay(diem, khach)[en ? 'en' : 'vi'] : ''}</span>
    </>
  );
}
