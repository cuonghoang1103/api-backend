'use client';

/** Việc đang làm: lượt dở để làm tiếp, và ngày thi người học tự đặt cho từng môn (đếm ngược + chương chưa luyện). */
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { examMockApi } from '@/lib/api';
import { loiCua, phongThiApi, type LuotThi, type MonThi } from '@/lib/phongThi/api';
import { conNgay, ngayVn } from '@/lib/phongThi/ngayThi';
import { BiaMon, BtOn, BtThi } from './bia';
import { chu, dem, Hop, ten, type L } from './dungChung';
import g from './goc.module.css';
import s from './trangMonThi.module.css';

export type CuaToi = { diem: Record<string, number>; dangDo: LuotThi[]; soLuot: number; ngayThi: Record<string, { ngay: string; loai: 'FE' | 'PE' | 'PT' }> };

export default function SapThi({ L, toi, mon, dangNhap, doi }: { L: L; toi: CuaToi | null; mon: MonThi[]; dangNhap: boolean; doi: (n: CuaToi['ngayThi']) => void }) {
  const t = chu(L);
  const [dat, setDat] = useState<string | null>(null);
  const [nay, setNay] = useState<string | null>(null); // ngày hôm nay chỉ biết ở trình duyệt, tránh lệch với bản máy chủ vẽ
  useEffect(() => { setNay(ngayVn(new Date())); }, []);
  const sap = useMemo(() => (nay ? Object.entries(toi?.ngayThi ?? {}).map(([ma, v]) => ({ ma, ...v, con: conNgay(nay, v.ngay) })).filter((x) => x.con >= 0).sort((a, b) => a.con - b.con) : []), [toi, nay]);
  const dau = sap[0];
  const [chuong, setChuong] = useState<{ ma: string; da: number; tong: number } | null>(null);
  useEffect(() => {
    if (!dau) return;
    let song = true;
    Promise.all([examMockApi.overview(dau.ma), examMockApi.history(dau.ma)]).then(([o, h]) => {
      if (!song) return;
      const ds = o.data.data.nganHang.nhom.filter((n) => n.nhom !== 'khac');
      const da = new Set(h.data.data.theoChuong.map((c) => c.khoa));
      setChuong({ ma: dau.ma, da: ds.filter((n) => da.has(n.nhom)).length, tong: ds.length });
    }).catch(() => {});
    return () => { song = false; };
  }, [dau?.ma]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!dangNhap || !toi) return null;
  const mauMon = (ma: string) => mon.find((m) => m.ma === ma);
  const luot = toi.dangDo.slice(0, 2);
  if (!luot.length && !sap.length && !toi.soLuot) return null;
  return (
    <>
      <section className={s.lam} aria-label={t('Việc đang làm', 'What you are working on')}>
        {luot.map((l) => {
          const m = mauMon(l.ma); const conPhut = l.hetHan ? Math.max(0, Math.round((Date.parse(l.hetHan) - Date.now()) / 60_000)) : null;
          return (
            <div key={l.id}>
              <BiaMon m={m ?? { ma: l.ma, ten: l.tenMon, web: false, bia: null }} L={L} className={s.biaLam} />
              <div className={s.giua}>
                <p>{l.cheDo === 'thi' ? t('Đang làm dở', 'In progress') : l.cheDo === 'luyen' ? t('Đang luyện dở', 'Practice in progress') : t('Đang học cùng CuongMini', 'Studying with CuongMini')}</p>
                <b>{[m?.web ? ten(m.ten, L) : l.ma, ten(l.nhan, L).replace(/^./, (c) => c.toLowerCase()), l.ky].filter(Boolean).join(', ')}</b>
                {l.loai !== 'PE' && <p>{t(`Đã làm ${l.daLam} trên ${l.soCau} câu`, `${l.daLam} of ${dem(l.soCau, 'question')} done`)}{conPhut != null ? t(`, còn ${conPhut} phút`, `, ${conPhut} min left`) : ''}</p>}
                {l.loai !== 'PE' && l.soCau > 0 && <div className={s.vach}><i style={{ width: `${Math.min(100, (l.daLam / l.soCau) * 100)}%` }} /></div>}
                <div className={s.nutLam}><Link className={l.cheDo === 'thi' ? g.thi : g.on} href={`/exam/phong/${l.id}`}>{l.cheDo === 'thi' ? <BtThi /> : <BtOn />}{l.cheDo === 'thi' ? t('Làm tiếp', 'Resume') : t('Ôn tiếp', 'Resume')}</Link></div>
              </div>
            </div>
          );
        })}
        {dau && (
          <div>
            <div className={s.ngay}>{dau.con === 0 ? <strong style={{ fontSize: 20 }}>{t('Hôm nay', 'Today')}</strong> : <><strong>{dau.con}</strong>{t('ngày', dau.con === 1 ? 'day' : 'days')}</>}</div>
            <div className={s.giua}>
              <p>{t('Sắp thi', 'Coming up')}</p>
              <b>{mauMon(dau.ma)?.web ? ten(mauMon(dau.ma)!.ten, L) : dau.ma}, {dau.loai}</b>
              <p>{chuong?.ma === dau.ma && chuong.tong > 0 ? (chuong.da < chuong.tong ? t(`Mới luyện ${chuong.da} trên ${chuong.tong} chương`, `${chuong.da} of ${dem(chuong.tong, 'chapter')} practised`) : t('Đã luyện đủ các chương', 'All chapters practised')) : new Date(`${dau.ngay}T00:00:00`).toLocaleDateString(L === 'vi' ? 'vi-VN' : 'en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' })}</p>
            <div className={s.nutLam}>
              <Link className={g.on} data-nhe href={`/exam/${dau.ma}?the=chuong`}><BtOn />{t('Ôn', 'Revise')}</Link>
              <button type="button" className={g.lk} onClick={() => setDat(dau.ma)}>{t('Sửa', 'Edit')}</button>
            </div></div>
          </div>
        )}
        {!dau && (
          <div>
            <div className={s.ngay} aria-hidden="true"><strong>?</strong></div>
            <div className={s.giua}><p>{t('Sắp thi', 'Coming up')}</p><b>{t('Bạn thi môn nào, ngày nào?', 'Which exam is next, and when?')}</b><p>{t('Đặt ngày để trang đếm ngược và nhắc chương chưa luyện', 'Set a date for a countdown and chapters still to practise')}</p>
              <div className={s.nutLam}><button type="button" className={g.phu} onClick={() => setDat('')}>{t('Đặt ngày thi', 'Set exam date')}</button></div></div>
          </div>
        )}
      </section>
      {dat !== null && <HopNgayThi L={L} ma={dat} mon={mon} dangCo={toi.ngayThi} dong={() => setDat(null)} xong={(n) => { doi(n); setDat(null); }} />}
    </>
  );
}

