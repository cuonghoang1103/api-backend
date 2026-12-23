'use client';
/** PostgreSQL: hai phiên cùng làm việc trên một bảng. Mỗi lần sửa là thêm một phiên bản dòng; hình cho thấy ai thấy bản nào, ai đang chờ ai. */
import { useMemo, useState } from 'react';
import { useLabBridge } from '../labs/bus';
import { css as s, cx, Frame, Seg, tx, usePlayer } from '../os-lab/ui';
import { Chan, chon, d, PhimTat, toMau, type Lang } from './chung';
import { BAI_MVCC, chayMvcc, type Phien } from './engine/mvcc';

export default function MvccSim({ lang = 'en', preset = 'read' }: { lang?: Lang; preset?: string }) {
  const t = (en: string, vi: string) => tx(lang, en, vi);
  const [ma, setMa] = useState(BAI_MVCC.some((b) => b.ma === preset) ? preset : 'read'); const [doan, setDoan] = useState<number | null>(null);
  const bai = BAI_MVCC.find((b) => b.ma === ma)!; const anh = useMemo(() => chayMvcc(bai), [bai]); const p = usePlayer(anh.length, 2600); const a = anh[Math.min(p.i, anh.length - 1)]; const xong = p.atEnd;
  const doi = (m: string) => { setMa(m); setDoan(null); p.reset(); }; const thu = (i: number) => { setDoan(i); p.reset(); p.setPlaying(true); };
  useLabBridge('mvcc', { ma, i: p.i, atEnd: xong, versions: a.ban.length, waiting: a.cho.map((c) => c.p).join(''), guess: doan ?? '' }, { preset: (v) => doi(String(v)), guess: (v) => thu(Number(v)) });
  const hang = Math.max(...anh.map((x) => x.ban.length)); const loi = a.dong.some((x) => x.loai === 'loi');
  const cotPhien = (q: Phien) => {
    const cho = a.cho.find((c) => c.p === q); const lenh = bai.buoc.map((b, i) => ({ b, i })).filter((x) => x.b.p === q); const cuoi = lenh.filter((x) => x.i < a.dong.length).at(-1)?.i;
    return (
      <div className={cx(d.khoi, d.mvPhien, p.i > 0 && a.p === q && !xong && d.khoiBat)} data-tour={`mv-${q.toLowerCase()}`}>
        <div className={d.tieuDe}><span><b className={cx(d.mvAi, q === 'B' && d.mvB)}>{q}</b> {t(`Session ${q}`, `Phiên ${q}`)}</span>
          <i className={cho ? d.mvCho : undefined}>{cho ? t(`waiting for ${cho.doi}`, `đang chờ ${cho.doi}`) : a.chay[q] ? (a.giaoDich[q] ? t(`transaction ${a.giaoDich[q]}`, `giao dịch ${a.giaoDich[q]}`) : t('in a transaction', 'trong giao dịch')) : t('no transaction', 'chưa có giao dịch')}</i></div>
        <ol>{lenh.map(({ b, i }) => { const x = a.dong[i]; return (
          <li key={i} className={cx(x ? d.mvXong : undefined, x?.loai === 'cho' && d.mvTreo, i === cuoi && d.mvGan)} aria-current={p.i > 0 && !xong && a.p === q && i === cuoi ? 'step' : undefined}>
            <span aria-hidden>{i + 1}</span><div><code>{toMau(b.sql, 'sql')}</code><small className={x?.loai === 'loi' ? d.mvLoi : undefined}>{!x ? '\u00a0' : x.loai === 'cho' ? t('… waits', '… đang chờ') : x.ra[0]}</small></div>
          </li>); })}</ol>
      </div>
    );
  };
  return (
    <Frame title={t('Two sessions, one table', 'Hai phiên, một bảng')} sub={t('PostgreSQL never overwrites a row. Every change adds a version, and each session sees its own.', 'PostgreSQL không ghi đè lên dòng nào. Mỗi lần sửa là thêm một phiên bản, và phiên nào thấy bản của phiên đó.')}>
      <div className={d.w}>
        <div className={d.hang}><Seg value={ma} onChange={doi} options={BAI_MVCC.map((b) => [b.ma, chon(lang, b.ten)] as [string, string])} /><PhimTat lang={lang} /></div>
        <div className={d.hai}>{cotPhien('A')}{cotPhien('B')}</div>
        <div className={cx(d.bangO, d.mvBang)} data-tour="mv-table">
          <div className={d.tieuDe}><span>{t('What lies on the page of table accounts', 'Những gì nằm trong trang dữ liệu của bảng accounts')}</span></div>
          <div style={{ overflowX: 'auto' }}>
            <table className={d.bang}>
              <thead><tr><th>ctid</th><th>id</th><th className={d.so}>balance</th><th>{t('written by', 'do ai ghi')} <small>xmin</small></th><th>{t('replaced by', 'bị ai thay')} <small>xmax</small></th><th>{t('who sees it', 'ai thấy')}</th></tr></thead>
              <tbody>{Array.from({ length: hang }, (_, i) => { const b = a.ban[i]; if (!b) return <tr key={`t${i}`} aria-hidden><td colSpan={6}>{'\u00a0'}</td></tr>; const thay = (['A', 'B'] as const).filter((q) => a.thay[q].includes(b.o)); const giu = b.xmax && a.ket[b.xmax] === 'chay'; return (
                <tr key={b.o} className={cx(a.bat.includes(b.o) && d.dXet, d.moi, !thay.length && d.mvChet)}>
                  <td>(0,{b.o})</td><td>{b.id}</td><td className={d.so}>{b.so}</td><td>{b.xmin}{a.ket[b.xmin] === 'huy' && <em className={d.mvLoi}> {t('undone', 'bị huỷ')}</em>}</td>
                  <td>{!b.xmax || (b.khoa && !giu) || (b.khoa && b.xmin === b.xmax) ? '–' : b.khoa ? <span className={d.mvKhoa}>{t(`locked by ${b.xmax}`, `${b.xmax} giữ khoá`)}</span> : <>{b.xmax}{giu && <span className={d.mvKhoa}> {t('holds the lock', 'giữ khoá')}</span>}{a.ket[b.xmax] === 'huy' && <em className={d.mvLoi}> {t('undone', 'bị huỷ')}</em>}</>}</td>
                  <td>{thay.length ? thay.map((q) => <b key={q} className={cx(d.mvAi, q === 'B' && d.mvB)}>{q}</b>) : <span className={d.mvAiKhong}>{t('nobody', 'không ai')}</span>}</td>
                </tr>); })}</tbody>
            </table>
          </div>
        </div>
        <div className={doan === null && p.i === 0 && !p.playing ? d.doan : undefined} data-tour="mv-guess">
          {doan === null && p.i === 0 && !p.playing && <p><b>{t('Predict first.', 'Đoán trước đã.')}</b> {chon(lang, bai.hoi)}</p>}
          {(doan !== null || (p.i === 0 && !p.playing)) && <div className={d.oDoan}>
            {doan !== null && <span>{t('Your guess:', 'Bạn đoán:')}</span>}
            {bai.dap.map((x, i) => <button key={x[0]} type="button" className={cx(d.the, doan === i && xong && (i === bai.dung ? d.theDung : d.theSai))} disabled={doan !== null && doan !== i} aria-pressed={doan === i} onClick={() => thu(i)}>{chon(lang, x)}</button>)}
            {doan !== null && xong && <span>{doan === bai.dung ? t('Correct.', 'Đúng.') : t(`Not quite. The answer: ${bai.dap[bai.dung][0]}.`, `Chưa đúng. Đáp án: ${bai.dap[bai.dung][1]}.`)}</span>}
            {doan !== null && <button type="button" className={s.btn} onClick={() => { setDoan(null); p.reset(); }}>{t('Guess again', 'Đoán lại')}</button>}
          </div>}
        </div>
        <Chan p={p} lang={lang} ev={a.ev} tone={xong ? (bai.tot ? 'ok' : 'warn') : a.cho.length > 1 || (loi && a.dong.at(-1)?.loai !== 'ok') ? 'bad' : a.cho.length ? 'warn' : undefined} />
      </div>
    </Frame>
  );
}
