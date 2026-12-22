'use client';

/**
 * Trang tổng quan khoá tiếng Nhật kiểu ga tàu (22/12/2026): mỗi bài là một ga.
 * Thay phần thân "Kế hoạch & tiến độ" của khung sách học (CoursePage › prop `tongQuan`) — dữ liệu, tiến độ, lịch học
 * vẫn là của khung: component này chỉ vẽ và gọi lại `savePlan`, `onOpen`, `onOpenDay`.
 *
 * Máy chủ và lần vẽ đầu không biết tiến độ lẫn hôm nay là ngày nào ⇒ `sanSang` = false thì không hiện số nào
 * suy từ hai thứ đó (không lệch hydration, không chớp "0 ga" với người đang học dở).
 */
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import Link from 'next/link';
import { Bell, BellOff, BookOpen, CalendarPlus, ChevronLeft, ChevronRight, List, Pause, PenTool, Play, Wrench } from 'lucide-react';
import { useTranslation } from '@/context/LocaleContext';
import { isReady, type Course } from '@/components/sach-hoc/course';
import type { TongQuanProps } from '@/components/sach-hoc/CoursePage';
import { buildIcs, schedule, todayIso, type Plan } from '@/components/sach-hoc/useTienDo';
import { CAU_LED, CAU_LED_HET, CHU, CHU_NHAT, ngayNgan } from './chu';
import { chiaChang, dauMoi, dungGa, gaDangHoc, tienDoGa, tinhVe, type Ga, type MaChang } from './tuyen';
import s from './ga.module.css';

const RONG_GA = 110; // bề ngang một ga trên bản đồ — khớp --rong-ga trong ga.module.css
const KANA_CUA = 'あいうえおかきくけこさし';
const CUA_SO = [40, 122, 274, 356, 508, 590, 790, 872, 1024, 1106, 1258, 1340];
const CANH_CUA = [203, 437, 673, 953, 1187, 1423];
const BANH = [90, 130, 620, 660, 850, 890, 1370, 1410];
const BO_DAU = ['50%', '16px', '50% 50% 14px 14px', '26px 8px'];
const XOAY_DAU = [-8, 5, -4, 9, -11];

const itChuyenDong = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** `{漢字|かな}` ⇒ <ruby>. Tắt furigana thì bỏ hẳn <rt>. */
function Ruby({ text, hien }: { text: string; hien: boolean }): ReactNode {
  return text.split(/(\{[^|}]+\|[^}]+\})/g).filter(Boolean).map((p, i) => {
    const m = /^\{([^|}]+)\|([^}]+)\}$/.exec(p);
    if (!m) return <span key={i}>{p}</span>;
    return hien ? <ruby key={i}>{m[1]}<rt>{m[2]}</rt></ruby> : <span key={i}>{m[1]}</span>;
  });
}

/** Âm báo ga: tự phát bằng Web Audio, mặc định TẮT, nhớ lựa chọn trên máy. */
function useAmBao(storageKey: string) {
  const khoa = `${storageKey}:am-bao`;
  const [bat, setBat] = useState(false);
  const ac = useRef<AudioContext | null>(null);
  useEffect(() => { try { setBat(localStorage.getItem(khoa) === '1'); } catch { /* bị chặn lưu trữ */ } }, [khoa]);
  useEffect(() => () => { void ac.current?.close().catch(() => undefined); }, []);
  const keu = useCallback((not: [tan: number, luc: number, dai: number][]) => {
    try {
      const A = (ac.current ??= new AudioContext());
      void A.resume();
      for (const [f, luc, dai] of not) {
        const o = A.createOscillator(); const g = A.createGain(); const t = A.currentTime + luc;
        o.type = 'triangle'; o.frequency.value = f;
        g.gain.setValueAtTime(0.12, t); g.gain.exponentialRampToValueAtTime(0.001, t + dai);
        o.connect(g).connect(A.destination); o.start(t); o.stop(t + dai);
      }
    } catch { /* trình duyệt không cho phát */ }
  }, []);
  const doi = () => {
    const moi = !bat;
    setBat(moi);
    try { localStorage.setItem(khoa, moi ? '1' : '0'); } catch { /* bỏ qua */ }
    if (moi) keu([[784, 0, 0.2], [988, 0.14, 0.3]]);
  };
  return { bat, doi, keu: (n: [number, number, number][]) => { if (bat) keu(n); } };
}

