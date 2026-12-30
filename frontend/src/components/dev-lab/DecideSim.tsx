'use client';
/** Bạn xử lý sao? Vài tình huống thật khi làm việc với agent, mỗi tình huống một lựa chọn và hậu quả của nó. */
import { useState } from 'react';
import { useLabBridge } from '../labs/bus';
import { css as s, cx, Explain, Frame, tx } from '../os-lab/ui';
import { chon, d, type Lang } from './chung';
import { TINH_HUONG } from './engine/decide';

export default function DecideSim({ lang = 'en', preset = 'plan' }: { lang?: Lang; preset?: string }) {
  const t = (en: string, vi: string) => tx(lang, en, vi);
  const [bo, setBo] = useState(TINH_HUONG[preset] ? preset : 'plan'); const [i, setI] = useState(0); const [tra, setTra] = useState<number[]>([]);
  const B = TINH_HUONG[bo]; const n = B.buoc.length; const het = i >= n; const y = B.buoc[Math.min(i, n - 1)]; const da = tra[i]; const cho = !het && da === undefined;
  const dung = tra.filter((c, j) => B.buoc[j].chon[c].dung).length; const lai = (v = bo) => { setBo(v); setI(0); setTra([]); };
  const quyet = (c: number) => { if (cho && y.chon[c]) setTra([...tra, c]); }; const tiep = () => { if (!cho && !het) setI(i + 1); };
  useLabBridge('decide', { set: bo, i, waiting: cho, atEnd: het, right: dung }, { preset: (v) => { if (TINH_HUONG[String(v)]) lai(String(v)); }, choose: (v) => quyet(Number(v)), step: tiep, reset: () => lai() });
  return (
    <Frame title={t('What would you do?', 'Bạn xử lý sao?')} sub={chon(lang, B.ten)}>
      <div className={d.w}>
        <div className={d.khoi}><div className={d.tieuDe}><span>{t('Where you are', 'Bối cảnh')}</span><i className={d.nhan}>{t(`good calls: ${dung}/${tra.length}`, `quyết đúng: ${dung}/${tra.length}`)}</i></div><span style={{ fontSize: 13.5, lineHeight: 1.55 }}>{chon(lang, B.canh)}</span></div>
        <div className={cx(d.khoi, d.agDuyet, cho && d.agCho)} style={{ minHeight: 300, display: 'flex', flexDirection: 'column', gap: 10 }} aria-live="polite">
          {!het && <>
            <div className={d.tieuDe}><span>{i + 1}/{n} · {chon(lang, y.ten)}</span></div>
            <span style={{ fontSize: 14.5, lineHeight: 1.55 }}>{chon(lang, y.hoi)}</span>
            {y.man && <pre className={d.man} style={{ margin: 0, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{y.man}</pre>}
            <div className={d.oDoan} style={{ flexDirection: 'column', alignItems: 'stretch' }}>{y.chon.map((c, j) => <button key={j} type="button" disabled={!cho} aria-pressed={da === j} className={cx(d.the, !cho && c.dung && d.theDung)} style={{ textAlign: 'left', whiteSpace: 'normal', opacity: !cho && !c.dung && da !== j ? 0.6 : 1 }} onClick={() => quyet(j)}>{j + 1}. {chon(lang, c.chu)}{da === j ? (c.dung ? ' ✓' : ' ✗') : ''}</button>)}</div>
            {!cho && <><Explain tone={y.chon[da].dung ? 'ok' : 'bad'}>{chon(lang, y.chon[da].sau)}</Explain><div className={d.oDoan}><button type="button" className={cx(s.btn, s.btnPri)} onClick={tiep}>{i === n - 1 ? t('Finish', 'Kết thúc') : t('Next', 'Tiếp')}</button></div></>}
          </>}
          {het && <><div className={d.tieuDe}><span>{t(`${dung} good calls out of ${n}`, `${dung} trên ${n} lần quyết đúng`)}</span></div><Explain tone={dung === n ? 'ok' : 'warn'}>{chon(lang, B.ket)}</Explain><div className={d.oDoan}><button type="button" className={s.btn} onClick={() => lai()}>{t('Play again', 'Chơi lại')}</button></div></>}
        </div>
      </div>
    </Frame>
  );
}
