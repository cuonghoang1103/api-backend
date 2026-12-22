'use client';
/** Đồng hồ học gọn cho mục học bài: cùng một đồng hồ với trang Không gian. */
import { Minus, Pause, Play, Plus, RotateCcw } from 'lucide-react';
import { chuKhongGian } from '@/lib/khongGian/chu';
import { PHUT_MAX, PHUT_MIN, dangChay, type KieuDongHo } from '@/lib/khongGian/dongHo';
import { useKhongGian } from '@/lib/khongGian/kho';
import { useSoDongHo } from './useSoDongHo';
import s from './tiengNen.module.css';

const KIEU: KieuDongHo[] = ['tap', 'dem', 'bam'];
export default function DongHoNho({ lang }: { lang: 'vi' | 'en' }) {
  const t = chuKhongGian(lang), { dh, homNay, dhBam, dhChinh, dhLai, dhKieu } = useKhongGian(), so = useSoDongHo(), chay = dangChay(dh);
  const kieu = KIEU.includes(dh.kieu) ? dh.kieu : 'tap';
  return (
    <section className={s.dongHo} aria-label={t.dongHo}>
      <div className={s.kieu} role="group" aria-label={t.dongHo}>
        {KIEU.map((k) => <button key={k} type="button" aria-pressed={kieu === k} data-bat={kieu === k || undefined} onClick={() => dhKieu(k)}>{k === 'tap' && dh.nghi ? t.nghi : t.kieu[k]}</button>)}
      </div>
      <div className={s.hang}>
        <span className={s.so} role="timer">{so}</span>
        {kieu !== 'bam' && !dh.nghi && <>
          <button type="button" className={s.tron} aria-label={t.bot5} title={t.bot5} disabled={dh.phut <= PHUT_MIN} onClick={() => dhChinh(-5)}><Minus size={18} aria-hidden /></button>
          <button type="button" className={s.tron} aria-label={t.them5} title={t.them5} disabled={dh.phut >= PHUT_MAX} onClick={() => dhChinh(5)}><Plus size={18} aria-hidden /></button>
        </>}
        <button type="button" className={s.tron} aria-label={t.datLai} title={t.datLai} onClick={dhLai}><RotateCcw size={17} aria-hidden /></button>
        <button type="button" className={s.chinh} onClick={() => { if (!KIEU.includes(dh.kieu)) dhKieu('tap'); dhBam(); }}>{chay ? <Pause size={17} aria-hidden /> : <Play size={17} aria-hidden />}{chay ? t.tamDung : dh.nghi ? t.batDauNghi : dh.batDau !== null || dh.bamCong > 0 ? t.tiepTuc : t.batDau}</button>
      </div>
      <p className={s.ghi}>{homNay.phien ? t.homNayNgan(homNay.phien, homNay.phut) : t.tong(0, 0)}</p>
    </section>
  );
}
