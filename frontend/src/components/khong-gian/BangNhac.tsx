'use client';
/** Chọn bài từ kho nhạc sẵn có. Chỉ gọi hành động của trình phát chung. */
import { useDeferredValue, useMemo, useState } from 'react';
import Link from 'next/link';
import { useTracks } from '@/hooks/useMusicQueries';
import type { BoChu } from '@/lib/khongGian/chu';
import { isYouTubeUrl } from '@/lib/youtube-player';
import { useMusicStore } from '@/store/musicStore';
import type { Track } from '@/types';
import s from './kg.module.css';

export default function BangNhac({ t }: { t: BoChu }) {
  const [kho, setKho] = useState<'KHONG_GIAN' | 'NORMAL' | 'REMIX'>('KHONG_GIAN'), [tim, setTim] = useState(''), q = useDeferredValue(tim.trim().toLowerCase());
  const { data, isLoading, isError, refetch } = useTracks({ size: 100, category: kho, all: kho !== 'REMIX' }), dangId = useMusicStore((x) => x.currentTrack?.id);
  const tatCa = data?.data, ds = useMemo(() => (tatCa ?? []).filter((x: Track) => !q || `${x.title} ${x.artist}`.toLowerCase().includes(q)), [tatCa, q]);
  const choi = (x: Track) => {
    const m = useMusicStore.getState();
    if (m.currentTrack?.id === x.id) { m.togglePlay(); return; }
    if (!m.tracks.some((y) => y.id === x.id) && tatCa) m.setTracks(tatCa);
    useMusicStore.getState().playTrack(x);
  };
  return (
    <>
      <div className={s.chon}>{([['KHONG_GIAN', t.nhacNen], ['NORMAL', t.nhacThuong], ['REMIX', t.remix]] as const).map(([k, n]) => <button key={k} type="button" aria-pressed={kho === k} data-bat={kho === k || undefined} onClick={() => setKho(k)}>{n}</button>)}</div>
      <div className={s.o}><input type="search" aria-label={t.timBai} placeholder={t.timBai} value={tim} onChange={(e) => setTim(e.target.value)} /></div>
      {isLoading && <p role="status">{t.dangTai}</p>}
      {isError && <p role="alert" className={s.loiBao}>{t.nhacHong} <button type="button" className={s.phu} onClick={() => void refetch()}>{t.thuLai}</button></p>}
      {data && !ds.length && <p>{t.khoTrong}</p>}
      <ul className={s.ds}>{ds.map((x) => <li key={x.id} data-bat={dangId === x.id || undefined}><button type="button" className={s.h} aria-current={dangId === x.id || undefined} onClick={() => choi(x)}><b>{x.title}</b><small>{x.artist}{isYouTubeUrl(x.audioUrl).isYT ? `, ${t.quaYouTube}` : ''}</small></button>
        {x.giayPhep && <span className={s.phep}>{x.linkGiayPhep?.startsWith('https://') ? <a href={x.linkGiayPhep} target="_blank" rel="noopener noreferrer license">{x.giayPhep}</a> : x.giayPhep}{x.linkNguon?.startsWith('https://') && <a href={x.linkNguon} target="_blank" rel="noopener noreferrer" aria-label={`${t.trangGoc}: ${x.title}`}>{t.trangGoc}</a>}</span>}</li>)}</ul>
      <Link className={s.lien} href="/music">{t.themNhac}</Link>
    </>
  );
}
