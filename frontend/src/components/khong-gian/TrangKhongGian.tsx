'use client';
/**
 * KHÔNG GIAN — trang học và thư giãn (22/12/2026). Cảnh động phủ kín màn hình, đồng hồ, tiếng nền, nhạc, việc, podcast.
 * Nhạc do trình phát chung của trang lo (musicStore); trang này chỉ đọc và bấm hộ, nên đổi trang nhạc không tắt.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { Pause, Play, SkipBack, SkipForward, Volume2, X } from 'lucide-react';
import { useTranslation } from '@/context/LocaleContext';
import { MA_CANH, batCanh, viTriTrenKhung, type MaCanh, type MayCanh } from '@/lib/khongGian/canhSong';
import { TEN_CANH, TEN_TIET, VAT, chuKhongGian, haiTieng, type ViecVat } from '@/lib/khongGian/chu';
import { KIEU_DONG_HO, PHUT_MAX, PHUT_MIN, dangChay, nhipTho } from '@/lib/khongGian/dongHo';
import { useHenNgu } from '@/lib/khongGian/henNgu';
import { MA_TIET, ngheHetGio, useKhongGian } from '@/lib/khongGian/kho';
import { keu, nghe as ngheSam } from '@/lib/khongGian/mayTieng';
import { useNapKhongGian } from '@/lib/khongGian/useNap';
import { isYouTubeUrl } from '@/lib/youtube-player';
import { useMusicStore } from '@/store/musicStore';
import BangTiengNen, { phanTram } from '@/components/tieng-nen/BangTiengNen';
import { useSoDongHo } from '@/components/tieng-nen/useSoDongHo';
import { ANH_NHO, taiAnhCanh } from './anhCanh';
import BangCanh from './BangCanh';
import BangNhac from './BangNhac';
import BangPodcast from './BangPodcast';
import BangViec from './BangViec';
import { useMayPodcast } from './mayPodcast';
import s from './kg.module.css';

type Bang = 'canh' | 'nen' | 'nhac' | 'viec' | 'pod';
const AN_SAU = 6000;

export default function TrangKhongGian() {
  const { locale: lang } = useTranslation(), t = chuKhongGian(lang), san = useNapKhongGian();
  const kg = useKhongGian(), { canh, tiet, den, gioThat, doi, dh } = kg;
  const goc = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null), cu = useRef<HTMLCanvasElement>(null), tho = useRef<HTMLElement>(null), may = useRef<MayCanh | null>(null);
  const [moi, setMoi] = useState(true), [bang, setBang] = useState<Bang | null>(null), [an, setAn] = useState(false), [bao, setBao] = useState(''), [ve, setVe] = useState(false), [co, setCo] = useState<[number, number]>([1440, 900]), [pha, setPha] = useState<0 | 1 | 2>(0), [phut, setPhut] = useState(() => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); });
  const track = useMusicStore((x) => x.currentTrack), phat = useMusicStore((x) => x.isPlaying), vt = useMusicStore((x) => x.currentTime), dai = useMusicStore((x) => x.duration), am = useMusicStore((x) => x.volume);
  const so = useSoDongHo(), ngu = useHenNgu(), gioHien = gioThat ? phut : kg.gio, chay = dangChay(dh);
  const [W, H] = co, hep = W <= 760, laYT = isYouTubeUrl(track?.audioUrl).isYT;

  const henBao = useRef<ReturnType<typeof setTimeout>>();
  const noi = useCallback((x: string) => { clearTimeout(henBao.current); setBao(x); henBao.current = setTimeout(() => setBao(''), 5000); }, []);
  useEffect(() => () => clearTimeout(henBao.current), []);

  // ── cảnh: dựng một lần, không theo vòng vẽ của React
  useEffect(() => {
    if (!goc.current || !cv.current || !cu.current) return;
    const g = goc.current, m = batCanh({ khung: g, cv: cv.current, cu: cu.current, tai: taiAnhCanh, nhip: () => (useMusicStore.getState().isPlaying ? 0.5 + 0.5 * Math.sin(performance.now() / 900) : 0), mat: () => setVe(false) });
    may.current = m;
    (window as unknown as { __kgSo?: unknown }).__kgSo = m.so;
    const ro = new ResizeObserver(() => setCo([g.clientWidth, g.clientHeight]));
    ro.observe(g);
    const thoi = ngheSam(({ chop }) => m.chop(chop)), html = document.documentElement, cuon = html.style.overflow;
    html.style.overflow = 'hidden';
    return () => { thoi(); ro.disconnect(); m.huy(); may.current = null; html.style.overflow = cuon; useMayPodcast.getState().dung(); };
  }, []);
  useEffect(() => { if (!san) return; let con = true; void may.current?.doi(canh).then((ok) => { if (con) setVe(ok); }); return () => { con = false; }; }, [canh, san]);
  const lanDau = useRef(true);
  useEffect(() => {
    if (!san) return;
    may.current?.dat({ gio: gioHien / 60, mua: tiet === 'mua' ? 1 : 0, tuyet: tiet === 'tuyet' ? 1 : 0, suong: tiet === 'suong' ? 1 : 0, den: den ? 1 : 0 }, lanDau.current);
    lanDau.current = false;
  }, [san, gioHien, tiet, den]);
  useEffect(() => { const h = setInterval(() => { const d = new Date(); setPhut(d.getHours() * 60 + d.getMinutes()); }, 5000); return () => clearInterval(h); }, []);
  const caiCanh = useCallback(() => { const x = useKhongGian.getState(); x.doiCanh(MA_CANH[(MA_CANH.indexOf(x.canh) + 1) % MA_CANH.length]!); }, []);
  useEffect(() => { if (!doi || moi) return; const h = setInterval(caiCanh, doi * 60_000); return () => clearInterval(h); }, [doi, moi, canh, caiCanh]);

  // ── thở 4-7-8
  useEffect(() => {
    if (dh.kieu !== 'tho') return;
    const bd = performance.now(), yen = window.matchMedia('(prefers-reduced-motion: reduce)').matches; let raf = 0;
    const f = () => { const n = nhipTho((performance.now() - bd) / 1000); tho.current?.style.setProperty('--t', (yen ? 0.8 : 0.45 + 0.6 * n.to).toFixed(3)); setPha(n.pha); raf = requestAnimationFrame(f); };
    raf = requestAnimationFrame(f);
    return () => cancelAnimationFrame(raf);
  }, [dh.kieu]);
  useEffect(() => ngheHetGio((k) => { setAn(false); noi(k.viec === 'tap' ? t.hetTap(k.phut, k.nghiPhut) : k.viec === 'nghi' ? t.hetNghi : t.hetDem); }), [noi, t]);

  // ── tự giấu nút sau 6 giây không động (điện thoại, đang mở bảng thì không)
  const khongGiau = moi || !!bang || hep, henAn = useRef<ReturnType<typeof setTimeout>>();
  const dong = useCallback(() => { setAn(false); clearTimeout(henAn.current); if (!khongGiau && !window.matchMedia('(pointer: coarse)').matches) henAn.current = setTimeout(() => setAn(true), AN_SAU); }, [khongGiau]);
  useEffect(() => { dong(); return () => clearTimeout(henAn.current); }, [dong]);

  const phatNhac = useCallback(() => { const m = useMusicStore.getState(); if (m.currentTrack) m.togglePlay(); else setBang('nhac'); }, []);
  const toanMan = useCallback(() => {
    if (document.fullscreenElement) { void document.exitFullscreen(); return; }
    // Cả trang chứ không riêng khung này: trình phát YouTube nằm ngoài khung và phải luôn nhìn thấy.
    const p = document.documentElement.requestFullscreen?.();
    if (p) p.catch(() => noi(t.khongToanMan)); else noi(t.khongToanMan);
  }, [noi, t]);
  const bamVat = (v: ViecVat) => {
    if (v === 'phat') { phatNhac(); return; }
    if (v === 'meo') { void keu('meo').then(() => noi(t.meo)).catch(() => noi(t.meo)); return; }
    if (v === 'den') { kg.sua({ den: !den }); if (canh === 'nha' && !kg.chinhTay && kg.bat) { kg.datLop('lua', den ? 0 : 0.65); kg.sua({ chinhTay: false }); } return; }
    if (v === 'tiet') { const n = MA_TIET[(MA_TIET.indexOf(tiet) + 1) % MA_TIET.length]!; kg.doiTiet(n); noi(t.troiDoi(haiTieng(lang, TEN_TIET[n]))); return; }
    const moc = [6.2 * 60, 12 * 60, 17.6 * 60, 22 * 60]; kg.sua({ gio: moc.find((x) => x > gioHien + 12) ?? moc[0]!, gioThat: false });
  };

  // Phím tắt bắt ở pha capture: trình phát chung cũng nghe phím cách, để cả hai cùng chạy thì bấm một lần thành hai.
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      dong();
      if (e.key === 'Escape') { setBang(null); return; }
      const x = e.target as HTMLElement;
      if (e.ctrlKey || e.metaKey || e.altKey || x.isContentEditable || /^(TEXTAREA|SELECT)$/.test(x.tagName) || (x.tagName === 'INPUT' && (x as HTMLInputElement).type !== 'range') || moi) return;
      const k = e.key.toLowerCase();
      if (k === ' ' ? x.tagName === 'BUTTON' || x.tagName === 'A' : k !== 'f' && k !== 's') { if (k === ' ') e.stopPropagation(); return; }
      e.preventDefault(); e.stopPropagation();
      if (e.repeat) return;
      if (k === 'f') toanMan(); else if (k === 's') caiCanh(); else phatNhac();
    };
    window.addEventListener('keydown', f, true);
    return () => window.removeEventListener('keydown', f, true);
  }, [dong, moi, toanMan, caiCanh, phatNhac]);

  const vao = (tieng: boolean) => { setMoi(false); if (tieng) void kg.batTieng().then((ok) => { if (!ok) noi(t.tiengHong); }); goc.current?.focus(); };
  const TEN: Record<Bang, string> = { canh: t.bangCanh, nen: t.bangNen, nhac: t.bangNhac, viec: t.bangViec, pod: t.bangPod };
  const nut = (k: Bang) => <button key={k} type="button" aria-pressed={bang === k} data-bat={bang === k || undefined} onClick={() => setBang((b) => (b === k ? null : k))}>{TEN[k]}</button>;
  const cham = useMemo(() => VAT[canh].map(([x, y, ten, v]) => { const [l, r] = viTriTrenKhung(canh, x, y, W, H); return { l, r, ten, v }; }).filter((c) => c.l > 4 && c.l < 96 && c.r > (hep ? 12 : 9) && c.r < 94 && !(hep && c.r > 50)), [canh, W, H, hep]);
  const viec = kg.viec.find((v) => !v.x), giau = an || moi ? s.mat : '', d = new Date();
  const dongViec = dh.kieu === 'tho' ? t.thoGiai : dh.kieu === 'dh' ? d.toLocaleDateString(lang === 'en' ? 'en-GB' : 'vi-VN', { weekday: 'long', day: 'numeric', month: 'long' }) : viec ? `${t.dangLam}: ${viec.t}` : kg.viec.length ? t.viecXong : t.chuaViec;

  return (
    <div ref={goc} className={s.kg} data-an={an || undefined} tabIndex={-1} onPointerMove={(e) => { dong(); if (may.current && e.pointerType !== 'touch') may.current.canh.m = [(e.clientX / W - 0.5) * 2, (e.clientY / H - 0.5) * 2]; }} onPointerDown={dong} onFocus={dong}>
      {/* Khung YouTube nằm thẳng dưới <body>, thấp hơn trang này ⇒ nâng nó lên để luôn nhìn thấy. */}
      <style>{'#youtube-player-container{z-index:1150!important}'}</style>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className={s.anh0} src={ANH_NHO[canh]} alt="" />
      <canvas ref={cv} role="img" aria-label={`${t.canhDong}: ${haiTieng(lang, TEN_CANH[canh])}`} style={{ opacity: ve ? 1 : 0 }} />
      <canvas ref={cu} className={s.cu} aria-hidden />
      <div className={`${s.an} ${giau}`} aria-hidden><div className={s.toi1} /><div className={s.toi2} /></div>
      {!moi && cham.map((c) => <button key={c.ten[0]} type="button" className={`${s.cham} ${s.an} ${an ? s.mat : ''}`} style={{ left: `${c.l}%`, top: `${c.r}%` }} aria-label={haiTieng(lang, c.ten)} onClick={() => bamVat(c.v)}><i /><em aria-hidden>{haiTieng(lang, c.ten)}</em></button>)}

      <div className={bang ? s.coBang : undefined}>
      <header className={`${s.dau} ${s.an} ${an ? s.mat : ''}`}>
        <nav className={s.muc} aria-label={t.cacMuc}><Link href="/music">{t.nhacThuong}</Link><Link href="/music/remix">{t.remix}</Link><span aria-current="page">{t.tenTrang}</span></nav>
        <div className={s.nutTren}>{(['canh', 'nen', 'viec', 'pod'] as const).map(nut)}<button type="button" onClick={toanMan} title={t.phimTat}>{t.toanMan}</button></div>
      </header>

      <div className={`${s.chan} ${s.an} ${giau}`}>
        <section aria-label={t.dongHo}>
          <div className={s.kieu} role="group" aria-label={t.dongHo}>{KIEU_DONG_HO.map((k) => <button key={k} type="button" aria-pressed={dh.kieu === k} data-bat={dh.kieu === k || undefined} onClick={() => kg.dhKieu(k)}>{k === 'tap' && dh.nghi ? t.nghi : t.kieu[k]}</button>)}</div>
          {dh.kieu === 'tho' ? <div className={s.tho}><i ref={tho} /><b>{t.tho[pha]}</b></div> : <span className={s.so} role="timer">{dh.kieu === 'dh' ? `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` : so}</span>}
          <div className={s.hang}>
            {dh.kieu !== 'dh' && dh.kieu !== 'tho' && <>
              <button type="button" className={s.chinh} onClick={kg.dhBam}>{chay ? t.tamDung : dh.nghi ? t.batDauNghi : dh.batDau !== null || dh.bamCong > 0 ? t.tiepTuc : t.batDau}</button>
              {dh.kieu !== 'bam' && !dh.nghi && <><button type="button" className={s.phu} aria-label={t.bot5} disabled={dh.phut <= PHUT_MIN} onClick={() => kg.dhChinh(-5)}>−5</button><button type="button" className={s.phu} aria-label={t.them5} disabled={dh.phut >= PHUT_MAX} onClick={() => kg.dhChinh(5)}>+5</button></>}
              <button type="button" className={s.phu} onClick={kg.dhLai}>{t.datLai}</button>
            </>}
            {(dh.kieu === 'dh' || dh.kieu === 'tho') && [15, 30, 45].slice(0, hep ? 2 : 3).map((n) => <button key={n} type="button" className={s.phu} aria-pressed={ngu.phut === n} data-bat={ngu.phut === n || undefined} onClick={() => ngu.dat(n)}>{t.tatSau(n)}</button>)}
          </div>
          <p className={s.viecDang}>{dongViec}</p>
        </section>
        <section className={s.may} aria-label={t.trinhPhat}>
          {laYT && !hep && <div className={s.choYT} data-cho-youtube />}
          <button type="button" className={s.bai} onClick={() => setBang('nhac')}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className={s.bia} src={track?.coverImage || ANH_NHO[canh]} alt="" onError={(e) => { const x = ANH_NHO[canh]; if (!e.currentTarget.src.endsWith(x)) e.currentTarget.src = x; }} />
            <span><b>{track?.title ?? t.chuaBai}</b><small>{track?.artist ?? t.chonBai}</small></span>
          </button>
          <input className={s.tua} type="range" min={0} max={Math.max(1, Math.round(dai || 0))} value={Math.min(Math.round(vt), Math.round(dai || 0))} disabled={!track || !dai} style={phanTram(dai ? Math.min(1, vt / dai) : 0)} aria-label={t.viTri} onChange={(e) => useMusicStore.getState().setCurrentTime(Number(e.target.value))} />
          <div className={s.dk}>
            <button type="button" className={s.tron} aria-label={t.truoc} disabled={!track} onClick={() => useMusicStore.getState().previous()}><SkipBack size={22} fill="currentColor" aria-hidden /></button>
            <button type="button" className={`${s.tron} ${s.to}`} aria-label={phat ? t.tamDung : t.phat} onClick={phatNhac}>{phat ? <Pause size={24} fill="currentColor" aria-hidden /> : <Play size={24} fill="currentColor" aria-hidden />}</button>
            <button type="button" className={s.tron} aria-label={t.sau} disabled={!track} onClick={() => useMusicStore.getState().next()}><SkipForward size={22} fill="currentColor" aria-hidden /></button>
            <label className={s.am}><Volume2 size={20} aria-hidden /><input className={s.tua} type="range" min={0} max={100} value={Math.round(am * 100)} style={phanTram(am)} aria-label={t.amNhac} onChange={(e) => useMusicStore.getState().setVolume(Number(e.target.value) / 100)} /></label>
          </div>
        </section>
      </div>
      </div>
      <nav className={`${s.doCao} ${moi ? s.mat : ''}`} aria-label={t.bangChinh}>{(['canh', 'nen', 'nhac', 'viec', 'pod'] as const).map(nut)}</nav>

      {laYT && hep && !moi && <div className={s.choYTDt} data-cho-youtube />}
      {bang && (
        <aside data-tren-youtube data-yt={(laYT && phat) || undefined} className={s.ngan} aria-label={TEN[bang]}>
          <header><h2>{bang === 'viec' ? t.viecHomNay : TEN[bang]}</h2><button type="button" className={s.tron} aria-label={t.dong} onClick={() => setBang(null)}><X size={22} aria-hidden /></button></header>
          {bang === 'canh' && <BangCanh t={t} lang={lang} phut={gioHien} />}
          {bang === 'nen' && <BangTiengNen lang={lang} trongCanh />}
          {bang === 'nhac' && <BangNhac t={t} />}
          {bang === 'viec' && <BangViec t={t} />}
          {bang === 'pod' && <BangPodcast t={t} lang={lang} bao={noi} />}
        </aside>
      )}
      <div className={s.bao} role="status" data-co={bao ? '' : undefined}>{bao}</div>
      {moi && <div className={s.moi}><h1>{t.buoi(phut)}. {t.chao}</h1><p>{t.chaoNho[canh as MaCanh]}</p><div className={s.hang}><button type="button" className={s.chinh} onClick={() => vao(true)}>{t.vaoTieng}</button><button type="button" className={s.phu} onClick={() => vao(false)}>{t.vaoIm}</button></div></div>}
    </div>
  );
}
