'use client';

/** Một lịch sử cho mọi lượt, mới nhất trước, lọc theo môn; lượt không có điểm luôn nói lý do (EX-11). */
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { examApi } from '@/lib/api';
import { loiCua, phongThiApi, type LuotThi, type MonThi } from '@/lib/phongThi/api';
import { useAuthStore } from '@/store/authStore';
import { chu, dem, diem1, Hop, ngayGio, ten, tenCheDo, tenLyDo, thoiLuong, useNhoCuon, type L } from './dungChung';
import g from './goc.module.css';
import s from './danhSach.module.css';

export default function LichSuThi({ L, mon }: { L: L; mon: MonThi[] }) {
  const t = chu(L);
  const dangNhap = useAuthStore((x) => x.isAuthenticated);
  const [ds, setDs] = useState<LuotThi[] | null>(null);
  const [loi, setLoi] = useState(false);
  const [ma, setMa] = useState(''); const [cd, setCd] = useState('');
  const [xoa, setXoa] = useState<LuotThi | null>(null);
  const [n, setN] = useState(40);
  useEffect(() => { if (dangNhap) phongThiApi.lichSu().then((r) => setDs(r.data.data)).catch(() => setLoi(true)); }, [dangNhap]);
  useNhoCuon('lich-su', !!ds);
  const monCo = useMemo(() => [...new Set((ds ?? []).map((l) => l.ma))].sort(), [ds]);
  const loc = (ds ?? []).filter((l) => (!ma || l.ma === ma) && (!cd || (cd === 'do' ? l.lyDo === 'DANG_LAM' : l.cheDo === cd)));
  const tenMa = (x: string) => { const m = mon.find((y) => y.ma === x); return m?.web ? ten(m.ten, L) : x; };

  if (!dangNhap) return <div className={s.trong}>{t('Đăng nhập để xem các lần thi của bạn. ', 'Log in to see your attempts. ')}<Link className={g.gach} href="/login?callbackUrl=%2Fexam%3Fmuc%3Dlich-su">{t('Đăng nhập', 'Log in')}</Link></div>;
  if (loi) return <div className={s.trong} role="alert">{t('Chưa tải được lịch sử thi. Tải lại trang để thử lần nữa.', 'Could not load your history. Reload the page to try again.')}</div>;
  if (!ds) return <div className={s.trong}>{t('Đang tải lịch sử thi', 'Loading your history')}</div>;
  if (!ds.length) return <div className={s.trong}>{t('Bạn chưa thi đề nào. Chọn một môn ở phần Môn thi để bắt đầu.', 'No attempts yet. Pick a course to start.')}</div>;
  return (
    <section aria-label={t('Lịch sử thi', 'Exam history')}>
      <div className={s.dau}>
        <h2 aria-live="polite">{t(`${loc.length} lượt`, dem(loc.length, 'attempt'))}</h2>
        <select value={ma} onChange={(e) => { setMa(e.target.value); setN(40); }} aria-label={t('Lọc theo môn', 'Filter by course')}><option value="">{t('Mọi môn', 'All courses')}</option>{monCo.map((m) => <option key={m} value={m}>{tenMa(m)}</option>)}</select>
        <select value={cd} onChange={(e) => { setCd(e.target.value); setN(40); }} aria-label={t('Lọc theo cách làm', 'Filter by mode')}>
          <option value="">{t('Mọi cách làm', 'All modes')}</option><option value="thi">{t('Thi', 'Exam')}</option><option value="luyen">{t('Luyện', 'Practice')}</option><option value="cuongmini">{t('Cùng CuongMini', 'With CuongMini')}</option><option value="do">{t('Đang làm dở', 'In progress')}</option>
        </select>
      </div>
      {!loc.length && <div className={s.trong}>{t('Không có lượt nào khớp bộ lọc.', 'No attempt matches these filters.')}</div>}
      {loc.slice(0, n).map((l) => (
        <div key={l.id} className={s.luot}>
          <b>{tenMa(l.ma)}</b>
          <div>
            <h3>{[ten(l.nhan, L), l.ky].filter(Boolean).join(', ')}</h3>
            <p>{[tenCheDo(l.cheDo, L), l.lyDo === 'DANG_LAM' && l.loai !== 'PE' ? t(`đã làm ${l.daLam} trên ${l.soCau} câu`, `${l.daLam} of ${l.soCau} done`) : l.loai !== 'PE' ? t(`${l.soCau} câu`, dem(l.soCau, 'question')) : '', l.giay ? thoiLuong(l.giay, L) : ''].filter(Boolean).join(', ')}</p>
          </div>
          <span>{ngayGio(l.luc, L)}</span>
          <span className={s.diem} data-dat={l.diem == null ? undefined : l.dat === true}>{l.diem != null ? <>{diem1(l.diem, L)}<small>/{l.thang}</small></> : <small>{tenLyDo(l, L)}</small>}</span>
          <div className={s.nuts}>
            <Link className={g.phu} href={l.lyDo === 'DANG_LAM' ? `/exam/phong/${l.id}` : l.duong}>{l.lyDo === 'DANG_LAM' ? t('Làm tiếp', 'Resume') : t('Xem lại', 'Review')}</Link>
            <button type="button" className={g.phu} onClick={() => setXoa(l)} aria-label={t(`Xoá lượt ${ten(l.nhan, L)} của ${tenMa(l.ma)}`, `Delete ${tenMa(l.ma)} ${ten(l.nhan, L)}`)}>{t('Xoá', 'Delete')}</button>
          </div>
        </div>
      ))}
      {loc.length > n && <div style={{ display: 'flex', justifyContent: 'center', marginTop: 24 }}><button type="button" className={g.phu} onClick={() => setN(n + 60)}>{t(`Xem thêm ${loc.length - n} lượt`, `Show ${loc.length - n} more`)}</button></div>}
      {xoa && (
        <Hop nhan={t('Xoá lượt thi', 'Delete attempt')} dong={() => setXoa(null)} nhanDong={t('Đóng', 'Close')}>
          <h2>{t('Xoá lượt này?', 'Delete this attempt?')}</h2>
          <p>{t('Điểm và bài làm của lượt này sẽ mất hẳn, không lấy lại được.', 'Its score and answers will be gone for good.')}</p>
          <div className={g.nut}>
            <button type="button" className={g.phu} data-dau onClick={() => setXoa(null)}>{t('Giữ lại', 'Keep it')}</button>
            <button type="button" className={g.chinh} onClick={async () => {
              const id = xoa.id; setXoa(null);
              try { await examApi.deleteAttempt(id); setDs((x) => (x ?? []).filter((l) => l.id !== id)); toast.success(t('Đã xoá lượt thi', 'Attempt deleted')); }
              catch (e) { toast.error(loiCua(e, t('Chưa xoá được', 'Could not delete it'), L)); }
            }}>{t('Xoá lượt này', 'Delete attempt')}</button>
          </div>
        </Hop>
      )}
    </section>
  );
}
