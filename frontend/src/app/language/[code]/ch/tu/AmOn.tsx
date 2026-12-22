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

const tran = (t: string) => t.replace(/\{([^|{}]*)\|[^{}]*\}/g, '$1');

export function AmOn({ course, done, sanSang, furi }: { course: Course; done: string[]; sanSang: boolean; furi: boolean }) {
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
    setBao(nho ? `Nhớ rồi. Gặp lại ${tran(tu.w)} sau ${GIAN[k[tu.w].nac - 1]} ngày.` : `Chưa nhớ. Mai gặp lại ${tran(tu.w)}.`);
  };
  return (
    <section className={s.am} aria-label="Ôn chữ cũ">
      <div className={s.amHinh}><span aria-hidden className={s.hoi}><i /><i /><i /><i /></span><img src={ANH.am} alt="" width={640} height={620} loading="lazy" /></div>
      <div className={s.giay}>
        <h2>Sắc lại chữ cũ</h2>
        {!sanSang || !homNay ? <p className={s.amCho}>{'\u00a0'}</p> : tu ? (
          <>
            <div lang="zh" className={s.amChu} key={tu.w} style={{ fontSize: `min(${[...tran(tu.w)].length > 2 ? 48 : 76}px, 17cqw)` }}>{tran(tu.w)}</div>
            <p className={s.amNghia} aria-live="polite">{lat ? <><b>{tu.ipa}</b>, {tran(tu.vi)}</> : furi ? 'Đọc to lên, rồi xem mình nhớ đúng không.' : 'Bạn còn nhớ chứ?'}</p>
            <div className={s.hang} {...im}>
              {lat ? (
                <>
                  <button type="button" className={`${s.the} ${s.son}`} onClick={() => cham(true)}>Nhớ rồi</button>
                  <button type="button" className={s.the} onClick={() => cham(false)}>Chưa nhớ</button>
                </>
              ) : <button type="button" className={s.the} onClick={() => { setLat(true); void play({ text: tu.w }); }}>Xem nghĩa và nghe</button>}
            </div>
            <p className={s.nho}>{bao || `Còn ${luot.length} chữ tới lượt hôm nay.`}</p>
          </>
        ) : (
          <>
            <p className={s.amNghia}>{ds.length ? 'Hôm nay hết chữ tới lượt. Mai mở ấm lại nhé.' : 'Ấm còn trống. Học xong phần Từ vựng của một bài thì chữ của bài đó vào đây để ôn.'}</p>
            {bao && <p className={s.nho}>{bao}</p>}
          </>
        )}
        <Link href="/language/zh/vocab" className={s.lienKet}>Ôn thêm ở Kho từ vựng</Link>
      </div>
    </section>
  );
}
