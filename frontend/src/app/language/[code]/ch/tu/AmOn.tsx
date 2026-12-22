'use client';

/** Ấm đất "Sắc lại chữ cũ": lật từng từ của các bài đã học, tự chấm nhớ / chưa nhớ, hẹn ngày gặp lại (onChu.ts). */
import { useEffect, useMemo, useState } from 'react';
import { keu, useIm } from '@/lib/amThanhHoc';
import Link from 'next/link';
import { play } from '@/components/sach-hoc/audio';
import type { Course } from '@/components/sach-hoc/course';
import { todayIso } from '@/components/sach-hoc/lichHoc';
import { ANH } from './anh';
import { chamOn, docKho, ghiKho, GIAN, toiLuot, tuDaHoc, type KhoOn } from './onChu';
import s from './tu.module.css';
import { useChuTuDien } from './useChuTuDien';

const tran = (t: string) => t.replace(/\{([^|{}]*)\|[^{}]*\}/g, '$1');

export function AmOn({ course, done, sanSang, furi }: { course: Course; done: string[]; sanSang: boolean; furi: boolean }) {
  const cx = useChuTuDien();
  const [homNay, setHomNay] = useState('');
  const [kho, setKho] = useState<KhoOn>({});
  const [lat, setLat] = useState(false);
  const [bao, setBao] = useState('');
  useEffect(() => { setHomNay(todayIso()); setKho(docKho(course.storageKey)); }, [course.storageKey]);
  const ds = useMemo(() => (sanSang ? tuDaHoc(course, done) : []), [course, done, sanSang]);
  const luot = useMemo(() => (homNay ? toiLuot(ds, kho, homNay) : []), [ds, kho, homNay]);
  const tu = luot[0];
  const im = useIm();
  const cham = (nho: boolean) => {
    if (!tu) return;
    keu(nho && luot.length === 1 ? 'chuongGio' : 'khoiGo'); // chữ cuối của hôm nay: chuông gió
    const k = chamOn(kho, tu.w, nho, homNay);
    setKho(k); ghiKho(course.storageKey, k); setLat(false);
    setBao(nho ? cx.nhoRoiBao(tran(tu.w), GIAN[k[tu.w].nac - 1]) : cx.chuaNhoBao(tran(tu.w)));
  };
  return (
    <section className={s.am} aria-label={cx.onChuCu}>
      <div className={s.amHinh}><span aria-hidden className={s.hoi}><i /><i /><i /><i /></span><img src={ANH.am} alt="" width={640} height={620} loading="lazy" /></div>
      <div className={s.giay}>
        <h2>{cx.sacLai}</h2>
        {!sanSang || !homNay ? <p className={s.amCho}>{'\u00a0'}</p> : tu ? (
          <>
            <div lang="zh" className={s.amChu} key={tu.w} style={{ fontSize: `min(${[...tran(tu.w)].length > 2 ? 48 : 76}px, 17cqw)` }}>{tran(tu.w)}</div>
            <p className={s.amNghia} aria-live="polite">{lat ? <><b>{tu.ipa}</b>, {tran(tu.vi)}</> : furi ? cx.docTo : cx.conNho}</p>
            <div className={s.hang} {...im}>
              {lat ? (
                <>
                  <button type="button" className={`${s.the} ${s.son}`} onClick={() => cham(true)}>{cx.nhoRoi}</button>
                  <button type="button" className={s.the} onClick={() => cham(false)}>{cx.chuaNho}</button>
                </>
              ) : <button type="button" className={s.the} onClick={() => { setLat(true); void play({ text: tu.w }); }}>{cx.xemNghia}</button>}
            </div>
            <p className={s.nho}>{bao || cx.conChu(luot.length)}</p>
          </>
        ) : (
          <>
            <p className={s.amNghia}>{ds.length ? cx.hetChu : cx.amTrong}</p>
            {bao && <p className={s.nho}>{bao}</p>}
          </>
        )}
        <Link href="/language/zh/vocab" className={s.lienKet}>{cx.onThem}</Link>
      </div>
    </section>
  );
}
