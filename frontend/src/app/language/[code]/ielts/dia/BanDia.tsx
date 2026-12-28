'use client';

/**
 * Trang tổng quan IELTS kiểu bàn đĩa than (22/12/2026): mỗi ngày là một đĩa. Chỉ VẼ và gọi lại hàm của CoursePage — tiến độ,
 * lịch học, danh sách bài, gia sư vẫn là một với giao diện cũ. Chưa biết tiến độ (`sanSang` = false) thì không hiện số nào.
 */
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import NenTran from '@/components/common/NenTran';
import Link from 'next/link';
import { useTheme } from '@/context/ThemeContext';
import { getVolume, play, setVolume, stopAudio } from '@/components/sach-hoc/audio';
import type { TongQuanProps } from '@/components/sach-hoc/CoursePage';
import { isReady } from '@/components/sach-hoc/course';
import { buildIcs, lichGoiY, schedule, todayIso, type Plan } from '@/components/sach-hoc/lichHoc';
import { ghiTruyVan } from '@/components/sach-hoc/moiTruong';
import { NenKhungCanh } from '@/components/sach-hoc/vo/khung-canh/NenKhungCanh';
import { keu, nen, useIm } from '@/lib/amThanhHoc';
import { NutKhungCanh } from '@/components/sach-hoc/vo/khung-canh/NutKhungCanh';
import { useKhungCanh } from '@/components/sach-hoc/vo/khung-canh/useKhungCanh';
import { NutDoiKhoa } from '@/components/language/loi-ra/NutDoiKhoa';
import { NutDoiNgonNgu } from '@/components/language/loi-ra/NutDoiNgonNgu';
import { ANH } from './anh';
import { BiaDia } from './BiaDia';
import { tenDia } from './tenDia';
import s from './ban.module.css';
import { useTranslation } from '@/context/LocaleContext';
import { CHU, type Lg } from './chu';
import { tenTraCuu, bandTap, cacThu, ngayThang, soLe, tenBuoi } from '../ngonNgu';

const NET = ['M8 24 C6 8 40 2 44 20 C47 38 12 46 8 27 C7 19 14 12 24 9', 'M10 20 C14 4 46 8 43 26 C40 44 6 42 8 22 C9 16 14 11 20 9', 'M7 26 C4 10 34 0 43 15 C50 34 18 48 9 32 C6 26 8 18 13 13'];
/** Bảy cuộn băng dùng chung cho cả năm tập: địa chỉ → nhãn ngắn + một dòng nói bên trong có gì. */
const BANG = (lg: Lg): [href: string, ten: string, mo: string, mau: string][] => ([
  ['/language/en/ielts/thi-may', CHU[lg].bThiMay, 'Reading, Listening, Writing', '#E8501C'],
  ['/language/en/ielts/the-tu', CHU[lg].bTheTu, CHU[lg].bTheTuMo, '#F2BC2E'],
  ['/language/en/ielts/so-loi', CHU[lg].bSoLoi, CHU[lg].bSoLoiMo, '#9E2213'],
  ['/language/en/ielts/phong-thi', CHU[lg].bPhongThi, CHU[lg].bPhongThiMo, '#EFA5B4'],
  ['/language/en/ielts/luyen-them', CHU[lg].bLuyenThem, CHU[lg].bLuyenThemMo, '#E8501C'],
  ['/language/en/ielts/kho-de', CHU[lg].bKhoDe, CHU[lg].bKhoDeMo, '#C9C2B6'],
  ['/language/en/nhan-xet-tuan', CHU[lg].bNhanXet, CHU[lg].bNhanXetMo, '#F2BC2E'],
]);
const NGHI = 21.5, RANH = 31; // góc cần: nghỉ, chạm rãnh ngoài
const itChuyenDong = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const bo = (t: string) => t.replace(/\{([^|{}]*)\|[^{}]*\}/g, '$1');
/** Dòng nghĩa tiếng Việt dưới tên đĩa chỉ cần khi giao diện tiếng Việt. */
const nhanDia = (lg: Lg, ...x: Parameters<typeof tenDia>) => { const t = tenDia(...x); return lg === 'en' ? { ...t, nghia: undefined } : t; };
const xoay = (r: number): CSSProperties => ({ '--r': `${r}deg` }) as CSSProperties;