const TauNho = () => (
  <svg width="62" height="44" viewBox="0 0 62 44" aria-hidden className={s.tauNhun}>
    <rect x="3" y="3" width="56" height="32" rx="11" fill="#F4F6F1" stroke="#14201A" strokeWidth="3" />
    <rect x="4.5" y="22" width="53" height="7" fill="#0E6B45" />
    <rect x="11" y="9" width="17" height="10" rx="3" fill="#14201A" />
    <rect x="34" y="9" width="17" height="10" rx="3" fill="#14201A" />
    <circle cx="18" cy="37" r="5" fill="#14201A" /><circle cx="44" cy="37" r="5" fill="#14201A" />
  </svg>
);

const TauLon = () => (
  <svg viewBox="0 0 1500 132" width="1500" height="132" aria-hidden>
    <rect x="6" y="6" width="1488" height="104" rx="22" fill="#F4F6F1" />
    <rect x="6" y="74" width="1488" height="14" fill="#0E6B45" />
    <rect x="6" y="90" width="1488" height="5" fill="#A5D046" />
    <rect x="742" y="6" width="16" height="104" fill="#59645C" />
    {CUA_SO.map((x, i) => (
      <g key={x}>
        <rect x={x} y="22" width="70" height="42" rx="8" className={s.cuaSo} />
        <text x={x + 35} y="53" textAnchor="middle" fontSize="28" className={s.cuaChu}>{KANA_CUA[i]}</text>
      </g>
    ))}
    {CANH_CUA.map((x) => (
      <g key={x}>
        <rect x={x} y="18" width="58" height="92" rx="4" fill="#D9DFD5" />
        <rect x={x + 6} y="26" width="20" height="38" rx="4" fill="#2C3A32" />
        <rect x={x + 32} y="26" width="20" height="38" rx="4" fill="#2C3A32" />
        <rect x={x + 28} y="18" width="2" height="92" fill="#8D998F" />
      </g>
    ))}
    {BANH.map((x) => <circle key={x} cx={x} cy="116" r="13" fill="#2C3A32" />)}
  </svg>
);

/** Chữ khắc trên dấu: một hoặc hai chữ đầu của tên ga. */
const chuDau = (g: Ga) => g.jp.replace(/^N\d\s*/, '').slice(0, g.so % 3 === 1 ? 2 : 1);

