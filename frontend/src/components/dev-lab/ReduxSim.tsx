'use client';
/** Redux Toolkit đi một vòng: dispatch, middleware, reducer, store, useSelector, render. Tệp đang chạy tự mở ra theo từng bước. */
import { useMemo, useState } from 'react';
import { useLabBridge } from '../labs/bus';
import { css as s, cx, Frame, Seg, tx, usePlayer } from '../os-lab/ui';
import { Chan, chon, d, Ma, PhimTat, type Lang } from './chung';
import { BAI_REDUX, chayRedux } from './engine/redux';

export default function ReduxSim({ lang = 'en', preset = 'loop' }: { lang?: Lang; preset?: string }) {
  const t = (en: string, vi: string) => tx(lang, en, vi);
  const [ma, setMa] = useState(BAI_REDUX.some((b) => b.ma === preset) ? preset : 'loop');
  const bai = BAI_REDUX.find((b) => b.ma === ma)!; const anh = useMemo(() => chayRedux(bai), [bai]);
  const [doan, setDoan] = useState<number | null>(null); const [xem, setXem] = useState<{ i: number; ten: string } | null>(null);
  const p = usePlayer(anh.length, 1600); const a = anh[Math.min(p.i, anh.length - 1)];
  // Bước không gắn tệp nào thì giữ tệp của bước gần nhất; người học bấm xem tệp khác thì giữ tới khi sang bước mới.
  const theo = anh.slice(0, p.i + 1).reverse().find((x) => x.tep)?.tep ?? `${bai.bam}.js`; const ten = xem?.i === p.i ? xem.ten : theo; const tep = bai.tep.find((x) => x.ten === ten) ?? bai.tep[0];
  const doi = (m: string) => { setMa(m); setDoan(null); setXem(null); p.reset(); };
  const thu = (n: number) => { setDoan(n); p.reset(); p.setPlaying(true); };
  useLabBridge('redux', { ma, i: p.i, atEnd: p.atEnd, phase: a.pha, file: ten, badge: a.man.Badge, guess: doan ?? '' }, { preset: (v) => doi(String(v)), guess: (v) => thu(Number(v)) });
  const nhan = (m: boolean | null) => (m === null ? null : <span className={cx(d.nhan, m ? d.nhanWarn : undefined)}>{m ? t('new object', 'object mới') : t('same object', 'object cũ')}</span>);
  return (
    <Frame title={t('Redux Toolkit: one full loop', 'Redux Toolkit: đi một vòng')} sub={t('From a click to the store and back to the component', 'Từ một lần bấm tới store rồi quay về component')}>
      <div className={d.w}>
        <div className={d.hang}><Seg value={ma} onChange={doi} options={BAI_REDUX.map((b) => [b.ma, chon(lang, b.ten)] as [string, string])} /><PhimTat lang={lang} /></div>

        <div className={cx(d.vong, d.vong6)} data-tour="rx-loop">
          {([['dispatch', 'dispatch', t('send an action', 'gửi action')], ['middleware', 'middleware', t('thunk, logger…', 'thunk, logger…')], ['reducer', 'reducer', t('make new state', 'tạo state mới')], ['store', 'store', t('keep and notify', 'giữ và báo')], ['selector', 'useSelector', t('did my part change?', 'phần mình có đổi?')], ['render', 'render', t('only if it did', 'chỉ khi có đổi')]] as const).map(([k, x, y], i) => <div key={k} className={a.pha === k ? d.vongBat : undefined}><b>{i + 1}. {x}</b><span>{y}</span></div>)}
        </div>

        <div className={d.jsLuoi}>
          <div className={d.dkPhai} data-tour="rx-code">
            <div className={d.tepHang} role="tablist" aria-label={t('Files', 'Các tệp')}>{bai.tep.map((x) => <button key={x.ten} type="button" role="tab" aria-selected={x.ten === ten} className={cx(d.tep, x.ten === ten && d.tepBat)} onClick={() => setXem({ i: p.i, ten: x.ten })}>{x.ten}</button>)}</div>
            <div className={d.rxMa}><Ma src={tep.src} loai="js" ln={ten === a.tep ? a.ln : null} /></div>
            <div className={cx(d.khoi, (a.pha === 'dispatch' || a.pha === 'middleware') && a.action && d.khoiBat)} data-tour="rx-action"><div className={d.tieuDe}><span>Action</span></div>{a.action ? <code className={d.rxAct}>{a.action}</code> : <span className={d.rong}>{t('none on the way', 'không có action nào đang đi')}</span>}</div>
          </div>
          <div className={d.dkPhai}>
            <div className={cx(d.khoi, (a.pha === 'reducer' || a.pha === 'store') && d.khoiBat)} data-tour="rx-store">
              <div className={d.tieuDe}><span>{t('State in the store', 'State trong store')}</span></div>
              {(['cart', 'ui'] as const).map((k) => <div key={k} className={d.rxDong}><b>{k}</b><code>{a.state[k]}</code>{nhan(a.moi[k])}</div>)}
            </div>
            <div className={cx(d.khoi, a.pha === 'selector' && d.khoiBat)} data-tour="rx-select">
              <div className={d.tieuDe}><span>useSelector</span><i>{t('before → now', 'trước → giờ')}</i></div>
              {a.chon.map((c) => <div key={c.ten} className={d.rxDong}><b>{c.ten}</b><code>{c.cu}{c.moi !== null && ` → ${c.moi}`}</code>{c.doi !== null && <span className={cx(d.nhan, c.doi ? d.nhanWarn : d.nhanOk)}>{c.doi ? t('render', 'render') : t('skip', 'bỏ qua')}</span>}</div>)}
            </div>
            <div className={d.hai}>
              {(['Badge', 'Theme'] as const).map((k) => <div key={k} className={cx(d.khoi, a.pha === 'render' && a.tep === `${k}.js` && d.khoiBat)} data-tour={k === 'Badge' ? 'rx-screen' : undefined}><div className={d.tieuDe}><span>{k}</span></div><span className={cx(d.nutWeb, a.pha === 'dispatch' && a.tep === `${k}.js` && d.nutNhan)} style={{ display: 'inline-block' }}>{a.man[k]}</span></div>)}
            </div>
            <div className={d.khoi} data-tour="rx-console"><div className={d.tieuDe}><span>Console</span></div><div className={cx(s.mono, d.efRa, d.rxRa)}>{a.out.map((x, i) => <span key={i} className={cx(d.moi, i < 2 && d.efMo)}>{x}</span>)}</div></div>
          </div>
        </div>

        <div className={doan === null && p.i === 0 && !p.playing ? d.doan : undefined} data-tour="rx-guess">
          {doan === null && p.i === 0 && !p.playing && <p><b>{t('Predict first.', 'Đoán trước đã.')}</b> {chon(lang, bai.hoi)}</p>}
          {(doan !== null || (p.i === 0 && !p.playing)) && <div className={d.oDoan}>
            {doan !== null && <span>{t('Your guess:', 'Bạn đoán:')}</span>}
            {bai.dap.map((n, i) => <button key={i} type="button" className={cx(d.the, doan === i && p.atEnd && (i === bai.dung ? d.theDung : d.theSai))} disabled={doan !== null && doan !== i} aria-pressed={doan === i} onClick={() => thu(i)}>{chon(lang, n)}</button>)}
            {doan !== null && p.atEnd && <span>{doan === bai.dung ? t('Correct.', 'Đúng.') : t(`The answer is: ${bai.dap[bai.dung][0]}. Step back to the useSelector box to see why.`, `Đáp án: ${bai.dap[bai.dung][1]}. Lùi lại ô useSelector để xem vì sao.`)}</span>}
            {doan !== null && <button type="button" className={s.btn} onClick={() => { setDoan(null); p.reset(); }}>{t('Guess again', 'Đoán lại')}</button>}
          </div>}
        </div>
        <Chan p={p} lang={lang} ev={a.ev} />
      </div>
    </Frame>
  );
}
