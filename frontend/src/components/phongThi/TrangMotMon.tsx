'use client';

/** Phòng thi › một môn (mẫu Mau-phong-thi/Mon.dc.html): đề theo loại và học kỳ, chương, tiến bộ, và ô tạo đề mới. */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import NenTran from '@/components/common/NenTran';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import toast from 'react-hot-toast';
import { CalendarDays } from 'lucide-react';
import { useNgonNguDe } from '@/app/exam/useNgonNguDe';
import { examMockApi, type MockHistory, type MockOverview } from '@/lib/api';
import { loiCua, phongThiApi, type DeCuaMon, type LoaiDe, type TrangMon, type MonDau } from '@/lib/phongThi/api';
import { useAuthStore } from '@/store/authStore';
import ChonCach, { type Cach as CachDe } from './ChonCach';
import { HopNgayThi, type CuaToi } from './SapThi';
import TienBo from './TienBo';
import { TuCuaMon } from './TuKhoaDe';
import { BiaMon, BtHoc, BtLoai, BtMua, BtOn, BtThi, muaCua, tenKy, Vong } from './bia';
import { chu, dem, diem1, ghiDiaChi, Hop, ten, TEN_LOAI, useNhoCuon, type L } from './dungChung';
import g from './goc.module.css';
import s from './trangMotMon.module.css';

type The = 'fe' | 'pe' | 'pt' | 'chuong' | 'tu' | 'tien-bo';
type Cach = 'thi' | 'cuongmini';
const nho = new Map<string, TrangMon>();