export default function GaTongQuan({ course, done, scores, plan, savePlan, loggedIn, sanSang, furi, roma, onOpen, onOpenDay, onMucLuc, onCongCu }: TongQuanProps) {
  const l = useTranslation().locale === 'vi' ? 'vi' : 'en';
  const c = CHU[l];
  const ga = useMemo(() => dungGa(course.days), [course]);
  const chang = useMemo(() => chiaChang(ga), [ga]);
  const td = useMemo(() => tienDoGa(course.days, done, isReady), [course, done]);
  const dang = gaDangHoc(ga, td);
  const cuoi = ga[ga.length - 1];
  const daQua = useMemo(() => ga.filter((g) => td.get(g.n)?.daQua).map((g) => g.n), [ga, td]);
  const am = useAmBao(course.storageKey);

  /* ── Dấu mới: ga vừa qua kể từ lần mở trang này trước đó (nhớ trên máy) ── */
  const [moi, setMoi] = useState<number[]>([]);
  /** Ga vừa đóng dấu, đang nằm trên biển trước khi tàu sang ga sau. */
  const [vuaDong, setVuaDong] = useState<number | null>(null);
  const khoaDau = `${course.storageKey}:dau-da-xem`;
  const keuRef = useRef(am.keu);
  keuRef.current = am.keu;
  useEffect(() => {
    if (!sanSang) return;
    let cu: number[] | null = null;
    try { const v = JSON.parse(localStorage.getItem(khoaDau) || 'null'); if (Array.isArray(v)) cu = v; } catch { /* coi như lần đầu */ }
    const m = dauMoi(daQua, cu);
    try { localStorage.setItem(khoaDau, JSON.stringify(daQua)); } catch { /* bỏ qua */ }
    if (!m.length) return;
    setMoi(m);
    if (!itChuyenDong()) setVuaDong(m[m.length - 1]);
    keuRef.current([[110, 0.25, 0.3], [784, 0.7, 0.3], [1047, 0.85, 0.5]]);
  }, [sanSang, daQua, khoaDau]);
  useEffect(() => {
    if (vuaDong == null) return;
    const h = setTimeout(() => setVuaDong(null), 2800);
    return () => clearTimeout(h);
  }, [vuaDong]);

  /* ── Ga đang xem trên biển ── */
  const [chon, setChon] = useState<number | null>(null);
  const xem = ga.find((g) => g.n === (chon ?? vuaDong)) ?? dang ?? cuoi;
  const viTri = ga.indexOf(xem);
  const truoc = ga[viTri - 1];
  const sau = ga[viTri + 1];
  const tdXem = td.get(xem.n) ?? { xong: 0, tong: 0, daQua: false };
  const laDang = xem === dang;
  const [changMo, setChangMo] = useState<MaChang | null>(null);
  const cMo = chang.find((x) => x.ma === (changMo ?? xem.chang)) ?? chang[0];
  const xemGa = (g: Ga | undefined) => { if (g) { setChon(g.n); setChangMo(null); } };

  /* ── Lên tàu: tàu rời ga 1,3 giây rồi mở bài ── */
  const [di, setDi] = useState(false);
  const henDi = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => () => clearTimeout(henDi.current), []);
  const lenTau = () => {
    if (di) return;
    if (itChuyenDong()) { onOpenDay(xem.n); return; }
    am.keu([[659, 0, 0.25], [784, 0.16, 0.25], [988, 0.32, 0.25], [1319, 0.48, 0.6]]);
    setDi(true);
    henDi.current = setTimeout(() => onOpenDay(xem.n), 1300);
  };

  /* ── Bảng LED ── */
  const [dungLed, setDungLed] = useState(false);
  const homNay = useHomNay();
  const lich = useMemo(() => (plan ? schedule(plan, ga.length) : []), [plan, ga.length]);
  const hen = sanSang && homNay && laDang ? lich[xem.n - 1] : undefined;
  const trangThai = !sanSang ? c.bangTau : laDang ? c.chuyenKe : tdXem.daQua ? c.daQua : c.xemTruoc;
  const nhanNut = di ? c.tauChay : tdXem.daQua && sanSang ? c.onLai(xem.so) : laDang ? (sanSang && tdXem.xong > 0 ? c.hocTiep : c.lenTau) : c.moBai(xem.so);
  const cau = sanSang && !dang && xem === cuoi ? CAU_LED_HET.replace('{ten}', xem.jp) : CAU_LED(xem.jp);

  /* ── Bản đồ: cuộn NGANG tới ga đang xem, không cuộn cả trang ── */
  const khungRef = useRef<HTMLDivElement>(null);
  const oXem = cMo.ga.indexOf(xem);
  useEffect(() => {
    const k = khungRef.current;
    if (!k) return;
    const dich = oXem < 0 ? 0 : oXem * RONG_GA + RONG_GA / 2 - k.clientWidth / 2 + 16;
    k.scrollTo({ left: Math.max(0, dich), behavior: itChuyenDong() ? 'auto' : 'smooth' });
  }, [oXem, cMo.ma]);
  // Tàu nhỏ đứng ở ga đang học; vừa đóng dấu thì còn ở ga cũ rồi mới chạy sang.
  const gaTau = ga.find((g) => g.n === vuaDong) ?? dang ?? cuoi;
  const oTau = cMo.ga.indexOf(gaTau);
  const oRay = oTau >= 0 ? oTau : ga.indexOf(gaTau) > ga.indexOf(cMo.ga[0]) ? cMo.ga.length - 1 : 0;
  const phim = (e: KeyboardEvent<HTMLOListElement>) => {
    const nut = [...e.currentTarget.querySelectorAll('button')];
    const i = nut.indexOf(document.activeElement as HTMLButtonElement);
    const toi = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: nut.length - 1 }[e.key];
    if (i < 0 || toi === undefined || !nut[toi]) return;
    e.preventDefault();
    nut[toi].focus();
  };

  const coBai = useMemo(() => [...td.values()].reduce((a, x) => ({ x: a.x + x.xong, t: a.t + x.tong }), { x: 0, t: 0 }), [td]);
  const ds = Object.values(scores);
  const diemTb = ds.length ? Math.round(ds.reduce((a, b) => a + b, 0) / ds.length) : null;
  const daSoan = ga.filter((g) => (td.get(g.n)?.tong ?? 0) > 0).length;

  // Tập viết tay: bài tập viết của ga đang xem, Bài 0 viết ngay trong bài kana; ga khác thì sang trang viết chữ Hán.
  const baiViet = course.days[xem.n - 1]?.lessons.find((x) => isReady(x) && (x.id.endsWith('-tap-viet') || x.id === 'b0-hiragana'));
  const nutViet = (mo: string) => (<><PenTool size={20} aria-hidden /><span><b>{c.vietTay}</b><small>{mo}</small></span></>);

  return (
    <div className={s.ga} data-di={di || undefined}>
      {/* ═══ Sân ga: biển tên ga + tàu ═══ */}
      <section className={s.san} aria-label={c.gaDangXem}>
        <div className={s.sanDau}>
          <p className={s.tenTuyen}><span aria-hidden className={s.huyHieu}>DK</span>{c.tuyen}</p>
          <button type="button" className={s.nutPhu} onClick={am.doi} aria-pressed={am.bat}>
            {am.bat ? <Bell size={16} aria-hidden /> : <BellOff size={16} aria-hidden />}{am.bat ? c.amBat : c.amTat}
          </button>
        </div>
        <div className={s.cotBien}>
          <div aria-hidden className={s.dayTreo}><i /><i /></div>
          <div className={s.bien} key={xem.n} data-lat={chon != null || vuaDong != null || undefined}>
            <div className={s.bienTren}>
              <div className={s.soGa}><span>DK</span><b>{String(xem.so).padStart(2, '0')}</b></div>
              <h1 lang="ja" className={s.tenGa} data-dai={xem.jp.length > 6 || undefined}><Ruby text={xem.ruby} hien={furi} /></h1>
              {roma && <p className={s.romaji} lang="ja-Latn">{xem.romaji}</p>}
              <p className={s.nghia}>{l === 'vi' ? xem.vi : xem.en}</p>
              {sanSang && tdXem.daQua && <span aria-hidden lang="ja" className={s.dauBien} data-moi={vuaDong === xem.n || undefined}>{CHU_NHAT.daDong}</span>}
            </div>
            <div aria-hidden className={s.vachBien}><i /></div>
            <div className={s.keGa}>
              <button type="button" onClick={() => xemGa(truoc)} disabled={!truoc} aria-label={truoc ? `${c.gaTruoc}: ${truoc.jp}` : c.gaDau}>
                {truoc && <ChevronLeft size={20} aria-hidden />}<span lang={truoc ? 'ja' : undefined}>{truoc ? truoc.jp : c.gaDau}</span>
              </button>
              <button type="button" onClick={() => xemGa(sau)} disabled={!sau} aria-label={sau ? `${c.gaSau}: ${sau.jp}` : c.gaCuoi}>
                <span lang={sau ? 'ja' : undefined}>{sau ? sau.jp : c.gaCuoi}</span>{sau && <ChevronRight size={20} aria-hidden />}
              </button>
            </div>
          </div>
        </div>
        <div className={s.duongRay} aria-hidden>
          <div className={s.tau}><TauLon /></div>
          <div className={s.ray} />
        </div>
        <div aria-hidden className={s.gachVang} />
        {vuaDong != null && (
          <div aria-hidden className={s.hoa}>
            {Array.from({ length: 16 }, (_, i) => <i key={i} style={{ left: `${(i * 37) % 100}%`, animationDuration: `${2.2 + (i % 5) * 0.3}s`, animationDelay: `${(i % 7) * 0.12}s` }} />)}
          </div>
        )}
      </section>

      {/* ═══ Bảng LED + Lên tàu ═══ */}
      <section className={s.chuyen} aria-label={c.bangTau}>
        <div className={s.led}>
          <div className={s.ledDong}>
            <span>{trangThai}: {c.bai(xem.so)}</span>
            <span className={s.ledMuc}>{sanSang && tdXem.xong > 0 ? c.mucDo(tdXem.xong, tdXem.tong) : c.muc(tdXem.tong)}</span>
            {hen && homNay && hen >= homNay && <span className={s.ledMuc}>{hen === homNay ? c.homNay : c.theoLich(ngayNgan(hen, l))}</span>}
            <button type="button" className={s.ledNut} onClick={() => setDungLed(!dungLed)} aria-label={dungLed ? c.chayChu : c.dungChu} title={dungLed ? c.chayChu : c.dungChu}>
              {dungLed ? <Play size={15} aria-hidden /> : <Pause size={15} aria-hidden />}
            </button>
          </div>
          <div aria-hidden className={s.ledChay} data-dung={dungLed || undefined}><div lang="ja"><span>{cau}</span><span>{cau}</span></div></div>
          {hen && homNay && hen < homNay && <p className={s.ledNho}>{c.tre(ngayNgan(hen, l))}</p>}
          {sanSang && !dang && <p className={s.ledNho}>{c.hetTuyen}</p>}
        </div>
        <div className={s.cotNut}>
          <button type="button" className={s.nutChinh} onClick={lenTau} aria-disabled={di || undefined}>{nhanNut}</button>
          {sanSang && dang && !laDang && <button type="button" className={s.nutPhu} onClick={() => { setChon(null); setVuaDong(null); setChangMo(null); }}>{c.veGa(dang.so)}</button>}
        </div>
        <p className="sr-only" role="status">{vuaDong != null ? c.vuaDong(ga.find((g) => g.n === vuaDong)?.jp ?? '') : ''}</p>
      </section>

      {/* ═══ Đồ nghề: mọi lối vào của trang cũ ═══ */}
      <nav className={s.tienIch} aria-label={c.tienIch}>
        <button type="button" onClick={() => onOpen(course.intro)}><BookOpen size={20} aria-hidden /><span><b>{c.batDau}</b><small>{c.batDauMo}</small></span></button>
        {course.ghim && <button type="button" onClick={() => course.ghim && onOpen(course.ghim)}><i lang="ja" aria-hidden>あ</i><span><b>{c.kana}</b><small>{c.kanaMo}</small></span></button>}
        {baiViet
          ? <button type="button" onClick={() => onOpen(baiViet)}>{nutViet(c.vietTayBai(xem.so))}</button>
          : <Link href="/language/ja/hanzi">{nutViet(c.vietTayChung)}</Link>}
        <button type="button" onClick={onMucLuc}><List size={20} aria-hidden /><span><b>{c.mucLuc}</b><small>{c.mucLucMo}</small></span></button>
        <button type="button" onClick={onCongCu}><Wrench size={20} aria-hidden /><span><b>{c.congCu}</b><small>{c.congCuMo}</small></span></button>
      </nav>

      {/* ═══ Bản đồ tuyến ═══ */}
      <section className={s.banDo} aria-label={c.banDo}>
        <div className={s.dauMuc}>
          <div>
            <h2>{c.banDoTen(ga.length)}</h2>
            <p>{sanSang ? `${c.daQuaGa(daQua.length)} ` : ''}{c.chamGa}{cMo.ma === 'kho' ? ` ${c.khoMo}` : ''}</p>
          </div>
          <div className={s.chonChang} role="group" aria-label={c.chonChang}>
            {chang.map((x) => (
              <button key={x.ma} type="button" aria-pressed={x === cMo} aria-label={c.changDoc(x.ma, x.ga[0].so, x.ga[x.ga.length - 1].so)} onClick={() => setChangMo(x.ma)}>{c.chang(x.ma)}</button>
            ))}
          </div>
        </div>
        <div className={s.cuonNgang} ref={khungRef}>
          <div className={s.tuyen} style={{ '--so-ga': cMo.ga.length, '--o-ray': oRay } as CSSProperties}>
            <div aria-hidden className={s.duong} />
            <div aria-hidden className={s.duongQua} data-an={!sanSang || undefined} />
            {oTau >= 0 && <div aria-hidden className={s.tauNho} style={{ transform: `translateX(${oTau * RONG_GA}px)` }}><TauNho /></div>}
            <ol className={s.dsGa} onKeyDown={phim}>
              {cMo.ga.map((g) => {
                const t = td.get(g.n);
                const laNay = g === dang;
                const tt = !sanSang ? '' : t?.daQua ? c.ttQua : laNay ? c.ttDang : t?.xong ? c.ttDo : c.ttMoi;
                return (
                  <li key={g.n}>
                    <button
                      type="button"
                      onClick={() => xemGa(g)}
                      aria-pressed={g === xem}
                      aria-current={sanSang && laNay ? 'step' : undefined}
                      aria-label={[c.ga(g.so), g.jp, l === 'vi' ? g.vi : g.en, tt].filter(Boolean).join(', ')}
                      data-tt={!sanSang ? undefined : t?.daQua ? 'qua' : laNay ? 'dang' : t?.xong ? 'do' : undefined}
                    >
                      <span className={s.cham}>{String(g.so).padStart(2, '0')}</span>
                      <span lang="ja" className={s.gaJp}>{g.jp}</span>
                      <span className={s.gaVi}>{l === 'vi' ? g.vi : g.en}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
        <p className={s.tongKet}>
          {sanSang && <>{c.tong(coBai.x, coBai.t)} {diemTb != null && c.diem(diemTb)} </>}
          {daSoan < ga.length && c.daSoan(daSoan, ga.length)}
        </p>
      </section>

      <div className={s.haiCot}>
        <VeThang course={course} ga={ga} chuaQua={(g) => !td.get(g.n)?.daQua} plan={plan} savePlan={savePlan} homNay={homNay} sanSang={sanSang} lich={lich} l={l} onOpenDay={onOpenDay} onLuu={() => am.keu([[1760, 0, 0.12], [2349, 0.1, 0.22]])} />

        {/* ═══ Sổ dấu ga ═══ */}
        <div className={s.cotDau}>
          <section aria-labelledby="so-dau">
            <div className={s.dauMuc}><h2 id="so-dau">{c.soDau}</h2>{sanSang && <span>{c.demDau(daQua.length, ga.length)}</span>}</div>
            <p className={s.moTa}>{c.soDauMo}</p>
            <ul className={s.soDau} aria-label={c.changDoc(cMo.ma, cMo.ga[0].so, cMo.ga[cMo.ga.length - 1].so)}>
              {cMo.ga.map((g) => {
                const co = sanSang && !!td.get(g.n)?.daQua;
                const chu = chuDau(g);
                return (
                  <li key={g.n}>
                    <span
                      aria-hidden
                      lang="ja"
                      className={s.dau}
                      data-co={co || undefined}
                      data-moi={(co && moi.includes(g.n)) || undefined}
                      data-hai={chu.length > 1 || undefined}
                      style={{ '--bo': BO_DAU[g.so % 4], '--xoay': `${co ? XOAY_DAU[g.so % 5] : 0}deg` } as CSSProperties}
                    >
                      {co ? chu : String(g.so).padStart(2, '0')}
                    </span>
                    <span>{c.bai(g.so)}<span className="sr-only">, {co ? c.coDau : c.chuaDau}</span></span>
                  </li>
                );
              })}
            </ul>
            <p className={s.moTa}>{loggedIn ? c.luuTk : c.luuMay}</p>
          </section>
          <section aria-labelledby="meo-tau">
            <h2 id="meo-tau" className={s.h2Nho}>{c.meo}</h2>
            <ul className={s.meo}>{c.meoDs.map((x) => <li key={x}>{x}</li>)}</ul>
          </section>
        </div>
      </div>
    </div>
  );
}

/** Hôm nay (giờ máy người học) — null ở máy chủ và lần vẽ đầu. */
function useHomNay(): string | null {
  const [d, setD] = useState<string | null>(null);
  useEffect(() => { setD(todayIso()); }, []);
  return d;
}

/* ─────────────────────────── Vé tháng (lịch học) ─────────────────────────── */

function VeThang({ course, ga, chuaQua, plan, savePlan, homNay, sanSang, lich, l, onOpenDay, onLuu }: {
  course: Course;
  ga: Ga[];
  chuaQua: (g: Ga) => boolean;
  plan: Plan | null;
  savePlan: (p: Plan | null) => void;
  homNay: string | null;
  sanSang: boolean;
  lich: string[];
  l: 'vi' | 'en';
  onOpenDay: (n: number) => void;
  onLuu: () => void;
}) {
  const c = CHU[l];
  // Đang sửa dở thì giữ bản sửa; không thì theo vé đã lưu; chưa có vé thì gợi ý T2–T6, 20:00, từ hôm nay (như lịch cũ).
  const [sua, setSua] = useState<Plan | null>(null);
  const [vuaLuu, setVuaLuu] = useState(false);
  const ve: Plan = sua ?? plan ?? { start: homNay ?? '', days: [1, 2, 3, 4, 5], time: '20:00' };
  const doi = (x: Partial<Plan>) => { setSua({ ...ve, ...x }); setVuaLuu(false); };
  const daLuu = !!plan && !sua;
  const duocLuu = ve.days.length > 0 && !!ve.start && !!ve.time;

  // Vé tới ga N2 = hết các chặng chính; hai ga kho từ bổ sung không tính vào.
  const gaCon = ga.filter((g) => g.chang !== 'kho' && chuaQua(g));
  const conLai = gaCon.length;
  // Số giờ trung bình một bài, cộng từ `minutes` của từng mục trong mục lục khoá.
  const gioMoiBai = Math.max(1, Math.round(gaCon.reduce((a, g) => a + (course.days[g.n - 1]?.lessons ?? []).filter(isReady).reduce((b, x) => b + (x.minutes || 0), 0), 0) / 60 / Math.max(1, conLai)));
  const uoc = homNay && sanSang ? tinhVe(ve.days, ve.start, homNay, conLai) : null;
  const [nam, thang] = uoc ? uoc.den.split('-').map(Number) : [0, 0];

  const taiLich = () => {
    if (!plan) return;
    const ics = buildIcs(
      plan,
      course.days.map((d) => ({ n: d.n, title: d.lessons.map((x) => x.title).join(' · ') })),
      `${window.location.origin}${window.location.pathname}`,
      course.title,
      course.stage,
    );
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
    a.download = `lich-hoc-${course.stage}.ics`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };

  return (
    <section className={s.ve} aria-labelledby="ve-thang">
      <div className={s.veDau}><h2 id="ve-thang">{c.veThang}</h2>{daLuu && <span aria-hidden lang="ja" className={s.vePhat} data-moi={vuaLuu || undefined}>{CHU_NHAT.phatHanh}</span>}<span lang="ja">{CHU_NHAT.ve}</span></div>
      <p className={s.veTuyen}><span>{c.bai(ga[0].so)}</span><i aria-hidden /><span>{c.den}</span></p>

      <fieldset className={s.thu}>
        <legend>{c.thuHoc}</legend>
        <div>
          {c.thu.map((t, i) => {
            const bat = ve.days.includes(i);
            return <button key={t} type="button" aria-pressed={bat} aria-label={c.thuDai[i]} onClick={() => doi({ days: bat ? ve.days.filter((x) => x !== i) : [...ve.days, i].sort() })}>{t}</button>;
          })}
        </div>
      </fieldset>
      <div className={s.veO}>
        <label>{c.ngayDau}<input type="date" value={ve.start} onChange={(e) => doi({ start: e.target.value })} /></label>
        <label>{c.gio}<input type="time" value={ve.time} onChange={(e) => doi({ time: e.target.value })} /></label>
      </div>

      <div className={s.duKien} aria-live="polite">
        {homNay && sanSang && (conLai === 0 ? <p>{c.daHetN2}</p> : !ve.days.length ? <p>{c.chonNgay}</p> : !uoc ? <p>{c.chonBatDau}</p> : (
          <>
            <p>{c.duKien(uoc.moiTuan, uoc.tuan, c.thang(thang, nam))}</p>
            <small>{c.uocTinh(conLai, gioMoiBai)}</small>
          </>
        ))}
      </div>

      <button type="button" className={s.nutLuu} disabled={!duocLuu || daLuu} onClick={() => { savePlan(ve); setSua(null); setVuaLuu(true); onLuu(); }}>{daLuu ? c.daLuu : c.luuVe}</button>
      {plan && sua && <button type="button" className={s.nutVe} onClick={() => setSua(null)}>{c.huy}</button>}
      {daLuu && (
        <>
          <button type="button" className={s.nutVe} onClick={taiLich}><CalendarPlus size={17} aria-hidden /> {c.themLich}</button>
          <small className={s.veNho}>{c.themLichMo(ga.length)}</small>
          <details className={s.lich}>
            <summary>{c.xemLich}</summary>
            <p>{c.lichXong(ngayNgan(lich[lich.length - 1], l))}</p>
            <div className={s.lichCuon} tabIndex={0} role="region" aria-label={c.xemLich}>
              <table>
                <thead><tr><th scope="col">{c.cotGa}</th><th scope="col">{c.cotNgay}</th><th scope="col">{c.cotTen}</th><th scope="col">{c.cotTt}</th></tr></thead>
                <tbody>
                  {ga.map((g, i) => {
                    const d = lich[i];
                    const tt = !chuaQua(g) ? 'xong' : homNay && d < homNay ? 'tre' : d === homNay ? 'nay' : '';
                    return (
                      <tr key={g.n}>
                        <td>{g.so}</td>
                        <td>{ngayNgan(d, l)}</td>
                        <td><button type="button" onClick={() => onOpenDay(g.n)}><span lang="ja">{g.jp}</span> {l === 'vi' ? g.vi : g.en}</button></td>
                        <td data-tt={tt || undefined}>{tt === 'xong' ? c.xong : tt === 'tre' ? c.treLich : tt === 'nay' ? c.nay : ''}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </details>
        </>
      )}
    </section>
  );
}