export default function BanDia({ course, done, plan, savePlan, loggedIn, sanSang, onOpen, onOpenDay, onMucLuc, onCongCu, onHoi, rate, onRate, nutVo, nutPhongCach }: TongQuanProps) {
  const lg = useTranslation().locale, tx = CHU[lg];
  const DAYS = course.days;
  const n = DAYS.length;
  const { theme, toggleTheme } = useTheme();
  const [toi, setToi] = useState(false); // theme chỉ biết ở trình duyệt ⇒ đọc sau khi gắn, tránh lệch hydration
  useEffect(() => setToi(theme === 'dark'), [theme]);

  const xongNgay = useMemo(() => DAYS.map((d) => { const r = d.lessons.filter(isReady); return r.length > 0 && r.every((l) => done.includes(l.id)); }), [DAYS, done]);
  const nayI = Math.max(0, xongNgay.indexOf(false) < 0 ? n - 1 : xongNgay.indexOf(false));
  const [chon, setChon] = useState<number | null>(null);
  const i = Math.min(n - 1, chon ?? (sanSang ? nayI : 0));
  const ngay = DAYS[i];
  const dia = nhanDia(lg, course, ngay);
  const sum = course.summary(ngay);
  const baiCo = useMemo(() => DAYS.flatMap((d) => d.lessons).filter(isReady), [DAYS]);
  const baiXong = baiCo.filter((l) => done.includes(l.id)).length;
  const diaXong = xongNgay.filter(Boolean).length;

  /* ── Mâm đĩa: quay khi đang đọc từ, hoặc khi người dùng kéo ── */
  const [chay, setChay] = useState(false);
  const [doc, setDoc] = useState(-1);
  const diaRef = useRef<HTMLDivElement>(null);
  const mamRef = useRef<HTMLDivElement>(null);
  const goc = useRef(20);
  const v = useRef(0);
  const giu = useRef<{ a: number; t: number; xa: number } | null>(null);
  const [kicked, setKicked] = useState(0);
  const rateRef = useRef(rate); rateRef.current = rate;
  useEffect(() => {
    if (itChuyenDong() || (!chay && kicked === 0)) return;
    let r = 0, t0 = performance.now();
    const vong = (t: number) => {
      const dt = Math.min(0.05, (t - t0) / 1000); t0 = t;
      if (!giu.current) { const d = chay ? 200 * rateRef.current : 0; v.current += (d - v.current) * Math.min(1, dt * (chay ? 3.2 : 2.1)); goc.current += v.current * dt; }
      diaRef.current?.style.setProperty('transform', `rotate(${goc.current}deg)`);
      if (!chay && !giu.current && Math.abs(v.current) < 1) { v.current = 0; return; }
      r = requestAnimationFrame(vong);
    };
    r = requestAnimationFrame(vong);
    return () => cancelAnimationFrame(r);
  }, [chay, kicked]);
  const gocTro = (e: PointerEvent) => { const b = mamRef.current!.getBoundingClientRect(); return Math.atan2(e.clientY - b.top - b.height / 2, e.clientX - b.left - b.width / 2) * 57.29578; };

  const im = useIm();
  const tat = useCallback(() => { stopAudio(); setChay(false); setDoc(-1); keu('gatCan'); }, []);
  useEffect(() => { if (!chay) return; nen('buiDia'); return () => nen(null); }, [chay]);
  const batTat = () => {
    if (chay) { tat(); return; }
    if (!sum.vocab.length) return;
    keu('datKim', { truocGiong: true });
    void play(sum.vocab.map((w) => ({ text: w.w })), () => { setChay(false); setDoc(-1); }, { onClip: setDoc, gapMs: 500 });
    setChay(true); setDoc(0);
  };
  useEffect(() => () => stopAudio(), []);
  const [am, setAm] = useState(1);
  useEffect(() => setAm(getVolume()), []);

  /* ── Chồng đĩa ── */
  const chuyen = (k: number) => { if (chay) tat(); setChon(((k % n) + n) % n); keu('rutBia'); };
  const keo = useRef<{ x: number; i: number; xa: number } | null>(null);
  const vuaKeo = useRef(0);
  const la = DAYS.map((d, k) => { let o = k - i; if (o > n / 2) o -= n; if (o < -n / 2) o += n; return { d, k, o }; }).filter((x) => Math.abs(x.o) <= 6);

  const moLuyen = () => { keu('cassette'); ghiTruyVan((q) => q.set('luyen', 'dien')); onOpenDay(ngay.n); };
  const tap = course.boTap?.findIndex((_, k) => course.stage === `sach${k + 1}`) ?? -1;
  const kc = useKhungCanh();
  const ghiChu = !sanSang ? tx.ghiMoi
    : xongNgay[i] ? tx.ghiXong
      : i === nayI ? tx.ghiHomNay
        : i > nayI ? tx.ghiChuaToi(i - nayI) : tx.ghiConDo;

  return (
    <div className={s.ban} data-ban-dia data-nen-tran="trang" data-canh={kc.canh ?? undefined}><NenTran />
      <NenKhungCanh kc={kc} kieu="ban" />
      <div className={s.nutTren}>
        <div>
          <NutDoiNgonNgu lop={s.nhan} />
          <NutDoiKhoa lop={s.nhan} />
          <button type="button" className={s.nhan} onClick={onMucLuc}>{tx.danhSachBai}</button>
          <button type="button" className={s.nhan} onClick={onHoi}>{tx.hoi}</button>
          <button type="button" className={s.nhan} onClick={onCongCu}>{tx.congCu}</button>
        </div>
        <div>
          {nutPhongCach?.(s.nhan)}
          <NutKhungCanh kc={kc} lop={s.nhan} />
          <button type="button" className={s.nhan} aria-pressed={toi} onClick={toggleTheme}>{toi ? tx.batDen : tx.tatDen}</button>
        </div>
      </div>

      <div className={s.canh}>
        <img className={s.tach} src={ANH.tach} alt="" width={420} height={420} />
        <div className={s.biaLon}><BiaDia i={i} ten={dia.ten} lang={dia.lang} /></div>

        <section className={s.ghi} aria-label={tx.dsCua(tenBuoi(lg, course, ngay.n, true))}>
          <div>
            <p className={s.ghiTren}>{tap >= 0 ? tx.tap(tap + 1) : course.title}, {tenBuoi(lg, course, ngay.n, true)}</p>
            <h1 lang={dia.lang}>{dia.ten}</h1>
            {dia.nghia && <p className={s.ghiNghia}>{dia.nghia}</p>}
            <ol>
              {ngay.lessons.map((l, k) => (
                <li key={l.id}>
                  <button type="button" disabled={!isReady(l)} onClick={() => onOpen(l)}>
                    <b>{k + 1}</b><span>{bo(l.title)}</span><small>{sanSang && done.includes(l.id) ? tx.daHoc : tx.phut(l.minutes)}</small>
                  </button>
                </li>
              ))}
            </ol>
            <p className={s.tay}>{ghiChu}</p>
            {lg === 'en' && <p className={s.ghiNho}>{tx.giaiThichVi}</p>}
          </div>
        </section>
        <img className={s.but} src={ANH.but} alt="" width={640} height={213} />

        <div className={s.mam}>
          <img src={ANH.mam} alt="" width={1400} height={1180} />
          <div
            ref={mamRef} className={s.dia} title={tx.keoDia}
            onPointerDown={(e) => { if (e.pointerType === 'touch') return; giu.current = { a: gocTro(e), t: performance.now(), xa: 0 }; e.currentTarget.setPointerCapture(e.pointerId); setKicked((x) => x + 1); }}
            onPointerMove={(e) => { const g = giu.current; if (!g) return; const a = gocTro(e); let d = a - g.a; if (d > 180) d -= 360; if (d < -180) d += 360; const t = performance.now(); goc.current += d; v.current = v.current * 0.4 + (d / Math.max(8, t - g.t)) * 1000 * 0.6; giu.current = { a, t, xa: g.xa + Math.abs(d) }; if (itChuyenDong()) diaRef.current?.style.setProperty('transform', `rotate(${goc.current}deg)`); }}
            onPointerUp={() => { giu.current = null; }} onPointerCancel={() => { giu.current = null; }}
          >
            <div ref={diaRef} className={s.quay} style={{ transform: 'rotate(20deg)' }}>
              <span className={s.nhanDia}><BiaDia i={i} ten={dia.ten.split(' ')[0]} lang={dia.lang} /></span>
            </div>
          </div>
          <img className={s.can} src={ANH.can} alt="" width={380} height={1000} style={{ transform: `rotate(${chay ? RANH + (doc / Math.max(1, sum.vocab.length)) * 16 : NGHI}deg)` }} />

          <div className={s.toc} {...im} role="group" aria-label={tx.tocDo}>
            {[0.75, 1, 1.25].map((r) => <button key={r} type="button" aria-pressed={rate === r} aria-label={tx.tocDoLa(soLe(lg, r))} onClick={() => { keu('cassette'); onRate(r); }}><i />{soLe(lg, r)}</button>)}
          </div>
          {sum.vocab.length > 0 && <button type="button" className={s.nguon} {...im} aria-pressed={chay} onClick={batTat}><span>{chay ? tx.dung : tx.ngheTu}</span></button>}
          <label className={s.am}>
            <span>{tx.amLuong}</span>
            <input type="range" min={0} max={100} value={Math.round(am * 100)} onChange={(e) => { const x = Number(e.target.value) / 100; setAm(x); setVolume(x); }} aria-label={tx.amLuongDoc} />
            <img src={ANH.num} alt="" width={140} height={140} style={{ top: `${64.6 - am * 19}%` }} />
          </label>
          <div className={s.vaoHoc} {...im}>
            <button type="button" className={`${s.nhan} ${s.do}`} disabled={!sum.ready} onClick={() => { keu('cassette'); onOpenDay(ngay.n); }}>{tx.vaoHoc(tenBuoi(lg, course, ngay.n, true))}</button>
            {sum.vocab.length > 0 && <button type="button" className={s.nhan} onClick={moLuyen}>{tx.luyenDien}</button>}
          </div>
          <p className={s.docTu} aria-live="off">{doc >= 0 && sum.vocab[doc] ? <><b lang="en">{sum.vocab[doc].w}</b> {sum.vocab[doc].vi}</> : null}</p>
        </div>
      </div>

      <section className={s.chong} aria-label={tx.chonNgay}>
        {course.boTap && (
          <nav className={s.vach} aria-label={tx.chonTap}>
            {course.boTap.map((t, k) => <Link key={t.href} href={t.href} aria-current={k === tap ? 'page' : undefined}><b>{tx.tap(k + 1)}</b><small>{bandTap(lg, t.mota)}</small></Link>)}
          </nav>
        )}
        <div
          className={s.trai} {...im}
          onPointerDown={(e) => { keo.current = { x: e.clientX, i, xa: 0 }; }}
          onPointerMove={(e) => { const k = keo.current; if (!k) return; const d = k.x - e.clientX; k.xa = Math.max(k.xa, Math.abs(d)); const m = k.i + Math.round(d / 70); if (k.xa > 10 && ((m % n) + n) % n !== i) chuyen(m); }}
          onPointerUp={() => { if ((keo.current?.xa ?? 0) > 10) vuaKeo.current = Date.now(); keo.current = null; }}
          onPointerLeave={() => { keo.current = null; }}
        >
          {la.map(({ d, k, o }) => {
            const x = Math.abs(o), t = nhanDia(lg, course, d), lech = (((k * 37) % 7) - 3) * 0.9;
            return (
              <button
                key={d.n} type="button" className={s.la} tabIndex={x > 3 ? -1 : 0} aria-pressed={o === 0}
                aria-label={`${tenBuoi(lg, course, d.n)}, ${t.ten}${t.nghia ? ` (${t.nghia})` : ''}${sanSang && xongNgay[k] ? tx.daNgheSau : ''}`}
                style={{ zIndex: 20 - x, transform: o === 0 ? `translateY(-14px) rotate(${lech / 2}deg) scale(1.07)` : `translateX(${Math.sign(o) * (62 + (x - 1) * 41)}%) translateY(${8 + x * 3}px) rotate(${lech + o * 1.3}deg)` }}
                onClick={() => { if (Date.now() - vuaKeo.current > 250 && k !== i) chuyen(k); }}
              ><BiaDia i={k} ten={t.ten} lang={t.lang} daNghe={sanSang && xongNgay[k]} /></button>
            );
          })}
        </div>
        <div className={s.chongDuoi} {...im}>
          <button type="button" className={s.nhan} onClick={() => chuyen(i - 1)}>{tx.diaTruoc}</button>
          <p><b>{tx.viTri(tenBuoi(lg, course, ngay.n), n, dia.nghia ? `: ${dia.nghia}` : '')}</b>{sanSang && <span>{tx.daNgheDem(diaXong, n, baiXong, baiCo.length)}</span>}</p>
          <button type="button" className={s.nhan} onClick={() => chuyen(i + 1)}>{tx.diaSau}</button>
        </div>
      </section>

      <div className={s.duoi}>
        <LichDien course={course} plan={plan} savePlan={savePlan} sanSang={sanSang} xongNgay={xongNgay} loggedIn={loggedIn} onOpenDay={onOpenDay} />
        <section className={s.bangs} aria-label={tx.luyenThem}>
          <h2>{tx.luyenThem}</h2>
          <div>
            {BANG(lg).map(([href, ten, mo, mau], k) => (
              <Link key={href} href={href} className={s.bang} {...im} onClick={() => keu('cassette')} style={xoay([-3, 2, 1, -2, 3, -1, 2][k])}>
                <span className={s.vo}><img src={ANH.bang} alt="" width={560} height={426} loading="lazy" /><i style={{ background: mau }} /><b>{ten}</b></span>
                <small>{mo}</small>
              </Link>
            ))}
          </div>
          <ul className={s.khac}>
            <li><button type="button" onClick={() => onOpen(course.intro)}>{lg === 'en' ? tx.gioiThieu : course.intro.title}</button></li>
            {(course.links ?? []).filter((l) => l.href.endsWith('/nen-tang')).map((l) => <li key={l.href}><Link href={l.href}>{lg === 'en' ? tx.nenTang : l.label.replace(/^[\p{Extended_Pictographic}\s]+/u, '')}</Link></li>)}
            {(course.extras ?? []).filter(isReady).map((l) => <li key={l.id}><button type="button" onClick={() => onOpen(l)}>{lg === 'en' ? tenTraCuu(l.title) : l.title}</button></li>)}
          </ul>
        </section>
      </div>

      <footer className={s.chan}>
        {nutVo}
        <p>{tx.nguon}</p>
      </footer>
      <div className={s.toi} aria-hidden />
    </div>
  );
}

