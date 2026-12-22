'use client';

/**
 * Vỏ trang bài học: tab các phần của buổi · mục lục trang · trang giấy · tờ phiếu gia sư. Nội dung vẫn do bộ khối `Blocks`
 * vẽ, giao diện từng khối nằm ở khoi.module.css. Mọi trang của bài đều có sẵn trong DOM, trang không mở thì `hidden`:
 * lật đi lật lại không mất chữ đang gõ, bản ghi âm hay bài đang làm, và "Trải cả bài" chỉ là bỏ `hidden`.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { isReady } from '../course';
import type { Lesson } from '../types';
import { Blocks, Inline } from '../Blocks';
import { stopAudio } from '../audio';
import { docTruyVan, ghiTruyVan } from '../moiTruong';
import { inKhung } from '../inKhung';
import { chiaTrang, trangCuaBaiTap } from './chiaTrang';
import { CaNgay } from './CaNgay';
import type { Ao, VoBaiProps } from './kieu';
import s from './vo.module.css';
import k from './khoi.module.css';

const TOC_DO = [0.75, 1, 1.25];
const soVn = (n: number) => String(n).replace('.', ',');
const itChuyenDong = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function VoBaiHoc({ ao, ...p }: VoBaiProps & { ao: Ao }) {
  const { course, day, lesson, full, onTrang, neoBaiTap, luotLam } = p;
  const ten = (l: Lesson) => ao.tenPhan?.(course, l) ?? course.label(l.kind);
  const cacBai = useMemo(() => day.lessons.filter(isReady), [day]);
  const trang = useMemo(() => (full?.blocks ? chiaTrang(full.blocks) : []), [full]);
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
    setTrai(false); setMenu(false);
    const l = q.get('luyen'); // bàn đĩa mở thẳng phần luyện
    setLuyen(l);
    if (l) ghiTruyVan((x) => x.delete('luyen'));
  }, [maBai]);
  useEffect(() => {
    const t = tabRef.current;
    const b = t?.querySelector<HTMLElement>('[aria-current="page"]');
    if (t && b) t.scrollLeft = b.offsetLeft - t.clientWidth / 2 + b.offsetWidth / 2;
  }, [maBai]);

  const mo = trang.length ? Math.min(so, trang.length - 1) : 0;
  const nay = trang[mo];
  useEffect(() => { onTrang(nay && !trai ? { ten: nay.ten, blocks: nay.blocks } : null); }, [nay, trai, onTrang]);
  useEffect(() => () => onTrang(null), [onTrang]);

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
  const xongVaSang = () => {
    if (lesson && !daHoc(lesson)) p.onDanhDau(lesson.id, true);
    if (baiSau) p.onMoBai(baiSau); else p.onMoNgay();
  };
  const TrangTri = ao.TrangTri;
  const Khung = ao.KhungLuyen;
  const dangLuyen = Khung && p.noiDung && cachLuyen.some((l) => l.ma === luyen) ? luyen : null;

  const nutToc = TOC_DO.map((r) => (
    <button key={r} type="button" className={s.nhan} aria-pressed={p.rate === r} aria-label={`Tốc độ đọc ${soVn(r)}`} onClick={() => p.onRate(r)}>{soVn(r)}×</button>
  ));
  const luyenO = cachLuyen.length > 0 && (
    <section className={s.luyen}>
      <h3>Luyện cho nhớ</h3>
      <div>{cachLuyen.map((l) => <button key={l.ma} type="button" onClick={() => moLuyen(l.ma)}><b>{l.ten}</b><span>{l.mo}</span></button>)}</div>
    </section>
  );

  return (
    <div className={`${s.vo} ${ao.lop}`} data-vo-bai>
      <div className={s.khung}>
        <header className={s.dau}>
          <button type="button" className={s.nhan} onClick={p.onVe}>{ao.nhanVe}</button>
          {lesson && !dangLuyen && (
            <button type="button" className={s.nhan} aria-pressed={trai} onClick={() => { stopAudio(); setTrai(!trai); lenDau(); }}>{trai ? 'Lật từng trang' : 'Trải cả bài để in'}</button>
          )}
          {trai && lesson && (
            <button type="button" className={s.nhan} onClick={() => { const e = p.giayRef.current; if (e) inKhung(e, { lop: `${s.vo} ${ao.lop} ${s.banIn}`, tieuDe: `${course.title}: ${lesson.title}` }); }}>In ra giấy / PDF</button>
          )}
          {p.nutChu?.map((n) => <button key={n.ten} type="button" className={s.nhan} onClick={n.doi}>{n.ten}</button>)}
          {!p.giaSu && !ao.hoiOMucLuc && <button type="button" className={`${s.nhan} ${s.chiRong}`} onClick={p.onHoi}>Hỏi CuongMini</button>}
          <div className={s.toc} role="group" aria-label="Tốc độ đọc"><span aria-hidden>Tốc độ</span>{nutToc}</div>
        </header>

        <nav ref={tabRef} className={s.tab} aria-label={`Các phần của ${course.dayName(day.n).toLowerCase()}`}>
          <button type="button" aria-current={lesson ? undefined : 'page'} onClick={p.onMoNgay}>{ao.nhanNgay}<small>{course.summary(day).minutes} phút</small></button>
          {cacBai.map((l) => (
            <button key={l.id} type="button" aria-current={lesson?.id === l.id ? 'page' : undefined} onClick={() => p.onMoBai(l)}>
              {ao.hanPhan && <b className={s.tabHan} lang={course.lang}>{ao.hanPhan(course, l)}</b>}{ten(l)}<small>{l.minutes} phút{daHoc(l) ? ', đã học' : ''}</small>
            </button>
          ))}
        </nav>

        <div className={s.ba} data-rong={p.giaSu ? undefined : ''}>
          <aside className={s.trai} data-mo={menu || undefined}>
            {TrangTri && <div className={s.trangTri} aria-hidden><TrangTri course={course} day={day} /></div>}
            <nav className={s.muc} aria-label="Mục lục trang">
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
                <p>Đã học {cacBai.filter(daHoc).length} trên {cacBai.length} phần. Học lần lượt từ trên xuống. Mở một phần thì mục lục của phần đó hiện ở đây.</p>
              )}
              {ao.hoiOMucLuc && !p.giaSu && <button type="button" className={`${s.nut} ${s.hoiMuc}`} onClick={p.onHoi}>Hỏi CuongMini</button>}
            </nav>
          </aside>

          <div ref={tamGiay} className={s.neo}>
            {dangLuyen && Khung && p.noiDung && (
              <Khung ma={dangLuyen} course={course} day={day} lessons={p.noiDung} loggedIn={p.loggedIn} onDoi={setLuyen} onVe={veBai} />
            )}
            <article ref={p.giayRef} className={`${s.giay} ${k.khoi}`} hidden={!!dangLuyen} data-trai={trai || undefined} key={maBai ?? 'ngay'}>
              <div ref={tieuDeRef} tabIndex={-1} className={s.diemDau} role="note" aria-label={lesson ? `${lesson.title}${nay ? `, trang ${mo + 1} trên ${trang.length}` : ''}` : ao.nhanNgay} />
              {!lesson && <CaNgay ao={ao} {...p} cacBai={cacBai} luyen={luyenO} />}
              {lesson && (
                <>
                  <header className={s.dauBai} hidden={!trai && mo > 0}>
                    <p className={s.nhom}>{course.badgeWord} {course.dayNum(day.n)} · {course.en(lesson.kind)}</p>
                    <h1>{lesson.title}</h1>
                    <p className={s.dich}><b>Mục tiêu (Aims):</b> {lesson.goal} <span className={s.phut}>~{lesson.minutes} phút</span></p>
                    {p.dauBai}
                  </header>
                  {full ? trang.map((t, i) => (
                    <section key={`${i}:${luotLam}`} className={s.trang} hidden={!trai && i !== mo} data-trang={i + 1}>
                      {t.tieuDe !== null && <h2 className={s.h}><Inline text={t.tieuDe} /></h2>}
                      {t.viTriH !== null && p.sauTieuDe?.(t.viTriH)}
                      <Blocks blocks={t.blocks} sauTieuDe={p.sauTieuDe ? (j) => p.sauTieuDe?.(t.viTri[j]) : undefined} />
                    </section>
                  )) : p.loiTai ? (
                    <p className={s.cho} role="alert">Không tải được nội dung bài (mạng chập chờn hoặc web vừa cập nhật). <button type="button" className={s.nut} onClick={p.onThuLai}>Thử lại</button></p>
                  ) : <p className={s.cho} aria-busy="true">Đang tải bài…</p>}

                  {full && (
                    <footer className={s.cuoi}>
                      {cuoi && luyenO}
                      <div className={s.latTrang}>
                        {!trai && mo > 0 && <button type="button" className={s.nut} onClick={() => lat(mo - 1)}>Trang trước</button>}
                        {(trai || mo === 0) && baiTruocDo && <button type="button" className={s.nut} onClick={() => p.onMoBai(baiTruocDo)}>Phần trước: {ten(baiTruocDo)}</button>}
                        {!trai && <span className={s.viTri}>Trang {mo + 1} trên {trang.length}</span>}
                        {!cuoi && <button type="button" className={`${s.nhan} ${s.do} ${s.toNut}`} onClick={() => lat(mo + 1)}><span>Lật sang: <Inline text={trang[mo + 1].ten} /></span></button>}
                        {cuoi && (
                          <>
                            <button type="button" className={s.nut} aria-pressed={daHoc(lesson)} onClick={() => p.onDanhDau(lesson.id, !daHoc(lesson))}>{daHoc(lesson) ? 'Đã học xong' : 'Đánh dấu đã học'}</button>
                            {p.onXoaDiem && <button type="button" className={s.nut} onClick={p.onXoaDiem}>Xoá điểm và làm lại</button>}
                            <button type="button" className={`${s.nhan} ${s.do} ${s.toNut}`} onClick={xongVaSang}>{baiSau ? `Phần tiếp: ${ten(baiSau)}` : `Xem tổng kết ${course.dayName(day.n).toLowerCase()}`}</button>
                          </>
                        )}
                      </div>
                    </footer>
                  )}
                </>
              )}
            </article>
          </div>

          {p.giaSu && <aside className={s.phai} aria-label="Hỏi CuongMini"><div className={s.phieu}>{p.giaSu}</div></aside>}
        </div>
        {p.nutVo && <div className={s.nutVo}>{p.nutVo}</div>}
      </div>

      <div className={s.duoi} role="group" aria-label="Thanh nhanh">
        <button type="button" className={s.nhan} aria-expanded={menu} onClick={() => { setMenu(!menu); if (!menu) window.scrollTo({ top: 0, behavior: itChuyenDong() ? 'auto' : 'smooth' }); }}>Mục lục</button>
        {nutToc}
        <button type="button" className={`${s.nhan} ${s.do}`} onClick={p.onHoi}>Hỏi</button>
      </div>
      <div className={s.toi} aria-hidden />
    </div>
  );
}
