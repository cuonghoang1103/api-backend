'use client';

/**
 * Phòng thi › chọn môn (mẫu Mau-phong-thi/Main.dc.html). Ba phần: Môn thi, Lịch sử, Sổ tay.
 * Bộ lọc, chữ tìm và phần đang mở nằm trong địa chỉ, nên quay lại hoặc gửi liên kết đều ra đúng màn hình cũ (EX-05).
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import toast from 'react-hot-toast';
import { Files } from 'lucide-react';
import { useAcademyProfile } from '@/hooks/useAcademyProfile';
import { useNgonNguDe } from '@/app/exam/useNgonNguDe';
import { examMockApi } from '@/lib/api';
import { loiCua, phongThiApi, type LoaiDe, type MonThi, type NhomMon } from '@/lib/phongThi/api';
import { boDau, chuoiTim, goiYMa, khop, tachTu } from '@/lib/phongThi/timMon';
import { useAuthStore } from '@/store/authStore';
import { BiaMon, BtHoc, BtLoai, BtOn, BtThi, Vong } from './bia';
import { chu, dem, diem1, ghiDiaChi, Hop, MAU_NHOM, ten, TEN_LOAI, TEN_NHOM, useNhoCuon, type L } from './dungChung';
import LichSuThi from './LichSuThi';
import SoTayThi from './SoTayThi';
import DaHoiThi from './DaHoiThi';
import SapThi, { type CuaToi } from './SapThi';
import g from './goc.module.css';
import s from './trangMonThi.module.css';

type Muc = 'mon' | 'lich-su' | 'so-tay' | 'da-hoi';
type Ct = 'nganh' | 'fptu' | 'web';
type Co = '' | 'fe' | 'pe' | 'pt';
const NHOM = Object.keys(TEN_NHOM) as NhomMon[];
const BUOC = 24;

/** Danh sách môn giữ trong bộ nhớ trang: quay lại là vẽ được ngay, không chờ mạng. */
let nhoMon: MonThi[] | null = null;

