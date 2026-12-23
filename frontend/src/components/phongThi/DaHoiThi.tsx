'use client';

/** Thẻ "Đã hỏi" của phòng thi: mọi câu từng hỏi CuongMini, lọc theo môn, mở ra đọc lại hoặc ôn lại đúng các câu đó. */
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { examMockApi } from '@/lib/api';
import { loiCua, phongThiApi, type CauDaHoi } from '@/lib/phongThi/api';
import { useAuthStore } from '@/store/authStore';
import AnhDePhongTo from '@/components/exam/AnhDePhongTo';
import DaHoiCau from './DaHoiCau';
import HaiNgu, { ThanhNgu, useHaiNgu } from './HaiNgu';
import { chu, dem, ten, type L } from './dungChung';
import g from './goc.module.css';
import s from './danhSach.module.css';

export default function DaHoiThi({ L }: { L: L }) {
  const t = chu(L); const router = useRouter();
  const dangNhap = useAuthStore((x) => x.isAuthenticated);
  const [ma, setMa] = useState(''); const [mon, setMon] = useState<{ ma: string; ten: string; soCau: number }[]>([]);
  const [cau, setCau] = useState<CauDaHoi[] | null>(null); const [moc, setMoc] = useState<number | null>(null); const [loi, setLoi] = useState(false); const [dangOn, setDangOn] = useState(false);
  const [ngu, datNgu] = useHaiNgu();
  const nap = useCallback((m: string, truoc?: number | null) => {
    setLoi(false);
    phongThiApi.daHoi(m || undefined, truoc).then((r) => { const d = r.data.data; setMon(d.mon); setMoc(d.conNua ? d.moc : null); setCau((x) => (truoc ? [...(x ?? []), ...d.cau] : d.cau)); }).catch(() => setLoi(true));
  }, []);
  useEffect(() => { if (dangNhap) { setCau(null); nap(ma); } }, [dangNhap, ma, nap]);
  const on = async () => {
    setDangOn(true);
    try { router.push(`/exam/phong/${(await examMockApi.startFe(ma, { cheDo: 'cuongmini', cauIds: (cau ?? []).map((c) => c.cauId) })).data.data.attemptId}`); }
    catch (e) { setDangOn(false); toast.error(loiCua(e, t('Chưa mở được phòng ôn. Thử lại nhé.', 'Could not open the study room. Please try again.'), L)); }
  };
  if (!dangNhap) return <div className={s.trong}>{t('Đăng nhập để xem các câu bạn đã hỏi. ', 'Log in to see what you asked. ')}<Link className={g.gach} href="/login?callbackUrl=%2Fexam%3Fmuc%3Dda-hoi">{t('Đăng nhập', 'Log in')}</Link></div>;
  if (loi) return <div className={s.trong} role="alert">{t('Chưa tải được. ', 'Could not load this. ')}<button type="button" className={g.gach} onClick={() => nap(ma)}>{t('Thử lại', 'Try again')}</button></div>;
  if (!cau) return <div className={s.trong}>{t('Đang mở', 'Opening')}</div>;
  if (!cau.length && !ma) return <div className={s.trong}>{t('Bạn chưa hỏi CuongMini câu nào. Mở một đề, chọn Ôn cùng CuongMini rồi hỏi ngay ở cột bên phải.', 'You have not asked CuongMini anything yet. Open a paper, choose Study with CuongMini and ask in the right-hand column.')}</div>;
  return (
    <section aria-label={t('Đã hỏi CuongMini', 'Asked CuongMini')}>
      <div className={s.dau}><h2>{t('Đã hỏi CuongMini', 'Asked CuongMini')}</h2>
        <select value={ma} onChange={(e) => setMa(e.target.value)} aria-label={t('Lọc theo môn', 'Filter by course')}><option value="">{t('Mọi môn', 'All courses')}</option>{mon.map((x) => <option key={x.ma} value={x.ma}>{x.ma === x.ma.toLowerCase() ? ten(x.ten, L) : x.ma} ({x.soCau})</option>)}</select>
        {ma && cau.length > 0 && <button type="button" className={g.phu} disabled={dangOn} onClick={() => void on()}>{t(`Ôn lại ${cau.length} câu này`, `Study ${dem(cau.length, 'question')} again`)}</button>}
      </div>
      <p className={g.mo} style={{ marginBottom: 14 }}>{t('Chỉ bạn thấy phần này.', 'Only you can see this.')}</p>
      <ThanhNgu L={L} v={ngu} dat={datNgu} coVi={false} />
      {cau.map((c) => (
        <article key={c.khoa} className={s.cau}>
          <div className={s.hang}><span>{c.ma ?? ''}</span><button type="button" className={g.phu} onClick={async () => { if (!window.confirm(t('Xoá mọi lượt hỏi về câu này?', 'Delete everything you asked about this question?'))) return; try { await phongThiApi.xoaHoiCau(c.khoa); setCau((x) => (x ?? []).filter((y) => y.khoa !== c.khoa)); } catch { toast.error(t('Chưa xoá được', 'Could not delete it')); } }}>{t('Xoá câu này', 'Delete')}</button></div>
          {c.prompt ? <HaiNgu html={c.prompt} muc={ngu.muc} /> : c.imageUrl && <AnhDePhongTo url={c.imageUrl} isVi={L === 'vi'} />}
          {c.dangThi ? <p className={g.mo}>{t('Bạn đang thi đề có câu này. Phần đã hỏi hiện lại sau khi nộp bài.', 'You are taking a paper with this question. It comes back after you submit.')}</p>
            : <DaHoiCau L={L} ds={c.luot} doi={(ds) => setCau((x) => (x ?? []).flatMap((y) => (y.khoa !== c.khoa ? [y] : ds.length ? [{ ...y, luot: ds }] : [])))} />}
        </article>
      ))}
      {moc && <div style={{ display: 'flex', justifyContent: 'center', marginTop: 20 }}><button type="button" className={g.phu} onClick={() => nap(ma, moc)}>{t('Xem thêm', 'Show more')}</button></div>}
    </section>
  );
}
