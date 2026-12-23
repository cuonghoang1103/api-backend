'use client';
/** Spring: đời của một bean. Bên trái là đoạn Java với dòng đang chạy, bên phải là các đối tượng trong bộ nhớ (kèm vật thế thân) và console. */
import { useState } from 'react';
import { useLabBridge } from '../labs/bus';
import { css as s, cx, Frame, Seg, tx, usePlayer } from '../os-lab/ui';
import { Chan, chon, d, Ma, PhimTat, type Lang } from './chung';
import { BAI_BEAN, DUOI_PROXY, type VatB } from './engine/bean';

export default function BeanSim({ lang = 'en', preset = 'start' }: { lang?: Lang; preset?: string }) {
  const t = (en: string, vi: string) => tx(lang, en, vi);
  const [ma, setMa] = useState(BAI_BEAN.some((b) => b.ma === preset) ? preset : 'start'); const [doan, setDoan] = useState<number | null>(null);
  const bai = BAI_BEAN.find((b) => b.ma === ma)!; const p = usePlayer(bai.anh.length, 2800); const a = bai.anh[Math.min(p.i, bai.anh.length - 1)]; const xong = p.atEnd;
  const doi = (m: string) => { setMa(m); setDoan(null); p.reset(); }; const thu = (i: number) => { setDoan(i); p.reset(); p.setPlaying(true); };
  useLabBridge('bean', { ma, i: p.i, atEnd: xong, objects: a.vat.length, printed: a.ra.length, guess: doan ?? '' }, { preset: (v) => doi(String(v)), guess: (v) => thu(Number(v)) });
  const hop = (v: VatB) => {
    const o = <div className={cx(d.bnO, a.bat === v.ten && d.bnBat, v.mat && d.bnMat)}><b>{v.ten}</b>{v.truong.map(([k, x]) => <span key={k}>{k} = <b className={x === 'null' ? d.bnNull : undefined}>{x}</b></span>)}{v.mat && <span>{t('gone', 'không còn')}</span>}</div>;
    return v.boc ? <div key={v.ten} className={cx(d.bnVo, d.moi, a.bat === 'proxy' && d.bnBat)}><small>{t('stand-in (proxy)', 'vật thế thân (proxy)')} · {v.ten}{DUOI_PROXY}</small>{o}</div> : <div key={v.ten} className={d.moi}>{o}</div>;
  };
  const cao = Math.max(...bai.anh.map((x) => x.vat.reduce((n, v) => n + (v.boc ? 80 : 41), 0)));
  return (
    <Frame title={t('Spring: the life of a bean', 'Spring: đời của một bean')} sub={t('A bean is an object that Spring makes, fills, hands out and puts away for you.', 'Bean là một đối tượng do Spring tạo ra, điền phụ thuộc, đưa cho người cần và dọn đi giúp bạn.')}>
      <div className={d.w}>
        <div className={d.hang}><Seg value={ma} onChange={doi} options={BAI_BEAN.map((b) => [b.ma, chon(lang, b.ten)] as [string, string])} /><PhimTat lang={lang} /></div>
        <div className={cx(d.hai, d.bnHai)}>
          <Ma src={bai.ma_} loai="java" ai={a.dong} tour="bn-code" />
          <div className={d.bnPhai}>
            <div className={d.khoi} data-tour="bn-objects">
              <div className={d.tieuDe}><span>{t('Objects in memory', 'Đối tượng trong bộ nhớ')}</span></div>
              <div className={d.bnGoi}>{a.goi && `→ ${chon(lang, a.goi)}`}</div>
              <div className={d.bnVat} style={{ minHeight: cao }}>{a.vat.map(hop)}</div>
            </div>
            <div data-tour="bn-console"><div className={d.tieuDe}><span>Console</span></div><pre className={cx(d.man, d.bnCon)}>{a.ra.length ? a.ra.map((x, i) => <div key={i} className={d.moi}>{x}</div>) : '\u00a0'}</pre></div>
          </div>
        </div>
        <div className={doan === null && p.i === 0 && !p.playing ? d.doan : undefined} data-tour="bn-guess">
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