export default function TrangMonThi() {
  const sp = useSearchParams();
  const router = useRouter();
  const [L] = useNgonNguDe();
  const t = chu(L);
  const dangNhap = useAuthStore((x) => x.isAuthenticated);

  const [muc, setMuc] = useState<Muc>(() => { const m = sp.get('muc'); return m === 'lich-su' || m === 'so-tay' || m === 'da-hoi' ? m : 'mon'; });
  const [q, setQ] = useState(sp.get('q') ?? '');
  const [ky, setKy] = useState(Number(sp.get('ky')) || 0);
  const [nhom, setNhom] = useState<NhomMon | ''>(() => (NHOM.includes(sp.get('nhom') as NhomMon) ? sp.get('nhom') as NhomMon : ''));
  const [co, setCo] = useState<Co>(() => (['fe', 'pe', 'pt'].includes(sp.get('co') ?? '') ? sp.get('co') as Co : ''));
  const [ctChon, setCt] = useState<Ct | null>(() => (['nganh', 'fptu', 'web'].includes(sp.get('ct') ?? '') ? sp.get('ct') as Ct : null));
  const [xep, setXep] = useState(sp.get('xep') ?? 'ky');
  const [bang, setBang] = useState(sp.get('kieu') === 'bang');
  const [soHien, setSoHien] = useState(() => Math.max(BUOC, Number(sp.get('xem')) || 0));
  const [mo, setMo] = useState<string | null>(null);
  const [moLoc, setMoLoc] = useState(false);

  const [ds, setDs] = useState<MonThi[] | null>(nhoMon);
  const [loi, setLoi] = useState(false);
  const [toi, setToi] = useState<CuaToi | null>(null);
  const [nganhMa, setNganhMa] = useState<Map<string, number> | null>(null);
  const [dangMo, setDangMo] = useState<'thi' | 'cuongmini' | null>(null);

  const nap = useCallback(() => {
    setLoi(false);
    phongThiApi.mon().then((r) => { nhoMon = r.data.data; setDs(r.data.data); }).catch(() => { if (!nhoMon) setLoi(true); });
  }, []);
  useEffect(() => { nap(); }, [nap]);
  useEffect(() => { if (dangNhap) phongThiApi.cuaToi().then((r) => setToi(r.data.data)).catch(() => {}); }, [dangNhap]);

  // Môn của ngành: cùng dữ liệu với Academy. Danh mục ngành nặng nên chỉ tải khi người học đã chọn ngành.
  const { profile } = useAcademyProfile();
  useEffect(() => {
    let song = true;
    if (profile.isStudent !== true || !profile.major) { setNganhMa(null); return () => { song = false; }; }
    void Promise.all([import('@/data/academyCatalog'), import('@/data/fptuCurriculum')]).then(([c, f]) => {
      if (!song) return;
      const m = new Map<string, number>();
      for (const { semester, codes } of c.leafSemesterPlan(profile.faculty, profile.major, profile.combo)) for (const x of codes) if (!f.isPlaceholderCode(x)) m.set(x.trim().toUpperCase(), semester);
      setNganhMa(m.size ? m : null);
    }).catch(() => {});
    return () => { song = false; };
  }, [profile]);

  const chuan = useMemo(() => {
    const kyNganh = new Map<string, number>(); // mã cũ cùng tên môn cũng tính là môn của ngành
    if (ds && nganhMa) {
      const tenEn = (m: MonThi) => m.ten.split('|||')[0].toLowerCase().replace(/[^a-z0-9]/g, '');
      const theoTen = new Map<string, number>();
      for (const m of ds) { const k = nganhMa.get(m.ma.toUpperCase()); if (k != null) { kyNganh.set(m.ma, k); theoTen.set(tenEn(m), k); } }
      for (const m of ds) if (!m.web && !kyNganh.has(m.ma) && theoTen.has(tenEn(m))) kyNganh.set(m.ma, theoTen.get(tenEn(m))!);
    }
    return (ds ?? []).map((m) => ({ ...m, kyNganh: kyNganh.get(m.ma) ?? null, tim: chuoiTim([m.ma, m.ten, m.tuKhoa, m.ky ? `ky${m.ky}` : '', m.kys.join(' '), m.web ? 'web' : 'fptu', ...TEN_NHOM[m.nhom]]) }));
  }, [ds, nganhMa]);

  const coNganh = !!nganhMa && chuan.some((m) => m.kyNganh != null);
  const ct: Ct = ctChon && (ctChon !== 'nganh' || coNganh) ? ctChon : coNganh ? 'nganh' : 'fptu';
  const tu = useMemo(() => tachTu(q), [q]);
  const kyCua = useCallback((m: (typeof chuan)[number]) => (ct === 'nganh' && !tu.length ? m.kyNganh ?? m.ky : m.ky), [ct, tu.length]);

  // Đang tìm thì tìm trên mọi môn, không bó trong ngành: gõ đúng mã mà không thấy là hỏng (EX-04).
  const qua = useCallback((m: (typeof chuan)[number], bo?: 'ky' | 'nhom' | 'co' | 'ct') =>
    (tu.length || bo === 'ct' || (ct === 'web' ? m.web : ct === 'nganh' ? m.kyNganh != null : !m.web))
    && (bo === 'ky' || !ky || kyCua(m) === ky) && (bo === 'nhom' || !nhom || m.nhom === nhom) && (bo === 'co' || !co || m[co] > 0) && khop(m.tim, tu),
  [tu, ct, ky, nhom, co, kyCua]);

  const kq = useMemo(() => {
    const soDe = (m: MonThi) => m.fe + m.pe + m.pt;
    // Đúng mã trước, rồi tên chứa nguyên cụm đã gõ ("lập trình c" ⇒ PRF192), rồi mới tới các môn chỉ khớp rời từng từ.
    const cum = boDau(q).trim().replace(/\s+/g, ' ');
    const trung = (m: MonThi) => (tu.some((x) => x.length > 2 && m.ma.toLowerCase().startsWith(x)) ? 4 : 0) + (cum && ` ${boDau(m.ten)} `.replace(/[|()]+/g, ' ').includes(`${cum} `) ? 2 : 0);
    return chuan.filter((m) => qua(m)).sort((a, b) => (tu.length ? trung(b) - trung(a) : 0)
      || (xep === 'ma' ? a.ma.localeCompare(b.ma) : xep === 'de' ? soDe(b) - soDe(a) : (kyCua(a) ?? 99) - (kyCua(b) ?? 99) || soDe(b) - soDe(a)) || a.ma.localeCompare(b.ma));
  }, [chuan, qua, xep, kyCua, tu, q]);
  const goiY = !kq.length && tu.length ? goiYMa(tu, chuan.map((m) => m.ma)) : null;
  const coLoc = !!(ky || nhom || co);

  // Đưa trạng thái vào địa chỉ.
  const lanDau = useRef(true);
  useEffect(() => {
    if (lanDau.current) { lanDau.current = false; try { sessionStorage.setItem('pt-ve', window.location.search); } catch { /* chế độ riêng tư */ } return; }
    const h = setTimeout(() => {
      ghiDiaChi({
        muc: muc === 'mon' ? null : muc, q: q.trim() || null, ky: ky ? String(ky) : null, nhom: nhom || null, co: co || null, ct: ctChon, xep: xep === 'ky' ? null : xep,
        kieu: bang ? 'bang' : null, xem: soHien > BUOC ? String(soHien) : null, course: null, kind: null,
      });
      try { sessionStorage.setItem('pt-ve', window.location.search); } catch { /* trang môn dùng để quay lại đúng bộ lọc */ }
    }, 150);
    return () => clearTimeout(h);
  }, [muc, q, ky, nhom, co, ctChon, xep, bang, soHien]);
  useNhoCuon('mon', !!ds && muc === 'mon');

  const dat = (f: () => void) => { f(); setSoHien(BUOC); };
  const x = mo ? chuan.find((m) => m.ma === mo) ?? null : null;
  const mauSo = (m: MonThi) => ([['fe', 'FE'], ['pe', 'PE'], ['pt', 'PT']] as const).filter(([k]) => m[k] > 0);
  const tieuDe = (() => {
    const n = t(`${kq.length} môn`, dem(kq.length, 'course'));
    if (tu.length) return t(`${kq.length} môn khớp`, `${dem(kq.length, 'course')} found`);
    return [n, ky ? t(`kỳ ${ky}`, `term ${ky}`) : '', nhom ? TEN_NHOM[nhom][L === 'vi' ? 0 : 1].toLowerCase() : ''].filter(Boolean).join(', ');
  })();

  const moNgay = async (m: MonThi, cheDo: 'thi' | 'cuongmini') => {
    if (!dangNhap) { router.push(`/login?callbackUrl=${encodeURIComponent(`/exam/${m.ma}`)}`); return; }
    if (!m.coTron) { router.push(`/exam/${m.ma}`); return; }
    setDangMo(cheDo);
    try { const r = await examMockApi.startFe(m.ma, { cheDo }); router.push(`/exam/phong/${r.data.data.attemptId}`); }
    catch (e) { setDangMo(null); toast.error(loiCua(e, t('Chưa mở được đề. Thử lại nhé.', 'Could not open a paper. Please try again.'), L)); }
  };

  const the = (m: (typeof chuan)[number]) => ({
    href: `/exam/${m.ma}`,
    onClick: (e: React.MouseEvent) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); setMo(m.ma); },
  });

  return (
    <div className={`${g.goc} ${g.nenSau}`} data-ml={L}>
      <div className={s.bao}>
        <header className={s.dau}>
          <h1>{t('Phòng thi', 'Exam Room')}</h1>
          <nav className={s.the} aria-label={t('Phần của phòng thi', 'Exam Room sections')}>
            {([['mon', t('Môn thi', 'Courses')], ['lich-su', t('Lịch sử', 'History')], ['so-tay', t('Sổ tay', 'Notebook')], ['da-hoi', t('Đã hỏi', 'Asked')]] as Array<[Muc, string]>).map(([k, n]) => (
              <button key={k} type="button" aria-current={muc === k ? 'page' : undefined} onClick={() => setMuc(k)}>{n}</button>
            ))}
          </nav>
        </header>

        {muc === 'lich-su' && <LichSuThi L={L} mon={chuan} />}
        {muc === 'so-tay' && <SoTayThi L={L} />}
        {muc === 'da-hoi' && <DaHoiThi L={L} />}
        {muc === 'mon' && (<>
          <div className={s.timk}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
            <input type="search" value={q} onChange={(e) => dat(() => setQ(e.target.value))} aria-label={t('Tìm môn hoặc đề', 'Search courses or papers')} autoComplete="off"
              placeholder={t('Tìm mã hoặc tên môn', 'Course code or name')} />
            {q && <button type="button" className={s.xoa} onClick={() => dat(() => setQ(''))}>{t('Xoá', 'Clear')}</button>}
          </div>

          {!tu.length && !coLoc && <SapThi L={L} toi={toi} mon={chuan} dangNhap={dangNhap} doi={(n) => setToi((x) => (x ? { ...x, ngayThi: n } : x))} />}

          <div className={s.than}>
            {moLoc && <button type="button" className={g.nenmo} tabIndex={-1} aria-label={t('Đóng bộ lọc', 'Close filters')} onClick={() => setMoLoc(false)} />}
            <aside className={s.loc} data-mo={moLoc} aria-label={t('Bộ lọc', 'Filters')} onKeyDown={(e) => { if (e.key === 'Escape') setMoLoc(false); }}>
              <div>
                <h2>{t('Chương trình', 'Programme')}</h2>
                {coNganh
                  ? <button type="button" className={s.dong} aria-pressed={ct === 'nganh'} onClick={() => dat(() => { setCt('nganh'); setKy(0); })}><span>{t('Môn của ngành tôi', 'My major')}</span><span>{ds ? chuan.filter((m) => m.kyNganh != null).length : ''}</span></button>
                  : ds && <a className={s.dong} href="/academy"><span>{t('Chọn ngành để lọc môn', 'Pick a major to filter')}</span><span aria-hidden="true">→</span></a>}
                <button type="button" className={s.dong} aria-pressed={ct === 'fptu'} onClick={() => dat(() => setCt('fptu'))}><span>{t('Tất cả môn FPTU', 'All FPTU courses')}</span><span>{ds ? chuan.filter((m) => !m.web).length : ''}</span></button>
                <button type="button" className={s.dong} aria-pressed={ct === 'web'} onClick={() => dat(() => { setCt('web'); setKy(0); })}><span>{t('Khoá web', 'Web courses')}</span><span>{ds ? chuan.filter((m) => m.web).length : ''}</span></button>
              </div>
              {ct !== 'web' && (
                <div>
                  <h2>{t('Kỳ học', 'Term')}</h2>
                  <div className={s.kys}>
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((k) => {
                      const n = chuan.filter((m) => kyCua(m) === k && qua(m, 'ky')).length;
                      return <button key={k} type="button" aria-pressed={ky === k} aria-label={ds ? t(`Kỳ ${k}, ${n} môn`, `Term ${k}, ${dem(n, 'course')}`) : t(`Kỳ ${k}`, `Term ${k}`)} onClick={() => dat(() => setKy(ky === k ? 0 : k))}>{k}<small>{ds ? t(`${n} môn`, `${n}`) : '\u00a0'}</small></button>;
                    })}
                  </div>
                </div>
              )}
              <div>
                <h2>{t('Có đề', 'Has papers')}</h2>
                <div className={s.o4}>
                  {([['fe', 'FE', t('Thi cuối kỳ, trắc nghiệm', 'Final exam, multiple choice')], ['pe', 'PE', t('Thi thực hành', 'Practical exam')], ['pt', 'PT', t('Kiểm tra tiến độ, quiz', 'Progress tests and quizzes')]] as Array<[Co, string, string]>).map(([k, n, y]) => (
                    <button key={k} type="button" aria-pressed={co === k} title={y} aria-label={`${n}: ${y}`} onClick={() => dat(() => setCo(co === k ? '' : k))}><BtLoai loai={n as LoaiDe} co={17} />{n}</button>
                  ))}
                </div>
              </div>
              <div>
                <h2>{t('Nhóm môn', 'Subject area')}</h2>
                {NHOM.map((k) => (
                  <button key={k} type="button" className={s.dong} aria-pressed={nhom === k} onClick={() => dat(() => setNhom(nhom === k ? '' : k))}>
                    <i style={{ background: MAU_NHOM[k] }} /><span>{TEN_NHOM[k][L === 'vi' ? 0 : 1]}</span><span>{ds ? chuan.filter((m) => m.nhom === k && qua(m, 'nhom')).length : ''}</span>
                  </button>
                ))}
              </div>
              <button type="button" className={`${g.chinh} ${s.dongloc}`} onClick={() => setMoLoc(false)}>{t(`Xem ${kq.length} môn`, `Show ${dem(kq.length, 'course')}`)}</button>
            </aside>

            <section aria-label={t('Danh sách môn', 'Course list')}>
              <div className={s.kqd}>
                <h2 aria-live="polite">{ds ? tieuDe : t('Đang tải môn thi', 'Loading courses')}</h2>
                <button type="button" className={`${g.phu} ${s.moloc}`} onClick={() => setMoLoc(true)}>{t('Bộ lọc', 'Filters')}</button>
                {coLoc && <button type="button" className={g.phu} onClick={() => dat(() => { setKy(0); setNhom(''); setCo(''); })}>{t('Bỏ lọc', 'Clear filters')}</button>}
                <select className={s.chon} aria-label={t('Sắp xếp', 'Sort by')} value={xep} onChange={(e) => dat(() => setXep(e.target.value))}>
                  <option value="ky">{t('Theo kỳ', 'By term')}</option><option value="de">{t('Nhiều đề nhất', 'Most papers')}</option><option value="ma">{t('Mã A đến Z', 'Code A to Z')}</option>
                </select>
                <div className={s.kieu} role="group" aria-label={t('Cách xem', 'View')}>
                  <button type="button" aria-pressed={!bang} onClick={() => setBang(false)}>{t('Lưới', 'Grid')}</button>
                  <button type="button" aria-pressed={bang} onClick={() => setBang(true)}>{t('Bảng', 'Table')}</button>
                </div>
              </div>

              {loi && <div className={s.trong} role="alert">{t('Chưa tải được danh sách môn. ', 'Could not load the courses. ')}<button type="button" className={g.gach} onClick={nap}>{t('Tải lại', 'Try again')}</button></div>}
              {!ds && !loi && <div className={s.luoi} aria-hidden="true">{Array.from({ length: 8 }, (_, i) => <div key={i} className={s.khung} />)}</div>}
              {ds && !kq.length && (
                <div className={s.trong}>
                  {q.trim() ? t(`Không có môn nào khớp "${q.trim()}". `, `No course matches "${q.trim()}". `) : t('Không có môn nào khớp bộ lọc này. ', 'No course matches these filters. ')}
                  {goiY && <button type="button" className={g.gach} onClick={() => dat(() => setQ(goiY))}>{t(`Tìm ${goiY}`, `Search ${goiY}`)}</button>}
                </div>
              )}
              {!bang ? (
                <div className={s.luoi}>
                  {kq.slice(0, soHien).map((m) => (
                    <a key={m.ma} className={s.mon} style={{ ['--nh' as string]: MAU_NHOM[m.nhom] }} {...the(m)}>
                      <BiaMon m={m} L={L} className={s.bia}>
                        {toi?.diem[m.ma] != null && <em title={t('Điểm cao nhất của bạn', 'Your best score')}><Vong co={44} phan={toi.diem[m.ma] / 10} kieu={toi.diem[m.ma] >= 5 ? 'dat' : 'chua'}><span className="sr-only">{t('Điểm cao nhất ', 'Best score ')}</span>{diem1(toi.diem[m.ma], L)}</Vong></em>}
                      </BiaMon>
                      <div className={s.thanMon}>
                        <b className={s.ma}>{m.web ? ten(m.ten, L) : m.ma}</b>
                        {!m.web && <h3>{ten(m.ten, L)}</h3>}
                        <div className={s.so}>{mauSo(m).map(([k, n]) => <span key={k} title={TEN_LOAI[n][L === 'vi' ? 0 : 1]}><BtLoai loai={n} co={16} /><b>{m[k]}</b> {n}</span>)}</div>
                      </div>
                    </a>
                  ))}
                </div>
              ) : (
                <div className={s.bang}>
                  {kq.slice(0, soHien).map((m) => (
                    <a key={m.ma} className={s.hang} {...the(m)}>
                      <BiaMon m={m} L={L} className={s.biaNho} />
                      <b className={s.an}>{m.web ? '' : m.ma}</b>
                      <span className={s.ten}>{ten(m.ten, L)}</span>
                      <span className={s.hep}>{kyCua(m) ? t(`Kỳ ${kyCua(m)}`, `Term ${kyCua(m)}`) : ''}</span>
                      <span className={s.an}>{m.fe ? `${m.fe} FE` : ''}</span><span className={s.an}>{m.pe ? `${m.pe} PE` : ''}</span><span className={s.hep}>{m.pt ? `${m.pt} PT` : ''}</span>
                      <span>{toi?.diem[m.ma] != null ? diem1(toi.diem[m.ma], L) : ''}</span>
                    </a>
                  ))}
                </div>
              )}
              {kq.length > soHien && <div className={s.them}><button type="button" className={g.phu} onClick={() => setSoHien(soHien + 48)}>{t(`Xem thêm ${kq.length - soHien} môn`, `Show ${kq.length - soHien} more`)}</button></div>}
            </section>
          </div>
        </>)}
        {x && (
          <Hop nhan={t(`Xem nhanh ${x.ma}`, `Quick view of ${x.ma}`)} dong={() => setMo(null)} lop={s.ngan} nhanDong={t('Đóng', 'Close')}>
            <button type="button" className={s.dongn} onClick={() => setMo(null)}>{t('Đóng', 'Close')}</button>
            <BiaMon m={x} L={L} className={s.biaTo} />
            <div className={s.trongn}>
              <div>
                <b className={s.ma} style={x.web ? { fontSize: 30 } : undefined}>{x.web ? ten(x.ten, L) : x.ma}</b>
                {!x.web && <h2>{ten(x.ten, L)}</h2>}
                <p className={g.mo}>{[L === 'vi' && !x.web && x.ten.split('|||')[0] !== x.ten.split('|||')[1] ? x.ten.split('|||')[0] : '', x.web ? t('Khoá web', 'Web course') : kyCua(x) ? t(`kỳ ${kyCua(x)}`, `term ${kyCua(x)}`) : ''].filter(Boolean).join(', ')}</p>
              </div>
              <div className={s.viec}>
                {x.coTron && <button type="button" className={g.thi} data-dau disabled={!!dangMo} onClick={() => void moNgay(x, 'thi')}><BtThi />{dangMo === 'thi' ? t('Đang mở đề', 'Opening') : t('Thi thử ngay', 'Start a mock exam')}</button>}
                {x.coTron && <button type="button" className={g.on} disabled={!!dangMo} onClick={() => void moNgay(x, 'cuongmini')}><BtOn />{dangMo === 'cuongmini' ? t('Đang mở đề', 'Opening') : t('Ôn cùng CuongMini', 'Study with CuongMini')}</button>}
                <a className={g.phu} href={`/exam/${x.ma}`} onClick={(e) => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); router.push(`/exam/${x.ma}`); }}><Files size={18} strokeWidth={2.1} aria-hidden="true" />{t('Xem tất cả đề', 'See all papers')}</a>
                {x.hoc && <Link className={g.hoc} href={x.hoc}><BtHoc />{t('Học môn này', 'Take this course')}</Link>}
              </div>
              <ul className={s.loai}>
                {([['FE', x.fe, t('Đề cuối kỳ (FE)', 'Final exams (FE)'), t('Trắc nghiệm, chấm ngay', 'Multiple choice, marked at once')], ['PE', x.pe, t('Đề thực hành (PE)', 'Practical exams (PE)'), t('Làm trên máy hoặc viết, có tiêu chí chấm', 'On your machine or in writing, with a rubric')], ['PT', x.pt, t('Kiểm tra tiến độ (PT)', 'Progress tests (PT)'), t('Đề ngắn theo chương', 'Short papers by chapter')]] as Array<[LoaiDe, number, string, string]>)
                  .filter(([, n]) => n > 0).map(([k, n, a, b]) => <li key={a}><i><BtLoai loai={k} co={20} /></i><b>{n}</b><div>{a}<br /><span>{b}</span></div></li>)}
              </ul>
            </div>
          </Hop>
        )}
      </div>
    </div>
  );
}
export type { L };