/** Tên tiếng Anh, nghĩa tiếng Việt ở dòng dưới. */
const TenHaiThu = ({ ten, lang, nghia }: ReturnType<typeof nhanDia>) => <b><span lang={lang}>{ten}</span>{nghia && <em>{nghia}</em>}</b>;

/** Tờ "Lịch diễn": khoanh ngày học trong tuần. Đổi xong phải bấm Lưu mới ghi vào lịch chung. */
function LichDien({ course, plan, savePlan, sanSang, xongNgay, loggedIn, onOpenDay }: Pick<TongQuanProps, 'course' | 'plan' | 'savePlan' | 'sanSang' | 'loggedIn' | 'onOpenDay'> & { xongNgay: boolean[] }) {
  const lg = useTranslation().locale, tx = CHU[lg];
  const [homNay, setHomNay] = useState('');
  useEffect(() => setHomNay(todayIso()), []);
  const [nhap, setNhap] = useState<Plan | null>(null);
  const [du, setDu] = useState(false);
  const im = useIm();
  const goc: Plan = plan ?? lichGoiY(course, homNay || null);
  const p = nhap ?? goc;
  const hien = sanSang && !!homNay;
  const lich = hien && p.days.length && p.start ? schedule(p, course.days.length) : [];
  const nayI = xongNgay.indexOf(false);
  const tre = plan && !nhap && nayI >= 0 && lich[nayI] < homNay;
  const doi = (x: Partial<Plan>) => setNhap({ ...p, ...x });
  const tai = () => {
    const ics = buildIcs(p, course.days.map((d) => ({ n: d.n, title: d.lessons.map((l) => bo(l.title)).join(' · ') })), `${window.location.origin}${window.location.pathname}`, course.title, course.stage);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
    a.download = `lich-hoc-${course.stage}.ics`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  return (
    <section className={s.lich} aria-label={tx.lichHoc}>
      <img src={ANH.lich} alt="" width={1000} height={1500} loading="lazy" />
      <div>
        <h2>{tx.lichDien}</h2>
        <p>{tx.khoanh}</p>
        <div className={s.thu} {...im} role="group" aria-label={tx.hocThu}>
          {cacThu(lg).map((t, i) => {
            const bat = hien && p.days.includes(i);
            return <button key={t} type="button" aria-pressed={bat} disabled={!hien} onClick={() => { if (!bat) keu('butKhoanh'); doi({ days: bat ? p.days.filter((x) => x !== i) : [...p.days, i].sort() }); }}>{t}{bat && <svg aria-hidden viewBox="0 0 50 46"><path d={NET[i % 3]} /></svg>}</button>;
          })}
        </div>
        <div className={s.gio}>
          <label>{tx.batDau}{' '}<input type="date" value={hien ? p.start : ''} disabled={!hien} onChange={(e) => doi({ start: e.target.value })} /></label>
          <label>{tx.gioHoc}{' '}<input type="time" value={p.time} disabled={!hien} onChange={(e) => doi({ time: e.target.value })} /></label>
        </div>
        {hien && (nhap || !plan) && <button type="button" className={`${s.nhan} ${s.do}`} {...im} disabled={!p.days.length || !p.start} onClick={() => { keu('mayBam'); savePlan(p); setNhap(null); }}>{tx.luuLich}</button>}
        <ol>
          {lich.slice(0, du ? undefined : 7).map((x, i) => (
            <li key={x} data-xong={xongNgay[i] || undefined}><button type="button" onClick={() => onOpenDay(i + 1)}><span>{ngayThang(lg, x)}</span><TenHaiThu {...nhanDia(lg, course, course.days[i])} />{xongNgay[i] ? <small>{tx.daHoc}</small> : x === homNay ? <small>{tx.homNay}</small> : null}</button></li>
          ))}
        </ol>
        {hien && <button type="button" className={s.gap} onClick={() => setDu(!du)}>{du ? tx.gapLai : tx.xemDu(course.days.length)}</button>}
        {plan && !nhap && <button type="button" className={s.gap} onClick={tai}>{tx.themNhac}</button>}
        <p className={s.tay}>{!hien ? '\u00a0' : !p.days.length ? tx.khoanhIt : tre ? tx.treLich : tx.buoiTuan(p.days.length, ngayThang(lg, lich[lich.length - 1]))}</p>
        {!loggedIn && hien && <p className={s.nho}>{tx.dangNhap}</p>}
      </div>
    </section>
  );
}
