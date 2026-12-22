'use client';
import { useEffect } from 'react';
import { Pause, Play } from 'lucide-react';
import { chuKhongGian } from '@/lib/khongGian/chu';
import { useNhacHoc } from '@/lib/khongGian/nhacHoc';
import { phanTram } from './BangTiengNen';
import s from './tiengNen.module.css';

/** Nhạc lúc học, ai cũng nghe được. Chủ trang chưa mở bài nào thì không hiện gì. */
export default function NhacHocBai({ lang }: { lang: 'vi' | 'en' }) {
  const t = chuKhongGian(lang), { ds, id, phat, am, hong, nap, choi, dung, datAm } = useNhacHoc();
  useEffect(() => { void nap(); }, [nap]);
  if (!ds?.length) return null;
  return (
    <section className={`${s.bang} ${s.nhacHoc}`} aria-label={t.nhacHoc}>
      <h3>{t.nhacHoc}</h3>
      <label className={s.thanh} data-co><span>{t.amNhac}</span><input type="range" min={0} max={100} value={Math.round(am * 100)} style={phanTram(am)} onChange={(e) => datAm(Number(e.target.value) / 100)} /></label>
      <ul>{ds.map((b) => { const co = phat && id === b.id; return <li key={b.id}><button type="button" data-bat={co || undefined} aria-pressed={co} onClick={() => (co ? dung() : choi(b.id))}>{co ? <Pause size={18} aria-hidden /> : <Play size={18} aria-hidden />}<span><b>{b.title}</b><small>{b.artist}</small></span></button></li>; })}</ul>
      {hong && <p className={s.loi} role="alert">{t.nhacHong}</p>}
    </section>
  );
}