/** `dau`: thông tin bìa máy chủ gửi sẵn, để hình và tên môn có ngay lúc vẽ lần đầu, không chờ danh sách đề. */
export default function TrangMotMon({ ma, dau }: { ma: string; dau?: MonDau | null }) {
  const sp = useSearchParams();
  const router = useRouter();
  const [L] = useNgonNguDe();
  const t = chu(L);
  const dangNhap = useAuthStore((x) => x.isAuthenticated);

  const [d, setD] = useState<TrangMon | null>(nho.get(ma.toLowerCase()) ?? null);
  const [loi, setLoi] = useState<'404' | 'mang' | null>(null);
  const [theChon, setThe] = useState<The | null>(() => { const x = sp.get('the'); return ['fe', 'pe', 'pt', 'chuong', 'tu', 'tien-bo'].includes(x ?? '') ? x as The : null; });
  const [nam, setNam] = useState(Number(sp.get('nam')) || 0);
  const [n, setN] = useState(() => Math.max(30, Number(sp.get('xem')) || 0));
  const [moDe, setMoDe] = useState<{ x: DeCuaMon; cach?: CachDe } | null>(null);
  const [ov, setOv] = useState<MockOverview | null>(null);
  const [hist, setHist] = useState<MockHistory | null>(null);
  const [toi, setToi] = useState<CuaToi | null>(null);
  const [datNgay, setDatNgay] = useState(false);
  const [veMon, setVeMon] = useState('/exam');

  const [chuong, setChuong] = useState<Set<string>>(() => { const x = sp.get('chuong'); return new Set(x && /^\d+$/.test(x) ? [`s${x}`] : []); });
  const [cach, setCach] = useState<Cach>('thi');
  const [soCau, setSoCau] = useState(0);
  const [phut, setPhut] = useState<number | null>(null);
  const [nguon, setNguon] = useState<'mix' | 'real' | 'quiz'>('mix');
  const [dangTao, setDangTao] = useState(false);
  const lapRef = useRef<HTMLElement>(null);

  useEffect(() => {
    let song = true;
    phongThiApi.deCuaMon(ma).then((r) => { if (!song) return; nho.set(ma.toLowerCase(), r.data.data); setD(r.data.data); })
      .catch((e) => { if (song && !nho.has(ma.toLowerCase())) setLoi((e as { response?: { status?: number } })?.response?.status === 404 ? '404' : 'mang'); });
    examMockApi.overview(ma).then((r) => { if (song) { setOv(r.data.data); setSoCau((x) => x || r.data.data.fe.soCau); } }).catch(() => {});
    return () => { song = false; };
  }, [ma, dangNhap]);
  useEffect(() => {
    if (!dangNhap) return;
    examMockApi.history(ma).then((r) => setHist(r.data.data)).catch(() => {});
    phongThiApi.cuaToi().then((r) => setToi(r.data.data)).catch(() => {});
  }, [ma, dangNhap]);
  useEffect(() => { try { setVeMon(`/exam${sessionStorage.getItem('pt-ve') ?? ''}`); } catch { /* chế độ riêng tư */ } }, []);

  const mon: MonDau | undefined = d?.mon ?? dau ?? undefined;
  const the: The = theChon ?? (!mon || mon.fe ? 'fe' : mon.pe ? 'pe' : mon.pt ? 'pt' : 'chuong');
  const loai: LoaiDe | null = the === 'fe' ? 'FE' : the === 'pe' ? 'PE' : the === 'pt' ? 'PT' : null;
  const cungLoai = useMemo(() => (d?.de ?? []).filter((x) => x.loai === loai), [d, loai]);
  const cacNam = useMemo(() => [...new Set(cungLoai.map((x) => x.nam).filter((x): x is number => !!x))].sort((a, b) => b - a), [cungLoai]);
  const namDung = cacNam.includes(nam) ? nam : 0;
  const hien = cungLoai.filter((x) => !namDung || x.nam === namDung);

  // Danh sách đã xếp mới trước: đề của học kỳ mới nhất mà chưa làm thì mang nhãn "Mới".
  const kyMoi = (d?.de ?? []).find((x) => x.ky)?.ky ?? null;

  const lanDau = useRef(true);
  useEffect(() => {
    if (lanDau.current) { lanDau.current = false; return; }
    ghiDiaChi({ the: theChon, nam: namDung ? String(namDung) : null, xem: n > 30 ? String(n) : null, chuong: null, course: null, kind: null });
  }, [theChon, namDung, n]);
  useNhoCuon(`mon-${ma}`, !!d);

  // ── Tạo đề mới ──
  const nhom = useMemo(() => (ov?.nganHang.nhom ?? []).filter((x) => x.nganHang > 0), [ov]);
  const chuongThat = nhom.filter((x) => x.nhom !== 'khac');
  const sucChua = nhom.filter((x) => !chuong.size || chuong.has(x.nhom)).reduce((a, x) => a + (nguon === 'real' ? x.nganHang - x.quiz : nguon === 'quiz' ? x.quiz : x.nganHang), 0);
  const cacSo = [...new Set([10, 25, ov?.fe.soCau ?? 50])].sort((a, b) => a - b);
  const soThat = Math.min(soCau || 50, Math.max(sucChua, 0) || soCau || 50);
  const phutThat = phut ?? (ov ? Math.max(5, Math.round((ov.fe.phut * (soCau || 50)) / ov.fe.soCau)) : 60);
  const khongTron = !!ov && sucChua < 3;
  const nutChinh = dangTao ? t('Đang tạo đề', 'Creating your paper') : cach === 'thi' ? t(`Thi ${soThat} câu, ${phutThat} phút`, `Start ${dem(soThat, 'question')}, ${phutThat} min`) : t(`Ôn ${soThat} câu cùng CuongMini`, `Study ${dem(soThat, 'question')} with CuongMini`);

  const taoDe = useCallback(async (o?: { nhom: string[]; soCau: number; cach: Cach }) => {
    if (!dangNhap) { router.push(`/login?callbackUrl=${encodeURIComponent(`/exam/${ma}`)}`); return; }
    setDangTao(true);
    const nh = o?.nhom ?? [...chuong];
    try {
      const r = await examMockApi.startFe(ma, { soCau: o?.soCau ?? soCau, phut: phutThat, cheDo: o?.cach ?? cach, nguon, nhom: nh.length ? nh : undefined });
      router.push(`/exam/phong/${r.data.data.attemptId}`);
    } catch (e) { setDangTao(false); toast.error(loiCua(e, t('Chưa tạo được đề. Thử lại nhé.', 'Could not create the paper. Please try again.'), L)); }
  }, [dangNhap, router, ma, chuong, soCau, phutThat, cach, nguon, t]);

  if (loi) {
    return (
      <div className={g.goc}><div className={s.bao}>
        <div className={s.trong} role="alert">
          <p>{loi === '404' ? t(`Phòng thi chưa có môn ${ma}.`, `There is no course ${ma} in the Exam Room.`) : t('Chưa tải được trang môn. Kiểm tra mạng rồi tải lại.', 'Could not load this course. Check your connection and reload.')}</p>
          <Link className={g.gach} href="/exam">{t('Xem tất cả môn', 'See all courses')}</Link>
        </div>
      </div></div>
    );
  }

  const cacThe: Array<[The, string]> = !mon ? [] : ([
    mon.fe ? ['fe', `${TEN_LOAI.FE[L === 'vi' ? 0 : 1]} ${mon.fe}`] : null, mon.pe ? ['pe', `${TEN_LOAI.PE[L === 'vi' ? 0 : 1]} ${mon.pe}`] : null, mon.pt ? ['pt', `${TEN_LOAI.PT[L === 'vi' ? 0 : 1]} ${mon.pt}`] : null,
    ['chuong', t('Theo chương', 'By chapter')], ['tu', t('Từ vựng', 'Words')], ['tien-bo', t('Tiến bộ', 'Progress')],
  ].filter(Boolean) as Array<[The, string]>);
  const ngay = toi?.ngayThi[mon?.ma ?? ''];
  const soDaLam = (d?.de ?? []).filter((x) => x.my?.diem != null).length;
  const deThi = (d?.de ?? []).find((x) => x.kind === 'FE' && x.coDapAn !== 'KHONG') ?? (d?.de ?? []).find((x) => x.kind === 'PE');
  const deOn = (d?.de ?? []).find((x) => x.kind === 'FE') ?? (d?.de ?? []).find((x) => x.kind === 'PE');
  const coThi = !!deThi || (!!ov && !khongTron); const coOn = !!deOn || (!!ov && !khongTron);
  /** Nút trên bìa: đủ câu dạng chữ thì trộn một đề mới, không thì mở đề mới nhất của môn. */
  const vaoNhanh = (c: Cach) => {
    if (ov && !khongTron) { void taoDe({ nhom: [], soCau: ov.fe.soCau, cach: c }); return; }
    const x = c === 'thi' ? deThi : deOn; if (x) setMoDe({ x, cach: x.kind === 'FE' ? c : undefined });
  };
  const phimThe = (e: React.KeyboardEvent) => {
    const i = cacThe.findIndex(([k]) => k === the); const j = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : -1;
    if (j < 0 || j >= cacThe.length) return;
    e.preventDefault(); setThe(cacThe[j][0]); (e.currentTarget.children[j] as HTMLElement)?.focus();
  };

  return (
    <div className={`${g.goc} ${g.nenSau}`} data-nen-tran="trang" data-ml={L}><NenTran />
      <div className={s.bao}>
        <div className={s.tren}><Link className={g.lk} href={veMon}>{t('← Tất cả môn', '← All courses')}</Link></div>
        <header className={s.bia}>
          {/* Nền là chính bìa môn phóng to và làm mờ: màu đầu trang luôn theo bìa, không cần bảng màu riêng. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {mon?.bia && <img className={s.nenBia} src={mon.bia} alt="" aria-hidden="true" />}
          <div className={s.chu}>
            <h1 data-dai={!!mon?.web}>{mon?.web ? ten(mon.ten, L) : mon?.ma ?? ma}</h1>
            {mon && !mon.web && <h2>{ten(mon.ten, L)}</h2>}
            {mon ? (
              <ul className={s.dem}>
                {!mon.web && mon.ky && <li>{t(`Kỳ ${mon.ky}`, `Term ${mon.ky}`)}</li>}
                {([['FE', mon.fe, t('đề cuối kỳ', mon.fe === 1 ? 'final exam' : 'final exams')], ['PE', mon.pe, t('đề thực hành', mon.pe === 1 ? 'practical exam' : 'practical exams')], ['PT', mon.pt, t('đề kiểm tra', mon.pt === 1 ? 'progress test' : 'progress tests')]] as Array<[LoaiDe, number, string]>).filter(([, x]) => x > 0).map(([k, x, y]) => <li key={k}><BtLoai loai={k} co={17} />{x} {y}</li>)}
              </ul>
            ) : <p>{t('Đang tải đề', 'Loading papers')}</p>}
            {d && soDaLam > 0 && <div className={s.daLam}><i><u style={{ width: `${(soDaLam / d.de.length) * 100}%` }} /></i>{t(`Đã làm ${soDaLam} trên ${d.de.length} đề`, `${soDaLam} of ${dem(d.de.length, 'paper')} done`)}</div>}
            <div className={s.ba}>
              {mon && <button type="button" className={g.thi} disabled={dangTao || !coThi} onClick={() => vaoNhanh('thi')}><BtThi />{t('Thi thử', 'Mock exam')}</button>}
              {mon && <button type="button" className={g.on} disabled={dangTao || !coOn} onClick={() => vaoNhanh('cuongmini')}><BtOn />{t('Ôn cùng CuongMini', 'Study with CuongMini')}</button>}
              {mon?.hoc && <Link className={g.hoc} href={mon.hoc}><BtHoc />{t('Học môn này', 'Take this course')}</Link>}
              {mon && dangNhap && toi && (
                <button type="button" className={s.ngayThi} onClick={() => setDatNgay(true)}><CalendarDays size={17} strokeWidth={1.6} aria-hidden="true" />
                  {ngay ? t(`Thi ${ngay.loai} ngày ${new Date(`${ngay.ngay}T00:00:00`).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' })}`, `${ngay.loai} on ${new Date(`${ngay.ngay}T00:00:00`).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}`) : t('Đặt ngày thi', 'Set exam date')}
                </button>
              )}
            </div>
          </div>
          {mon && <BiaMon m={mon} L={L} className={s.anhBia} />}
        </header>

        <div className={s.hai}>
          <section>
            <div className={s.the} role="tablist" aria-label={t('Phần của môn', 'Course sections')} onKeyDown={phimThe}>
              {cacThe.map(([k, x]) => <button key={k} type="button" role="tab" id={`the-${k}`} aria-controls="khung-the" aria-selected={the === k} tabIndex={the === k ? 0 : -1} onClick={() => { setThe(k); setN(30); }}>{x}</button>)}
            </div>
            <div id="khung-the" role="tabpanel" aria-labelledby={`the-${the}`}>
              {!d && Array.from({ length: 6 }, (_, i) => <div key={i} className={s.khung} aria-hidden="true" />)}
              {d && loai && (<>
                {cacNam.length > 1 && (
                  <div className={s.nam} role="group" aria-label={t('Năm', 'Year')}>
                    {[0, ...cacNam].map((y) => <button key={y} type="button" aria-pressed={namDung === y} onClick={() => { setNam(y); setN(30); }}>{y || t('Mọi năm', 'All years')}</button>)}
                  </div>
                )}
                {!hien.length && <div className={s.trong}>{t('Môn này chưa có đề loại này.', 'No papers of this type yet.')}</div>}
                {hien.some((x) => x.kind === 'FE') && (
                  <div className={s.haiLoi}>
                    <p data-viec="thi"><b><BtThi />{t('Thi', 'Exam')}</b>{t('Như thi thật: có đồng hồ, chỉ đề và ô A, B, C, D.', 'Like the real thing: timed, just the paper and A, B, C, D.')}</p>
                    <p data-viec="on"><b><BtOn />{t('Ôn cùng CuongMini', 'Study with CuongMini')}</b>{t('Tiếng Anh kèm tiếng Việt, hỏi AI, xem đáp án từng câu.', 'English with Vietnamese, ask AI, see each answer.')}</p>
                  </div>
                )}
                {theoKy(hien.slice(0, n)).map(([ky, ds]) => { const mua = muaCua(ky); return (
                  <section key={ky || 'khac'} className={s.nhomKy} data-mua={mua} aria-label={ky ? tenKy(ky, L) : t('Đề khác', 'Other papers')}>
                    <header>{mua && <span><BtMua mua={mua} co={20} /></span>}<b>{ky || t('Đề khác', 'Other papers')}</b>{mua && <em>{tenKy(ky, L)}</em>}<small>{t(`${hien.filter((x) => (x.ky ?? '') === ky).length} đề`, dem(hien.filter((x) => (x.ky ?? '') === ky).length, 'paper'))}</small></header>
                    {ds.map((x) => <HangDe key={`${x.nguon}${x.id}`} x={x} L={L} moi={!!x.ky && x.ky === kyMoi && !x.my} mo={(cach) => setMoDe({ x, cach })} />)}
                  </section>); })}
                {hien.length > n && <div style={{ display: 'flex', justifyContent: 'center', marginTop: 20 }}><button type="button" className={g.phu} onClick={() => setN(n + 40)}>{t(`Xem thêm ${hien.length - n} đề`, `Show ${hien.length - n} more`)}</button></div>}
              </>)}
              {d && the === 'chuong' && (
                !ov ? <div className={s.khung} aria-hidden="true" /> : !chuongThat.length ? <div className={s.trong}>{ov.nganHang.sauKhuTrung ? t('Câu của môn này chưa được xếp theo chương. Bạn vẫn tạo được đề trộn ở ô Tạo đề mới.', 'Questions for this course are not sorted by chapter yet. You can still create a mixed paper.') : t('Môn này chưa có câu trắc nghiệm dạng chữ để chia theo chương.', 'This course has no text questions to sort by chapter yet.')}</div> : (() => {
                  const coThat = ov.nganHang.nguonPhanBo === 'DE_THAT'; const so = (x: (typeof nhom)[number]) => (coThat ? x.deThat : x.nganHang);
                  const ds = [...nhom].sort((a, b) => Number(a.nhom === 'khac') - Number(b.nhom === 'khac') || so(b) - so(a)); const max = Math.max(...ds.filter((x) => x.nhom !== 'khac').map(so), 1);
                  return (<>
                    <p className={g.mo} style={{ marginBottom: 14 }}>
                      {coThat ? t(`Số câu mỗi chương trong đề thật, tổng ${ov.nganHang.deThat} câu. `, `Questions per chapter in real papers, ${ov.nganHang.deThat} in total. `) : t('Số câu mỗi chương trong ngân hàng. ', 'Questions per chapter in the bank. ')}
                      {t('Tích chương muốn luyện, đề sẽ chỉ lấy câu ở đó.', 'Tick the chapters to practise; the paper will only use those.')}
                    </p>
                    {ds.map((x) => {
                      const bat = chuong.has(x.nhom); const clo = x.chuong != null ? ov.cloTheoChuong[String(x.chuong)] : undefined;
                      return (
                        <button key={x.nhom} type="button" className={s.ch} role="checkbox" aria-checked={bat} onClick={() => { setChuong((c) => { const y = new Set(c); if (y.has(x.nhom)) y.delete(x.nhom); else y.add(x.nhom); return y; }); }}>
                          <span className={s.o} data-bat={bat} aria-hidden="true">{bat && <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M4 13l5 5L20 6" /></svg>}</span>
                          <span>{tenChuong(x.ten, L)}{clo?.length ? <span className={s.clo}> {clo.join(', ')}</span> : null}</span>
                          <i aria-hidden="true"><u style={{ width: `${Math.min(100, (so(x) / max) * 100)}%` }} /></i><em>{so(x)}</em>
                        </button>
                      );
                    })}
                  </>);
                })()
              )}
              {d && the === 'tu' && <TuCuaMon ma={d.mon.ma} L={L} />}
              {d && the === 'tien-bo' && <TienBo L={L} hist={hist} cloTen={ov?.cloTen ?? {}} dangNhap={dangNhap} ma={ma} luyen={(k) => void taoDe({ nhom: [k], soCau: 10, cach: 'cuongmini' })} dangTao={dangTao} coNhom={new Set(nhom.map((x) => x.nhom))} />}
            </div>
          </section>

          <aside ref={lapRef} className={s.lap} aria-label={t('Tạo đề mới', 'Create a paper')}>
            <h2>{t('Tạo đề mới', 'Create a paper')}</h2>
            {khongTron ? (
              <p role="note">{chuong.size ? t('Các chương đã chọn chưa đủ câu. Chọn thêm chương nhé.', 'Not enough questions in the chapters you picked. Add another chapter.') : t('Môn này chưa có câu trắc nghiệm dạng chữ để trộn đề. Mở một đề có sẵn ở danh sách bên cạnh.', 'This course has no text questions to mix yet. Open one of the papers in the list.')}</p>
            ) : (<>
              <div><h3 id="cach-lam">{t('Cách làm', 'Mode')}</h3>
                <div className={s.cds} role="group" aria-labelledby="cach-lam">
                  {([['thi', t('Thi như thật', 'Real exam'), t('Có đồng hồ, chỉ đề và ô A, B, C, D', 'Timed, just the paper and A, B, C, D')], ['cuongmini', t('Ôn cùng CuongMini', 'Study with CuongMini'), t('Anh kèm Việt, hỏi AI, xem đáp án từng câu', 'English with Vietnamese, ask AI, see each answer')]] as Array<[Cach, string, string]>).map(([k, a, b]) => (
                    <button key={k} type="button" aria-pressed={cach === k} onClick={() => setCach(k)} style={{ padding: '11px 14px' }} data-viec={k === 'thi' ? 'thi' : 'on'}><b>{k === 'thi' ? <BtThi /> : <BtOn />}{a}</b><span>{b}</span></button>
                  ))}
                </div>
              </div>
              <div><h3 id="so-cau">{t('Số câu', 'Questions')}</h3><div className={s.sl} role="group" aria-labelledby="so-cau">{cacSo.map((x) => <button key={x} type="button" aria-pressed={soCau === x} onClick={() => { setSoCau(x); setPhut(null); }}>{x}</button>)}</div></div>
              <div><h3>{t('Lấy câu từ', 'Questions from')}</h3><p>{chuong.size ? nhom.filter((x) => chuong.has(x.nhom)).map((x) => tenChuong(x.ten, L)).join('. ') : t('Mọi chương, chia đúng tỉ lệ đề thật', 'Every chapter, in the same proportions as real papers')}</p>
                {chuong.size > 0 && <button type="button" className={g.gach} onClick={() => setChuong(new Set())}>{t('Bỏ chọn chương', 'Clear chapters')}</button>}
              </div>
              <details className={s.tuy}>
                <summary>{t('Tuỳ chỉnh thêm', 'More options')}</summary>
                <div>
                  <label>{t('Số câu (5 tới 100)', 'Questions (5 to 100)')}<input type="number" inputMode="numeric" min={5} max={100} value={soCau || ''} onChange={(e) => { setSoCau(Math.min(100, Number(e.target.value) || 0)); setPhut(null); }} onBlur={() => setSoCau((x) => Math.max(5, x))} /></label>
                  {cach === 'thi' && <label>{t('Thời gian, phút', 'Time, minutes')}<input type="number" inputMode="numeric" min={5} max={180} value={phutThat} onChange={(e) => setPhut(Math.max(1, Math.min(180, Number(e.target.value) || 5)))} /></label>}
                  <label>{t('Nguồn câu', 'Question source')}
                    <select value={nguon} onChange={(e) => setNguon(e.target.value as 'mix')}>
                      <option value="mix">{t('Đề thật và quiz trong bài', 'Real papers and lesson quizzes')}</option><option value="real">{t(`Chỉ đề thật (${ov?.nganHang.deThat ?? 0})`, `Real papers only (${ov?.nganHang.deThat ?? 0})`)}</option><option value="quiz">{t(`Chỉ quiz trong bài (${ov?.nganHang.quiz ?? 0})`, `Lesson quizzes only (${ov?.nganHang.quiz ?? 0})`)}</option>
                    </select>
                  </label>
                </div>
              </details>
              <button type="button" className={`${cach === 'thi' ? g.thi : g.on} ${s.to}`} disabled={!ov || dangTao} onClick={() => void taoDe()}>{cach === 'thi' ? <BtThi /> : <BtOn />}{nutChinh}</button>
            </>)}
          </aside>
        </div>
      </div>
      {ov && !khongTron && the !== 'tu' && <div className={s.duoi}><button type="button" className={`${cach === 'thi' ? g.thi : g.on} ${s.to}`} disabled={dangTao} onClick={() => void taoDe()}>{cach === 'thi' ? <BtThi /> : <BtOn />}{nutChinh}</button></div>}
      {moDe && mon && (
        <Hop nhan={ten(moDe.x.nhan, L)} dong={() => setMoDe(null)} nhanDong={t('Đóng', 'Close')}>
          <div><h2>{[ten(moDe.x.nhan, L), moDe.x.ky].filter(Boolean).join(', ')}</h2><p className={g.mo}>{phuDe(moDe.x, L)}</p></div>
          <ChonCach de={moDe.x} dau={moDe.cach} ma={mon.ma} L={L} nutPhu={moDe.x.nguon === 'EXAM' ? <Link className={g.phu} href={`/exam/${moDe.x.id}`}>{t('Xem trang đề', 'Paper details')}</Link> : <button type="button" className={g.phu} onClick={() => setMoDe(null)}>{t('Để sau', 'Not now')}</button>} />
        </Hop>
      )}
      {datNgay && mon && toi && <HopNgayThi L={L} ma={mon.ma} mon={[mon]} dangCo={toi.ngayThi} dong={() => setDatNgay(false)} xong={(x) => { setToi({ ...toi, ngayThi: x }); setDatNgay(false); }} />}
    </div>
  );
}

/** "Chapter 4 — Bootstrap & React-Bootstrap" ⇒ "Bootstrap & React-Bootstrap". */
export const tenChuong = (x: string, L: L) => ten(x, L).replace(/^\s*(?:⭐\s*)?(?:chapter|chương|section|mục|part|phần)\s+\S+\s*[—–:-]\s*/i, '').replace(/^⭐\s*/, '');

function phuDe(x: DeCuaMon, L: L): string {
  const t = chu(L);
  return [
    x.soCau ? (x.dang === 'ANH' ? t(`${x.soCau} ảnh trang đề`, dem(x.soCau, 'page image')) : t(`${x.soCau} câu`, dem(x.soCau, 'question'))) : '',
    t(`${x.phut} phút`, `${x.phut} min`), x.coGiven ? t('có file Given', 'Given files') : '', x.nguon === 'CODELAB' || !x.that ? t('đề tự soạn', 'practice paper') : '',
  ].filter(Boolean).join(', ');
}

/** Gộp các đề liền nhau cùng học kỳ thành một nhóm, giữ nguyên thứ tự máy chủ trả. */
function theoKy(ds: DeCuaMon[]): Array<[string, DeCuaMon[]]> {
  const m = new Map<string, DeCuaMon[]>();
  for (const x of ds) { const k = x.ky ?? ''; const co = m.get(k); if (co) co.push(x); else m.set(k, [x]); }
  return [...m];
}

function HangDe({ x, L, moi, mo }: { x: DeCuaMon; L: L; moi: boolean; mo: (cach?: CachDe) => void }) {
  const t = chu(L);
  const dang = x.kind === 'PE'
    ? (x.peZip ? (x.coMayCham ? t('Nộp .zip, có máy chấm', '.zip, auto-graded') : t('Nộp file .zip', 'Hand in a .zip')) : x.peType === 'SPEAK' ? t('Thu âm trả lời', 'Record answers') : t('Viết bài, AI chấm', 'Written, AI marked'))
    : x.coDapAn === 'KHONG' ? t('Chưa đủ đáp án', 'Not enough answers yet') : x.thamKhao ? t('Ảnh gốc, đáp án tham khảo', 'Page images, reference answers') : x.dang === 'ANH' ? t('Chỉ có ảnh gốc', 'Page images only') : x.dang === 'CHU_ANH' ? t('Chữ và ảnh gốc', 'Text and images') : t('Bản chữ', 'Text');
  const my = x.my; const doDang = my?.dangDo; const tenDay = `${ten(x.nhan, L)} ${x.ky ?? ''}`.trim();
  return (
    <div className={s.de}>
      <span className={s.bt} title={TEN_LOAI[x.loai][L === 'vi' ? 0 : 1]}><BtLoai loai={x.loai} co={18} /></span>
      <div className={s.tenDe}><h3>{ten(x.nhan, L)}{moi && <mark>{t('Mới', 'New')}</mark>}</h3><p>{phuDe(x, L)}<span>{dang}</span></p></div>
      {doDang && x.kind === 'FE' ? <span className={s.dm} title={t('Đang làm dở', 'In progress')}><Vong phan={doDang.soCau ? doDang.daLam / doDang.soCau : 0} kieu="do" co={42}><small>{doDang.daLam}/{doDang.soCau}</small></Vong></span>
        : my?.diem != null ? <Link className={s.dm} href={`/exam/attempt/${my.luot}`} title={t('Xem lại lần gần nhất', 'Review your last attempt')} aria-label={t(`Điểm ${diem1(my.diem, L)} trên ${my.thang}, xem lại`, `Score ${diem1(my.diem, L)} out of ${my.thang}, review`)}><Vong phan={my.thang ? my.diem / my.thang : 0} kieu={my.dat === false ? 'chua' : 'dat'} co={42}>{diem1(my.diem, L)}</Vong></Link>
          : <span className={s.dm} />}
      {x.kind === 'PE' ? <div className={s.nuts2}>{doDang ? <Link className={`${g.thi} ${s.nutDe}`} href={doDang.duong}><BtThi />{t('Làm tiếp', 'Resume')}</Link>
        : <button type="button" className={`${g.thi} ${s.nutDe}`} data-nhe onClick={() => mo()} aria-label={`${t('Làm đề', 'Open')}: ${tenDay}`}><BtThi />{t('Làm đề', 'Open')}</button>}</div> : (
        <div className={s.nuts2}>
          {doDang?.cheDo === 'thi' ? <Link className={`${g.thi} ${s.nutDe}`} href={doDang.duong} aria-label={`${t('Thi tiếp', 'Resume exam')}: ${tenDay}`}><BtThi />{t('Thi tiếp', 'Resume')}</Link>
            : x.coDapAn !== 'KHONG' && <button type="button" className={`${g.thi} ${s.nutDe}`} data-nhe onClick={() => mo('thi')} aria-label={`${t('Thi như thật', 'Real exam')}: ${tenDay}`}><BtThi />{my?.luot ? t('Thi lại', 'Retake') : t('Thi', 'Exam')}</button>}
          {doDang && doDang.cheDo !== 'thi' ? <Link className={`${g.on} ${s.nutDe}`} href={doDang.duong} aria-label={`${t('Ôn tiếp', 'Resume study')}: ${tenDay}`}><BtOn />{t('Ôn tiếp', 'Resume')}</Link>
            : doDang?.cheDo !== 'thi' && <button type="button" className={`${g.on} ${s.nutDe}`} data-nhe onClick={() => mo('cuongmini')} aria-label={`${t('Ôn cùng CuongMini', 'Study with CuongMini')}: ${tenDay}`}><BtOn />{t('Ôn', 'Study')}</button>}
        </div>)}
    </div>
  );
}
