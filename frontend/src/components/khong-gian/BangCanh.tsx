'use client';
import { MA_CANH } from '@/lib/khongGian/canhSong';
import { TEN_CANH, TEN_TIET, haiTieng, type BoChu } from '@/lib/khongGian/chu';
import { MA_TIET, useKhongGian } from '@/lib/khongGian/kho';
import { ANH_NHO } from './anhCanh';
import s from './kg.module.css';

export default function BangCanh({ t, lang, phut }: { t: BoChu; lang: 'vi' | 'en'; phut: number }) {
  const { canh, tiet, den, gioThat, doi, sua, doiCanh, doiTiet } = useKhongGian(), gio = `${String(Math.floor(phut / 60) % 24).padStart(2, '0')}:${String(Math.floor(phut % 60)).padStart(2, '0')}`;
  return (
    <>
      <div className={s.cc} role="group" aria-label={t.bangCanh}>{MA_CANH.map((k) => (
        // eslint-disable-next-line @next/next/no-img-element
        <button key={k} type="button" aria-pressed={canh === k} data-bat={canh === k || undefined} onClick={() => doiCanh(k)}><img src={ANH_NHO[k]} alt="" /><span>{haiTieng(lang, TEN_CANH[k])}</span></button>
      ))}</div>
      <h3>{t.gioTroi}: {gio}</h3>
      <div className={s.gioTroi}><input type="range" min={0} max={1439} step={5} value={Math.round(phut)} aria-label={t.gioTroi} aria-valuetext={gio} onChange={(e) => sua({ gio: Number(e.target.value), gioThat: false })} /></div>
      <button type="button" className={s.gat} role="switch" aria-checked={gioThat} onClick={() => sua({ gioThat: !gioThat, gio: Math.round(phut) })}>{t.theoGioThat}<i aria-hidden /></button>
      <h3>{t.thoiTiet}</h3>
      <div className={s.chon} role="group" aria-label={t.thoiTiet}>{MA_TIET.map((k) => <button key={k} type="button" aria-pressed={tiet === k} data-bat={tiet === k || undefined} onClick={() => doiTiet(k)}>{haiTieng(lang, TEN_TIET[k])}</button>)}</div>
      <button type="button" className={s.gat} style={{ marginTop: 12 }} role="switch" aria-checked={den} onClick={() => sua({ den: !den })}>{t.den[canh]}<i aria-hidden /></button>
      <h3>{t.tuDoi}</h3>
      <div className={s.chon} role="group" aria-label={t.tuDoi}>{[0, 10, 25, 60].map((n) => <button key={n} type="button" aria-pressed={doi === n} data-bat={doi === n || undefined} onClick={() => sua({ doi: n })}>{n ? t.phutN(n) : t.khong}</button>)}</div>
      <p style={{ marginTop: 18 }}>{t.phimTat}</p>
    </>
  );
}
