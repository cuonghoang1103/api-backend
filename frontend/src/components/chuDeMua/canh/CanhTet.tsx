'use client';
/**
 * Cảnh Tết: ông đồ ngồi viết chữ, mỗi ngày đưa CuongMini một phong bao; bấm phong bao thì mở ra một câu chúc; chậu mai nở dần tới mùng một.
 * Kịch bản ở lichTet.ts, bản vẽ ở doTet.tsx. Bấm CuongMini thì mở khung hỏi như nút ở góc.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CuongMiniRobot } from '@/components/cuongmini/CuongMiniRobot';
import { useNutNoiStore } from '@/components/cuongmini/nutNoiStore';
import { ngayTet } from '@/lib/chuDeMua/leHoi';
import { useKich } from './kich';
import { CHO_MO, DUA_BAO, TAY_DUA, VIET_CHU, loiHomNay, nhanNgay, soMaiNo, type BuocTet } from './lichTet';
import { ChauMai, ChongBao, OngDo, PhongBao } from './doTet';
import { CAO_MINI, CO_MINI, raSan } from './tayMini';
import { DANG_TET } from './dangTet';
import s from './canh.module.css';

const KHOA = 'leHoi.tet.moNgay', CHU = { vi: { hoi: 'Hỏi CuongMini', mo: 'Mở phong bao', nhac: 'Bấm để mở', dong: 'Cảm ơn ông đồ', ky: 'Mỗi ngày một câu, mai quay lại nhé.' }, en: { hoi: 'Ask CuongMini', mo: 'Open the envelope', nhac: 'Click to open', dong: 'Thank you', ky: 'One wish a day. Come back tomorrow.' } } as const;
const docNgay = () => { try { return localStorage.getItem(KHOA); } catch { return null; } };

/** Tâm phong bao trên sân và độ nghiêng. */
function choBao(b: BuocTet): { x: number; y: number; g: number } | null {
  if (b.bao === 'ban') return null; if (b.bao === 'ong') return b.ong === 'nhat' ? { x: 119, y: 44, g: -14 } : { x: TAY_DUA[0] + 7, y: 140 - TAY_DUA[1] + 6, g: 6 };
  const [x, y] = raSan(b.x, !!b.trai, DANG_TET(b.mini, b.mk).tay); return { x, y: y + 4, g: b.mini === 'om' ? 0 : b.trai ? 4 : -4 };
}
/** Một khung hình của cảnh, thuần theo bước kịch bản. */
export function KhungTet({ b, bo, no, daMo }: { b: BuocTet; bo: number; /** số bông mai đã nở */ no: number; daMo: boolean }) {
  const d = DANG_TET(b.mini, b.mk), cho = daMo ? null : choBao(b), di = b.mini === 'di';
  return (
    <>
      <span className={s.vat}><OngDo dang={b.ong} k={b.k} /></span>
      <span className={s.vat} style={{ transform: 'translate(108px, -29px)' }}><ChongBao n={b.bao === 'ban' ? 3 : 2} /></span>
      <span className={s.vat} style={{ transform: `translate(${b.x}px, 2px)`, transitionDuration: `${di ? b.ms : 260}ms`, transitionTimingFunction: di ? 'linear' : undefined, width: CO_MINI, height: CAO_MINI }}><span className={s.lat} style={b.trai ? { transform: 'scaleX(-1)' } : undefined}><CuongMiniRobot size={CO_MINI} dang={d.dang} khung={d.khung} mood={d.mood} tinh={!d.dang} choi={false} /></span></span>
      {bo === 0 && <span className={s.vat} style={{ transform: 'translate(336px, 0px)' }}><ChauMai no={no} /></span>}
      {cho && <span className={s.vat} style={{ left: -9, bottom: -12, transform: `translate(${cho.x.toFixed(1)}px, ${(-cho.y).toFixed(1)}px) rotate(${cho.g}deg)`, transitionDuration: di ? `${b.ms}ms` : '300ms', transitionTimingFunction: di ? 'linear' : undefined, zIndex: 2 }}><PhongBao w={18} /></span>}
    </>
  );
}
/** Ảnh nhỏ cho bảng chọn: lúc ông đồ trao phong bao. */
export const AnhTet = () => <span style={{ position: 'absolute', left: '4%', bottom: '8%', width: 440, height: 150, zoom: 0.35 }}><KhungTet b={DUA_BAO[11]} bo={0} no={8} daMo={false} /></span>;
export default function CanhTet({ bo, chay, en, yen }: { bo: number; chay: boolean; en: boolean; /** giảm chuyển động: một khung hình, vẫn mở được phong bao */ yen: boolean }) {
  const t = CHU[en ? 'en' : 'vi'], nay = useMemo(() => new Date(), []), mo = useNutNoiStore((x) => x.mo);
  const [daMo, setDaMo] = useState(() => docNgay() === nhanNgay(nay)), [thiep, setThiep] = useState(false), [ds, setDs] = useState<readonly BuocTet[]>(() => (daMo ? VIET_CHU : DUA_BAO)), dongRef = useRef<HTMLButtonElement>(null);
  const b = useKich(ds, chay && !yen && !thiep, useCallback(() => setDs((c) => (c === DUA_BAO || c === CHO_MO ? [...CHO_MO] : [...VIET_CHU])), []));
  const conNgay = useMemo(() => Math.round((ngayTet(nay.getMonth() > 8 ? nay.getFullYear() + 1 : nay.getFullYear()).getTime() - nay.getTime()) / 86_400_000), [nay]), cho = daMo ? null : choBao(b), bam = !!cho && b.mini === 'om';
  // Chuyển sang đứng yên giữa chừng thì về đúng khung ôm phong bao (còn mở được) hoặc khung đứng xem
  useEffect(() => { if (yen) setDs((daMo ? VIET_CHU : CHO_MO).slice(-1)); }, [yen, daMo]);
  const moBao = () => { setThiep(true); setDaMo(true); try { localStorage.setItem(KHOA, nhanNgay(nay)); } catch { /* chế độ riêng tư */ } };
  const dong = useCallback(() => { setThiep(false); if (!yen) setDs(VIET_CHU); }, [yen]);
  useEffect(() => { if (!thiep) return; dongRef.current?.focus({ preventScroll: true }); const f = (e: KeyboardEvent) => { if (e.key === 'Escape') dong(); if (e.key === 'Tab') { e.preventDefault(); dongRef.current?.focus(); } }; window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f); }, [thiep, dong]);
  return (
    <>
      <KhungTet b={b} bo={bo} no={soMaiNo(conNgay)} daMo={daMo} />
      <button type="button" className={s.nut} style={{ left: b.x + 10, bottom: 0, width: CO_MINI - 20, height: CAO_MINI - 4 }} onClick={mo} aria-label={t.hoi} title={t.hoi} />
      {bam && <><button type="button" className={s.nut} style={{ left: cho!.x - 20, bottom: cho!.y - 22, width: 40, height: 44, zIndex: 3 }} onClick={moBao} aria-label={t.mo} title={t.mo} /><span className={s.nhac} style={{ right: `calc(100% - ${b.x + 14}px)`, bottom: 62 }}>{t.nhac}</span></>}
      {thiep && createPortal(<div className={s.nenThiep} data-lop-mua="thiep" onClick={(e) => { if (e.target === e.currentTarget) dong(); }}><div className={s.thiep} role="dialog" aria-modal="true" aria-label={t.mo}><p>{loiHomNay(nay)[en ? 'en' : 'vi']}</p><small>{t.ky}</small><button ref={dongRef} type="button" onClick={dong}>{t.dong}</button></div></div>, document.body)}
    </>
  );
}
