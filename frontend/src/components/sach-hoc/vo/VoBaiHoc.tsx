'use client';

/**
 * Vỏ trang bài học: tab các phần của buổi · mục lục trang · trang giấy · tờ phiếu gia sư. Nội dung vẫn do bộ khối `Blocks`
 * vẽ, giao diện từng khối nằm ở khoi.module.css. Mọi trang của bài đều có sẵn trong DOM, trang không mở thì `hidden`:
 * lật đi lật lại không mất chữ đang gõ, bản ghi âm hay bài đang làm, và "Trải cả bài" chỉ là bỏ `hidden`.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { baoHoc } from '../../cuongmini/gan/baoHoc';
import NenTran from '@/components/common/NenTran';
import { isReady } from '../course';
import type { Lesson } from '../types';
import { Blocks, ChuBoSung, Inline } from '../Blocks';
import { TutorCtx, useTutor } from '../tutorContext';
import { stopAudio } from '../audio';
import { docTruyVan, ghiTruyVan } from '../moiTruong';
import { inKhung } from '../inKhung';
import { useLopHtml } from '@/hooks/useLopHtml';
import { keu } from '@/lib/amThanhHoc';
import { chiaCot, chiaTrang, trangCuaBaiTap } from './chiaTrang';
import { HaiCot } from './HaiCot';
import { CaNgay } from './CaNgay';
import { ChuHan } from './khoiTrung';
import type { Ao, VoBaiProps } from './kieu';
import { NenKhungCanh } from './khung-canh/NenKhungCanh';
import { NutKhungCanh } from './khung-canh/NutKhungCanh';
import { useKhungCanh } from './khung-canh/useKhungCanh';
import { NutDoiKhoa } from '@/components/language/loi-ra/NutDoiKhoa';
import { NutDoiNgonNgu } from '@/components/language/loi-ra/NutDoiNgonNgu';
import s from './vo.module.css';
import k from './khoi.module.css';
import { useChu } from '../chu/useChu';
import { GhiChuTiengViet } from '../chu/GhiChuTiengViet';
import { useNgonNgu } from '../chu/nen';
import { soThap } from '../chu/so';

const TOC_DO = [0.75, 1, 1.25];
const itChuyenDong = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function VoBaiHoc({ ao, ...p }: VoBaiProps & { ao: Ao }) {
  const cx = useChu();
  const ngonNgu = useNgonNgu();
  const { course, day, lesson, full, onTrang, neoBaiTap, luotLam } = p;
  const cacBai = useMemo(() => day.lessons.filter(isReady), [day]);
  const trang = useMemo(() => (full?.blocks ? chiaTrang(full.blocks, cx.trangCt) : []), [full, cx]);
  const cot = useMemo(() => trang.map((t) => chiaCot(t.blocks)), [trang]);
  const [so, setSo] = useState(0);
  const [trai, setTrai] = useState(false);
  const [menu, setMenu] = useState(false);
  const [luyen, setLuyen] = useState<string | null>(null);
  const tamGiay = useRef<HTMLDivElement>(null);
  const tieuDeRef = useRef<HTMLDivElement>(null);
  const tabRef = useRef<HTMLElement>(null);
  const maBai = lesson?.id ?? null;

  /* Đổi bài: về trang 1, trừ khi địa chỉ có ?trang= (tải lại trang, hoặc bấm một điểm ngữ pháp ở tab đầu). */
  const baiTruoc = useRef<string | null | undefined>(undefined);
  useEffect(() => {
    if (baiTruoc.current === maBai) return;
    baiTruoc.current = maBai;
    const q = docTruyVan();
    setSo(maBai ? Math.max(0, (Number(q.get('trang')) || 1) - 1) : 0);
    setTrai(false); setMenu(false); setHoiMo(false);
    const l = q.get('luyen'); // bàn đĩa mở thẳng phần luyện
    setLuyen(l);
    if (l) ghiTruyVan((x) => x.delete('luyen'));
  }, [maBai]);
  useEffect(() => {
    const t = tabRef.current;
    const b = t?.querySelector<HTMLElement>('[aria-current="page"]');
    if (t && b) t.scrollLeft = b.offsetLeft - t.clientWidth / 2 + b.offsetWidth / 2;
  }, [maBai]);
  const mucRef = useRef<HTMLElement>(null);

  const mo = trang.length ? Math.min(so, trang.length - 1) : 0;
  const nay = trang[mo];
  /** Trang hai cột (bài đọc cạnh câu hỏi) cần cả bề ngang: mục lục và CuongMini tạm cất, bấm nút thì hiện lại. */
  const haiCot = !!cot[mo] && !trai && !luyen;
  const [hoiMo, setHoiMo] = useState(false);
  const tutorGoc = useTutor();
  const tutor = useMemo(() => ({ ...tutorGoc, ask: (a: Parameters<typeof tutorGoc.ask>[0]) => { setHoiMo(true); tutorGoc.ask(a); } }), [tutorGoc]);
  const giaSu = haiCot && !hoiMo ? null : p.giaSu;
  const moHoi = () => { setHoiMo(true); p.onHoi(); };
  useEffect(() => { onTrang(nay && !trai ? { ten: nay.ten, blocks: nay.blocks } : null); }, [nay, trai, onTrang]);
  useEffect(() => () => onTrang(null), [onTrang]);
  /* Mục lục dài (bài tra cứu hơn trăm mục): giữ mục đang mở trong tầm nhìn, chỉ cuộn mục lục. */
  useEffect(() => {
    const m = mucRef.current, b = m?.querySelector<HTMLElement>('[aria-current="page"]');
    if (m && b && (b.offsetTop < m.scrollTop || b.offsetTop + b.offsetHeight > m.scrollTop + m.clientHeight)) m.scrollTop = b.offsetTop - m.clientHeight / 2;
  }, [mo, maBai, trang]);

  const lenDau = useCallback(() => {
    requestAnimationFrame(() => {
      tamGiay.current?.scrollIntoView({ block: 'start', behavior: itChuyenDong() ? 'auto' : 'smooth' });
      tieuDeRef.current?.focus({ preventScroll: true });
    });
  }, []);
  const lat = useCallback((i: number) => {
    stopAudio();
    setSo(i); setMenu(false);
    ghiTruyVan((q) => { if (i > 0) q.set('trang', String(i + 1)); else q.delete('trang'); });
    lenDau();
  }, [lenDau]);

  /* Huấn luyện › "làm lại bài tập này": mở trang chứa nó, CoursePage tự cuộn tới khi thấy phần tử. */
  useEffect(() => {
    if (!neoBaiTap || !trang.length) return;
    const i = trangCuaBaiTap(trang, neoBaiTap);
    if (i >= 0) { setLuyen(null); setSo(i); }
  }, [neoBaiTap, trang]);

  const viTri = lesson ? cacBai.findIndex((l) => l.id === lesson.id) : -1;
  const baiTruocDo = viTri > 0 ? cacBai[viTri - 1] : null;
  const baiSau = viTri >= 0 ? cacBai[viTri + 1] ?? null : null;
  const daHoc = (l: Lesson) => p.done.includes(l.id);
  const cuoi = trai || mo >= trang.length - 1;
  const cachLuyen = useMemo(() => (p.noiDung ? ao.luyen?.(p.noiDung) ?? [] : []), [ao, p.noiDung]);
  const moLuyen = (ma: string) => { stopAudio(); setLuyen(ma); setMenu(false); lenDau(); };
  const veBai = useCallback(() => { stopAudio(); setLuyen(null); lenDau(); }, [lenDau]);
  const danhDau = (id: string, xong: boolean) => { if (xong && ao.tiengXong) keu(ao.tiengXong); if (xong) baoHoc('xong', { im: !!ao.tiengXong }); p.onDanhDau(id, xong); };
  /** Chỉ sang phần khác, KHÔNG đánh dấu đã học: lướt qua chưa phải là học xong (NEXTXONG2912). */
  const sang = () => { if (baiSau) p.onMoBai(baiSau); else p.onMoNgay(); };
  const xongVaSang = () => { if (lesson && !daHoc(lesson)) danhDau(lesson.id, true); sang(); };
  /** Nhóm bài đứng ngoài các buổi (mở đầu, tra cứu): không có tab đầu, tab mang tên bài. */
  const ngoai = day.n === 0;
  const tenBuoi = ngoai ? cx.phanMoDau : cx.tenBuoiThuong(course.dayName(day.n));
  const nhan = (l: Lesson) => (ngoai ? l.title : ao.tenPhan?.(course, l) ?? course.label(l.kind));
  const chuaHoc = cacBai.find((l) => !daHoc(l)) ?? null;
  const tiep = lesson
    ? { ten: baiSau ? `${cx.phanTiep} ${nhan(baiSau)}` : ngoai ? ao.nhanVe : cx.xemTongKetBuoi(tenBuoi), mo: () => { setLuyen(null); sang(); } }
    : chuaHoc ? { ten: `${cx.hocTiep}: ${nhan(chuaHoc)}`, mo: () => { setLuyen(null); p.onMoBai(chuaHoc); } } : null;
  /** Nút chính cuối bài: chưa đánh dấu thì nói rõ là bấm vào sẽ tính học xong. */
  const nhanXong = lesson && !daHoc(lesson) ? `${cx.xongRoiSang} ${baiSau ? nhan(baiSau) : tiep?.ten}` : tiep?.ten ?? '';
  const kc = useKhungCanh();
  useLopHtml('co-vo-bai');
  const TrangTri = ao.TrangTri;
  const Khung = ao.KhungLuyen;
  const dangLuyen = Khung && p.noiDung && cachLuyen.some((l) => l.ma === luyen) ? luyen : null;

  const nutToc = TOC_DO.map((r) => (
    <button key={r} type="button" className={s.nhan} aria-pressed={p.rate === r} aria-label={`${cx.tocDoDoc} ${soThap(r, ngonNgu)}`} onClick={() => p.onRate(r)}>{soThap(r, ngonNgu)}×</button>
  ));
  const theLuyen = cachLuyen.length > 0 && (
      <div className={s.theLuyen}>{cachLuyen.map((l) => <button key={l.ma} type="button" onClick={() => moLuyen(l.ma)}><b>{l.ten}</b><span>{l.mo}</span></button>)}</div>
  );
  const luyenO = theLuyen && <section className={s.luyen}><h3>{cx.luyenNho}</h3>{theLuyen}</section>;

  return (
    <TutorCtx.Provider value={tutor}>
    <div className={`${s.vo} ${ao.lop}`} data-vo-bai data-nen-tran="bai" data-canh={kc.canh ?? undefined}><NenTran />
      <NenKhungCanh kc={kc} kieu="bai" />
      <div className={s.khung}>
        <header className={s.dau}>
          <NutDoiNgonNgu lop={s.nhan} />
          <NutDoiKhoa lop={s.nhan} />
          <button type="button" className={s.nhan} onClick={p.onVe}>{ao.nhanVe}</button>
          {lesson && !dangLuyen && (
            <button type="button" className={s.nhan} aria-pressed={trai} onClick={() => { stopAudio(); setTrai(!trai); lenDau(); }}>{trai ? cx.latTung : cx.traiCa}</button>
          )}
          {haiCot && <button type="button" className={`${s.nhan} ${s.nutMuc}`} aria-expanded={menu} onClick={() => setMenu(!menu)}>{cx.mucLuc}</button>}
          {trai && lesson && (
            <button type="button" className={s.nhan} onClick={() => { const e = p.giayRef.current; if (e) inKhung(e, { lop: `${s.vo} ${ao.lop} ${s.banIn}`, tieuDe: `${course.title}: ${lesson.title}` }); }}>{cx.inGiay}</button>
          )}
          {p.nutChu?.map((n) => <button key={n.ten} type="button" className={s.nhan} onClick={n.doi}>{n.ten}</button>)}
          {!giaSu && !ao.hoiOMucLuc && <button type="button" className={`${s.nhan} ${s.chiRong}`} onClick={moHoi}>{cx.hoiMini}</button>}
          {p.nutPhongCach?.(s.nhan)}
          <NutKhungCanh kc={kc} lop={s.nhan} />
          <div className={s.toc} role="group" aria-label={cx.tocDoDoc}><span aria-hidden>{cx.tocDo}</span>{nutToc}</div>
        </header>

        <nav ref={tabRef} className={s.tab} aria-label={cx.cacPhan(tenBuoi)}>
          {!ngoai && <button type="button" aria-current={lesson ? undefined : 'page'} onClick={p.onMoNgay}>{ao.nhanNgay}<small>{cx.phut(course.summary(day).minutes)}</small></button>}
          {cacBai.map((l) => (
            <button key={l.id} type="button" aria-current={lesson?.id === l.id ? 'page' : undefined} onClick={() => p.onMoBai(l)}>
              {ao.hanPhan && !ngoai && <b className={s.tabHan} lang={course.lang}>{ao.hanPhan(course, l)}</b>}{nhan(l)}<small>{cx.phut(l.minutes)}{daHoc(l) ? `, ${cx.daHocNho}` : ''}</small>
            </button>
          ))}
        </nav>

        <div className={s.ba} data-rong={giaSu ? undefined : ''} data-hai-cot={haiCot || undefined} data-muc={menu || undefined}>
          <aside className={s.trai} data-mo={menu || undefined}>
            {TrangTri && <div className={s.trangTri} aria-hidden><TrangTri course={course} day={day} /></div>}
            <nav ref={mucRef} className={s.muc} aria-label={cx.mucLucTrang}>
              {lesson ? (
                <ol>
                  {trang.map((t, i) => (
                    <li key={i}>
                      <button type="button" aria-current={i === mo && !trai && !dangLuyen ? 'page' : undefined} data-qua={i < mo || undefined} onClick={() => { setLuyen(null); setTrai(false); lat(i); }}>
                        <b>{i + 1}</b><span><Inline text={t.ten} /></span>
                      </button>
                    </li>
                  ))}
                </ol>
              ) : (
                <p>{cx.daHocPhan(cacBai.filter(daHoc).length, cacBai.length)}</p>
              )}
              {ao.hoiOMucLuc && !giaSu && <button type="button" className={`${s.nut} ${s.hoiMuc}`} onClick={moHoi}>{cx.hoiMini}</button>}
            </nav>
          </aside>

          <div ref={tamGiay} className={s.neo}>
            {dangLuyen && Khung && p.noiDung && (
              <Khung ma={dangLuyen} course={course} day={day} lessons={p.noiDung} loggedIn={p.loggedIn} onDoi={setLuyen} onVe={veBai} tiep={tiep} />
            )}
            <article ref={p.giayRef} className={`${s.giay} ${k.khoi}`} hidden={!!dangLuyen} data-trai={trai || undefined} key={maBai ?? 'ngay'}>
              <div ref={tieuDeRef} tabIndex={-1} className={s.diemDau} role="note" aria-label={lesson ? `${lesson.title}${nay ? `, ${cx.trangTren(mo + 1, trang.length).toLowerCase()}` : ''}` : ao.nhanNgay} />
              {!lesson && <CaNgay ao={ao} {...p} cacBai={cacBai} luyen={luyenO} />}
              {lesson && (
                <>
                  <header className={s.dauBai} hidden={!trai && mo > 0}>
                    <p className={s.nhom}>{ngoai ? course.title : <ChuHan text={`${course.badgeWord} ${course.dayNum(day.n)} · ${course.en(lesson.kind)}`} />}</p>
                    <h1>{lesson.title}</h1>
                    <p className={s.dich}><b>{cx.mucTieuAims}</b> <ChuHan text={lesson.goal} /> <span className={s.phut}>~{cx.phut(lesson.minutes)}</span></p>
                    <GhiChuTiengViet />
                    {p.dauBai}
                  </header>
                  {full ? trang.map((t, i) => (
                    <section key={`${i}:${luotLam}`} className={s.trang} hidden={!trai && i !== mo} data-trang={i + 1}>
                      {t.tieuDe !== null && <h2 className={s.h}><ChuBoSung text={t.tieuDe} /></h2>}
                      {t.viTriH !== null && p.sauTieuDe?.(t.viTriH)}
                      {cot[i]
                        ? <HaiCot blocks={t.blocks} cot={cot[i]!} sauTieuDe={p.sauTieuDe ? (j) => p.sauTieuDe?.(t.viTri[j]) : undefined} moHoi={!!neoBaiTap && trangCuaBaiTap([t], neoBaiTap) === 0} />
                        : <Blocks blocks={t.blocks} sauTieuDe={p.sauTieuDe ? (j) => p.sauTieuDe?.(t.viTri[j]) : undefined} />}
                    </section>
                  )) : p.loiTai ? (
                    <p className={s.cho} role="alert">{cx.loiTaiNoiDung} <button type="button" className={s.nut} onClick={p.onThuLai}>{cx.thuLai}</button></p>
                  ) : <p className={s.cho} aria-busy="true">{cx.dangTaiBai}</p>}

                  {full && (
                    <footer className={s.cuoi}>
                      {cuoi && theLuyen && tiep && (
                        <section className={s.luyen}>
                          <h3>{cx.hetPhan}</h3>
                          <p><b>1.</b> {cx.buoc1}</p>
                          {theLuyen}
                          <p><b>2.</b> {cx.buoc2(nhanXong)}</p>
                        </section>
                      )}
                      <div className={s.latTrang}>
                        {!trai && mo > 0 && <button type="button" className={s.nut} onClick={() => lat(mo - 1)}>{cx.trangTruoc}</button>}
                        {(trai || mo === 0) && baiTruocDo && <button type="button" className={s.nut} onClick={() => p.onMoBai(baiTruocDo)}>{cx.phanTruoc} {nhan(baiTruocDo)}</button>}
                        {!trai && <span className={s.viTri}>{cx.trangTren(mo + 1, trang.length)}</span>}
                        {!cuoi && <button type="button" className={`${s.nhan} ${s.do} ${s.toNut}`} onClick={() => lat(mo + 1)}><span>{cx.latSang} <Inline text={trang[mo + 1].ten} /></span></button>}
                        {cuoi && (
                          <>
                            {daHoc(lesson)
                              ? <button type="button" className={s.nut} aria-pressed onClick={() => danhDau(lesson.id, false)}>{cx.daHocXong}</button>
                              : <button type="button" className={s.nut} onClick={sang}>{cx.sangChuaXong}</button>}
                            {p.onXoaDiem && <button type="button" className={s.nut} onClick={p.onXoaDiem}>{cx.xoaDiem}</button>}
                            <button type="button" className={`${s.nhan} ${s.do} ${s.toNut}`} onClick={xongVaSang}>{nhanXong}</button>
                          </>
                        )}
                      </div>
                    </footer>
                  )}
                </>
              )}
            </article>
          </div>

          {giaSu && <aside className={s.phai} aria-label={cx.hoiMini}><div className={s.phieu}>{giaSu}</div></aside>}
        </div>
        {p.nutVo && <div className={s.nutVo}>{p.nutVo}</div>}
      </div>

      <div className={s.duoi} role="group" aria-label={cx.thanhNhanh}>
        <button type="button" className={s.nhan} aria-expanded={menu} onClick={() => { setMenu(!menu); if (!menu) window.scrollTo({ top: 0, behavior: itChuyenDong() ? 'auto' : 'smooth' }); }}>{cx.mucLuc}</button>
        {nutToc}
        <button type="button" className={`${s.nhan} ${s.do}`} onClick={p.onHoi}>{cx.hoi}</button>
      </div>
      <div className={s.toi} aria-hidden />
    </div>
    </TutorCtx.Provider>
  );
}