export function HopNgayThi({ L, ma, mon, dangCo, dong, xong }: {
  L: L; ma: string; mon: Array<Pick<MonThi, 'ma' | 'ten'>>; dangCo: CuaToi['ngayThi']; dong: () => void; xong: (n: CuaToi['ngayThi']) => void;
}) {
  const t = chu(L);
  const [m, setM] = useState(ma); const [ngay, setNgay] = useState(dangCo[ma]?.ngay ?? ''); const [loai, setLoai] = useState<'FE' | 'PE' | 'PT'>(dangCo[ma]?.loai ?? 'FE');
  const [luu, setLuu] = useState(false);
  const hop = mon.find((x) => x.ma.toLowerCase() === m.trim().toLowerCase());
  const gui = async (bo: boolean) => {
    if (!hop) return;
    setLuu(true);
    try { const r = await phongThiApi.datNgayThi({ ma: hop.ma, ngay: bo ? null : ngay, loai }); toast.success(bo ? t('Đã bỏ ngày thi', 'Exam date removed') : t('Đã đặt ngày thi', 'Exam date saved')); xong(r.data.data); }
    catch (e) { setLuu(false); toast.error(loiCua(e, t('Chưa lưu được. Thử lại nhé.', 'Could not save. Please try again.'), L)); }
  };
  const o = { minHeight: 48, borderRadius: 11, border: 0, background: 'var(--m2)', padding: '0 14px', width: '100%', colorScheme: 'inherit' } as const;
  return (
    <Hop nhan={t('Ngày thi', 'Exam date')} dong={dong} nhanDong={t('Đóng', 'Close')}>
      <h2>{t('Ngày thi', 'Exam date')}</h2>
      {ma ? <p>{ma}, {ten(hop?.ten, L)}</p> : (
        <label><span className={g.mo}>{t('Môn', 'Course')}</span>
          <input data-dau style={o} value={m} onChange={(e) => setM(e.target.value)} list="pt-mon" placeholder="SWT301" autoCapitalize="characters" />
          <datalist id="pt-mon">{mon.map((x) => <option key={x.ma} value={x.ma}>{ten(x.ten, L)}</option>)}</datalist>
        </label>
      )}
      <label><span className={g.mo}>{t('Ngày', 'Date')}</span><input data-dau={ma ? true : undefined} style={o} type="date" value={ngay} onChange={(e) => setNgay(e.target.value)} /></label>
      <label><span className={g.mo}>{t('Loại', 'Type')}</span>
        <select style={o} value={loai} onChange={(e) => setLoai(e.target.value as 'FE' | 'PE' | 'PT')}>
          <option value="FE">{t('Cuối kỳ (FE)', 'Final exam (FE)')}</option><option value="PE">{t('Thực hành (PE)', 'Practical exam (PE)')}</option><option value="PT">{t('Kiểm tra (PT)', 'Progress test (PT)')}</option>
        </select>
      </label>
      <div className={g.nut}>
        {ma && dangCo[ma] ? <button type="button" className={g.phu} disabled={luu} onClick={() => void gui(true)}>{t('Bỏ ngày thi', 'Remove')}</button> : <button type="button" className={g.phu} onClick={dong}>{t('Để sau', 'Not now')}</button>}
        <button type="button" className={g.chinh} disabled={luu || !hop || !ngay} onClick={() => void gui(false)}>{luu ? t('Đang lưu', 'Saving') : t('Lưu', 'Save')}</button>
      </div>
    </Hop>
  );
}
