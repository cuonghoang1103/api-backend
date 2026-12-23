'use client';
/** Redis: khoá có thời hạn. Bên trái là từng lệnh và câu trả lời, bên phải là những gì đang nằm trong bộ nhớ (kể cả khoá đã hết hạn mà chưa bị xoá). */
import { useMemo, useState } from 'react';
import { useLabBridge } from '../labs/bus';
import { css as s, cx, Frame, Seg, tx, usePlayer } from '../os-lab/ui';
import { Chan, chon, d, PhimTat, type Lang } from './chung';
import { BAI_TTL, chayTtl, type Khoa } from './engine/ttl';

export default function TtlSim({ lang = 'en', preset = 'expire' }: { lang?: Lang; preset?: string }) {
  const t = (en: string, vi: string) => tx(lang, en, vi); const hai = (x: string) => (x.includes('|||') ? x.split('|||')[lang === 'vi' ? 1 : 0] : x);
  const [ma, setMa] = useState(BAI_TTL.some((b) => b.ma === preset) ? preset : 'expire'); const [doan, setDoan] = useState<number | null>(null);
  const bai = BAI_TTL.find((b) => b.ma === ma)!; const anh = useMemo(() => chayTtl(bai), [bai]); const p = usePlayer(anh.length, 2400); const a = anh[Math.min(p.i, anh.length - 1)]; const xong = p.atEnd;
  const doi = (m: string) => { setMa(m); setDoan(null); p.reset(); }; const thu = (i: number) => { setDoan(i); p.reset(); p.setPlaying(true); };
  useLabBridge('ttl', { ma, i: p.i, atEnd: xong, keys: a.khoa.length, clock: a.gio, queries: a.db?.dem ?? 0, guess: doan ?? '' }, { preset: (v) => doi(String(v)), guess: (v) => thu(Number(v)) });
  const het = anh[anh.length - 1].dong; const nay = a.dong.length - 1; const cho = Math.max(...anh.map((x) => x.khoa.length));
  const con = (x: Khoa) => (x.het === null ? t('no time limit', 'không có hạn') : x.het <= a.gio ? t('expired, still in memory', 'đã hết hạn, còn nằm trong bộ nhớ') : t(`${x.het - a.gio} s left`, `còn ${x.het - a.gio} giây`));
  return (
    <Frame title={t('Redis: when a key ends', 'Redis: khi một khoá hết hạn')} sub={t('Every command, what Redis answers, and what is in its memory at that moment.', 'Từng lệnh một, Redis trả lời gì, và lúc đó trong bộ nhớ có gì.')}>
      <div className={d.w}>
        <div className={d.hang}><Seg value={ma} onChange={doi} options={BAI_TTL.map((b) => [b.ma, chon(lang, b.ten)] as [string, string])} /><PhimTat lang={lang} /></div>
        <div className={d.hai}>
          <div className={cx(d.khoi, d.mvPhien, d.tlLenh, !het.some((x) => x.ai) && d.tlMot)} data-tour="tl-commands">
            <div className={d.tieuDe}><span>{t('What happens', 'Chuyện gì xảy ra')}</span></div>
            <ol>{het.map((x, i) => <li key={i} className={cx(i <= nay && d.mvXong, i <= nay && i > nay - 3 && d.mvGan, i === nay && !xong && d.tlNay)} aria-current={i === nay && !xong ? 'step' : undefined}>
              {x.loai === 'gio' ? <em className={d.tlGio}>{hai(x.chu)}</em> : <>{x.ai && <b className={cx(d.mvAi, x.ai === 'W' && d.mvB)}>{x.ai}</b>}<div><code className={x.loai === 'db' ? d.tlDb : undefined}>{x.chu}</code><small>{i <= nay ? x.ra : '\u00a0'}</small></div></>}
            </li>)}</ol>
          </div>
          <div className={d.tlPhai}>
            <div className={d.khoi} data-tour="tl-memory">
              <div className={d.tieuDe}><span>{t('In the memory of Redis', 'Trong bộ nhớ của Redis')}</span><i>{t(`second ${a.gio}`, `giây thứ ${a.gio}`)}</i></div>
              <ul className={d.tlKho} style={{ minHeight: cho * 58 - 8 }}>{a.khoa.length ? a.khoa.map((x) => { const c = x.het !== null && x.het <= a.gio; return (
                <li key={x.k} className={cx(d.moi, a.cham === x.k && d.tlCham, c && d.tlHet)}><div><b>{x.k}</b><code>{`"${x.v}"`}</code></div><div><span className={d.tlThanh} aria-hidden>{x.het !== null && <u style={{ width: `${Math.max(0, Math.min(100, ((x.het - a.gio) / (x.goc ?? 1)) * 100))}%` }} />}</span><small className={x.het === null && ma === 'keep' ? d.mvLoi : undefined}>{con(x)}</small></div></li>); }) : <li className={d.tlTrong}>{t('empty', 'trống')}</li>}</ul>
            </div>
            {a.db && <div className={cx(d.khoi, a.dong[nay]?.loai === 'db' && !xong && d.khoiBat)} data-tour="tl-db">
              <div className={d.tieuDe}><span>{t('Database', 'Cơ sở dữ liệu')}</span></div>
              <div className={d.tlHai}><span>{ma === 'race' ? t('price', 'giá') : t('page', 'trang')} <b>{a.db.gia}</b></span><span>{t('asked', 'bị hỏi')} <b>{t(`${a.db.dem}×`, `${a.db.dem} lần`)}</b></span></div>
            </div>}
          </div>
        </div>
        <div className={doan === null && p.i === 0 && !p.playing ? d.doan : undefined} data-tour="tl-guess">
          {doan === null && p.i === 0 && !p.playing && <p><b>{t('Predict first.', 'Đoán trước đã.')}</b> {chon(lang, bai.hoi)}</p>}
          {(doan !== null || (p.i === 0 && !p.playing)) && <div className={d.oDoan}>
            {doan !== null && <span>{t('Your guess:', 'Bạn đoán:')}</span>}
            {bai.dap.map((x, i) => <button key={x[0]} type="button" className={cx(d.the, doan === i && xong && (i === bai.dung ? d.theDung : d.theSai))} disabled={doan !== null && doan !== i} aria-pressed={doan === i} onClick={() => thu(i)}>{chon(lang, x)}</button>)}
            {doan !== null && xong && <span>{doan === bai.dung ? t('Correct.', 'Đúng.') : t(`Not quite. The answer: ${bai.dap[bai.dung][0]}.`, `Chưa đúng. Đáp án: ${bai.dap[bai.dung][1]}.`)}</span>}
            {doan !== null && <button type="button" className={s.btn} onClick={() => { setDoan(null); p.reset(); }}>{t('Guess again', 'Đoán lại')}</button>}
          </div>}
        </div>
        <Chan p={p} lang={lang} ev={a.ev} tone={xong ? (bai.tot ? 'ok' : 'warn') : undefined} />
      </div>
    </Frame>
  );
}
