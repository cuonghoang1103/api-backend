'use client';

/** Tiến bộ của một môn: điểm các lần thi, chương và chuẩn đầu ra hay sai, nút luyện 10 câu đúng chương đó. */
import Link from 'next/link';
import type { MockHistory } from '@/lib/api';
import { chu, dem, diem1, ngayNgan, ten, type L } from './dungChung';
import { tenChuong } from './TrangMotMon';
import g from './goc.module.css';
import s from './trangMotMon.module.css';

export default function TienBo({ L, hist, cloTen, dangNhap, ma, luyen, dangTao, coNhom }: {
  L: L; hist: MockHistory | null; cloTen: Record<string, string>; dangNhap: boolean; ma: string; luyen: (nhom: string) => void; dangTao: boolean; coNhom: Set<string>;
}) {
  const t = chu(L);
  if (!dangNhap) return <div className={s.trong}>{t('Đăng nhập để xem tiến bộ của bạn ở môn này. ', 'Log in to see your progress in this course. ')}<Link className={g.gach} href={`/login?callbackUrl=${encodeURIComponent(`/exam/${ma}?the=tien-bo`)}`}>{t('Đăng nhập', 'Log in')}</Link></div>;
  if (!hist) return <div className={s.khung} aria-hidden="true" />;
  const co = hist.luot.filter((l) => l.score != null && l.maxScore);
  if (!co.length) return <div className={s.trong}>{t('Chưa có điểm nào. Làm một đề để thấy tiến bộ ở đây.', 'No scores yet. Take a paper to see your progress here.')}</div>;
  const ds = co.slice(-8).map((l) => ({ ...l, v: (l.score! / l.maxScore!) * 10 }));
  const W = 640; const H = 230; const x = (i: number) => (ds.length === 1 ? W / 2 : 50 + (i * (W - 130)) / (ds.length - 1)); const y = (v: number) => 180 - v * 15;
  const yeu = hist.theoChuong.filter((c) => c.tong >= 2 && c.dung < c.tong && c.khoa !== 'khac').sort((a, b) => a.tiLe - b.tiLe || b.tong - a.tong).slice(0, 4);
  return (
    <>
      <div className={s.bd}>
        <h3>{ds.length === 1 ? t('Lần thi gần nhất', 'Your latest attempt') : t(`${ds.length} lần thi gần nhất`, `Your last ${ds.length} attempts`)}</h3>
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={t(`Điểm: ${ds.map((d) => diem1(d.v, L)).join(', ')}. Đạt từ ${diem1(hist.diemDatFe, L)}.`, `Scores: ${ds.map((d) => diem1(d.v, L)).join(', ')}. Pass mark ${diem1(hist.diemDatFe, L)}.`)}>
          <path d={`M34 ${y(hist.diemDatFe)}H${W - 10}`} stroke="var(--cam)" strokeWidth="2" strokeDasharray="5 6" />
          <text x={W - 10} y={y(hist.diemDatFe) + 20} fill="var(--cam)" fontSize="14" fontWeight="600" textAnchor="end">{t(`đạt từ ${diem1(hist.diemDatFe, L)}`, `pass: ${diem1(hist.diemDatFe, L)}`)}</text>
          {ds.length > 1 && <path d={ds.map((d, i) => `${i ? 'L' : 'M'}${x(i)} ${y(d.v)}`).join('')} fill="none" stroke="var(--c)" strokeWidth="3" strokeLinejoin="round" />}
          {ds.map((d, i) => (
            <g key={d.id}>
              <circle cx={x(i)} cy={y(d.v)} r="7" fill={d.passed ? 'var(--ok)' : 'var(--cam)'} stroke="var(--m)" strokeWidth="2" />
              <text x={x(i)} y={d.v > 9 ? y(d.v) + 26 : y(d.v) - 15} fill="var(--c)" fontSize="17" fontWeight="700" textAnchor="middle">{diem1(d.v, L)}</text>
              <text x={x(i)} y={212} fill="var(--n2)" fontSize="14" textAnchor="middle">{d.at ? ngayNgan(d.at, L) : ''}</text>
            </g>
          ))}
        </svg>
      </div>
      {yeu.length > 0 && (<>
        <h3 className={s.muc}>{t('Chương hay sai', 'Chapters to work on')}</h3>
        {yeu.map((c) => (
          <div key={c.khoa} className={s.de} style={{ gridTemplateColumns: 'minmax(0,1fr) auto' }}>
            <div><h3>{tenChuong(c.ten, L)}</h3><p>{t(`Đúng ${c.dung} trên ${c.tong} câu`, `${c.dung} of ${c.tong} right`)}</p></div>
            {coNhom.has(c.khoa) && <button type="button" className={g.phu} disabled={dangTao} onClick={() => luyen(c.khoa)}>{t('Luyện 10 câu', 'Practise 10')}</button>}
          </div>
        ))}
      </>)}
      {hist.theoClo.length > 0 && (<>
        <h3 className={s.muc}>{t('Theo chuẩn đầu ra (CLO)', 'By learning outcome (CLO)')}</h3>
        {[...hist.theoClo].sort((a, b) => a.tiLe - b.tiLe).map((c) => (
          <div key={c.khoa} className={s.de} style={{ gridTemplateColumns: 'minmax(0,1fr) auto' }}><div><h3>{c.khoa}{cloTen[c.khoa] ? `: ${ten(cloTen[c.khoa], L)}` : ''}</h3></div><span style={{ display: 'block' }}>{c.dung}/{c.tong}</span></div>
        ))}
      </>)}
      <h3 className={s.muc}>{t(`${hist.luot.length} lượt đã làm`, dem(hist.luot.length, 'attempt'))}</h3>
      {[...hist.luot].reverse().map((l) => (
        <div key={l.id} className={s.de} style={{ gridTemplateColumns: 'minmax(0,1fr) auto auto' }}>
          <div><h3>{ten(l.tieuDe, L)}</h3><p>{[l.mode === 'MOCK_PRACTICE' ? t('Luyện', 'Practice') : t('Thi', 'Exam'), l.at ? ngayNgan(l.at, L) : ''].filter(Boolean).join(', ')}</p></div>
          <span className={s.dm} style={{ display: 'inline-flex' }} data-dat={l.score == null ? undefined : l.passed === true}>{l.score != null ? `${diem1(l.score, L)}${l.maxScore && l.maxScore !== 10 ? `/${l.maxScore}` : ''}` : ''}</span>
          <Link className={g.phu} href={`/exam/attempt/${l.id}`}>{t('Xem lại', 'Review')}</Link>
        </div>
      ))}
    </>
  );
}
