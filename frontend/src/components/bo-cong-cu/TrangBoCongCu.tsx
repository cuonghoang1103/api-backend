'use client';
/** 🧰 /bo-cong-cu — mọi công cụ xếp theo hướng học. Ô "đã cài" dùng chung với bài Bộ công cụ trong từng khoá. */
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import { chuDungLuong, dungDuoc, uocLuong, useDaCai, useHdh, type TongBoCongCu } from '@/lib/boCongCu';
import { pickLang } from '@/lib/utils';
import { useTranslation } from '@/context/LocaleContext';
import { CHU_BCC, ngayDep, type NgonNgu } from './chu';
import { ChonMay, MayKhac } from './BaiBoCongCu';
import HangCongCu from './HangCongCu';
import HaiCach from './HaiCach';
import s from './boCongCu.module.css';

export default function TrangBoCongCu({ duLieu = null, ngonNgu }: { duLieu?: TongBoCongCu | null; ngonNgu?: NgonNgu }) {
  const { locale } = useTranslation(); const n: NgonNgu = ngonNgu ?? (locale === 'en' ? 'en' : 'vi'); const c = CHU_BCC[n];
  const [d, datD] = useState(duLieu); const [loi, datLoi] = useState(false);
  const [nghe, datNghe] = useState('backend-node'); const [h, datH] = useHdh(); const daCai = useDaCai();
  useEffect(() => {
    if (d) return; let huy = false;
    api.get('/bo-cong-cu').then((r) => { if (!huy) datD(r.data?.data ?? null); }).catch(() => { if (!huy) datLoi(true); });
    return () => { huy = true; };
  }, [d]);
  useEffect(() => { const q = new URLSearchParams(window.location.search).get('huong'); if (q) datNghe(q); }, []);
  const chon = d?.nghe.find((x) => x.id === nghe) ?? null;
  const ds = useMemo(() => (d ? (chon ? chon.congCu.map((id) => d.congCu.find((x) => x.id === id)!).filter(Boolean) : d.congCu) : []), [d, chon]);
  const co = ds.filter((x) => dungDuoc(x, h)); const khong = ds.filter((x) => !dungDuoc(x, h));
  const uoc = uocLuong(co); const xong = co.filter((x) => daCai[x.id]).length;
  const nhomVideo = d ? d.nhomVideo.filter((g) => g.congCu.filter((id) => ds.some((x) => x.id === id)).length >= 2) : [];
  const doi = (id: string) => { datNghe(id); try { window.history.replaceState(null, '', `?huong=${id}`); } catch { /* khung nhúng */ } };
  return (
    <main className={`${s.goc} min-h-screen pb-24 pt-24`} style={{ background: 'var(--c-canvas)' }}>
      <div className="mx-auto w-full max-w-[860px] px-4 sm:px-8">
        <h1 style={{ fontSize: 'clamp(1.75rem, 1.4rem + 1.6vw, 2.5rem)', lineHeight: 1.15, fontWeight: 700, letterSpacing: '-0.02em', textWrap: 'balance' }}>{c.trangTieuDe}</h1>
        <p className={s.dan} style={{ marginTop: '0.75rem' }}>{c.trangDan}</p>
        {d ? (
          <>
            <div className={s.chonNhom} role="group" aria-label={c.huong} style={{ marginTop: '1.5rem' }}>
              {d.nghe.map((x) => <button key={x.id} type="button" aria-pressed={x.id === chon?.id} onClick={() => doi(x.id)}>{x[n]}</button>)}
              <button type="button" aria-pressed={!chon} onClick={() => doi('tat-ca')}>{c.tatCa}</button>
            </div>
            <div className={s.thanhMay}>
              <ChonMay h={h} dat={datH} n={n} />
              <p className={s.soLieu} role="status"><b>{c.tomTat(co.length)}</b>{chon && uoc.mb ? `, ${c.taiVe(chuDungLuong(uoc.mb, n === 'en'), uoc.thieu)}` : ''}. {c.daCaiDem(xong, co.length)}.</p>
            </div>
            {chon && chon.khoa.length > 0 && (
              <p style={{ marginTop: '1rem', color: 'var(--c-text-2)' }}>{c.khoaLien}: {chon.khoa.map((k, i) => <span key={k.slug}>{i > 0 && ', '}<Link href={`/courses/${k.slug}`}>{pickLang(k.ten, n)}</Link></span>)}.</p>
            )}
            {d.nhom.map((g) => {
              const cua = co.filter((x) => x.nhom === g.id);
              return cua.length ? <section key={g.id} className={s.muc} id={g.id}><h2>{g[n]}</h2><ul className={s.ds}>{cua.map((x) => <HangCongCu key={x.id} c={x} h={h} n={n} noi="trang" />)}</ul></section> : null;
            })}
            <MayKhac ds={khong} h={h} n={n} />
            <section className={s.muc} id="vi-sao" style={{ scrollMarginTop: '6rem' }}>
              <h2>{c.viSao}</h2>
              {d.videoChung.video && <video className={s.phim} src={d.videoChung.video.url} poster={d.videoChung.video.poster} controls playsInline preload="none" aria-label={d.videoChung.ten[n]} />}
              <dl className={s.soSanh}>{c.viSaoY.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
            </section>
            {nhomVideo.length > 0 && <section className={s.muc}><h2>{c.hai}</h2><HaiCach key={nghe} nhom={nhomVideo} n={n} /><p className={s.nho} style={{ marginTop: '1rem', maxWidth: '65ch' }}>{c.docDau}</p></section>}
            <p className={s.nho} style={{ marginTop: '2.5rem' }}>{c.ngayKiem(ngayDep(d.ngayKiem, n))}</p>
          </>
        ) : loi ? <p style={{ marginTop: '2rem' }}>{n === 'vi' ? 'Chưa tải được danh sách. Tải lại trang để thử lại.' : 'The list did not load. Reload the page to try again.'}</p> : <div aria-busy="true" style={{ minHeight: '60vh' }} />}
      </div>
    </main>
  );
}
