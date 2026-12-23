'use client';
/** React một lần bấm: handler, hàng đợi cập nhật, render lại, commit, paint. Đoán số trên nút trước rồi mới chạy. */
import { useMemo, useState } from 'react';
import { useLabBridge } from '../labs/bus';
import { css as s, cx, Frame, Seg, tx, usePlayer } from '../os-lab/ui';
import { Chan, chon, d, Ma, PhimTat, type Lang } from './chung';
import { BAI_REACT, chayReact } from './engine/react';

export default function ReactSim({ lang = 'en', preset = 'snapshot' }: { lang?: Lang; preset?: string }) {
  const t = (en: string, vi: string) => tx(lang, en, vi);
  const [ma, setMa] = useState(BAI_REACT.some((b) => b.ma === preset) ? preset : 'snapshot');
  const bai = BAI_REACT.find((b) => b.ma === ma)!; const anh = useMemo(() => chayReact(bai), [bai]); const dapAn = anh[anh.length - 1].man;
  const [doan, setDoan] = useState<number | null>(null);
  const p = usePlayer(anh.length, 1400); const a = anh[Math.min(p.i, anh.length - 1)];
  const doi = (m: string) => { setMa(m); setDoan(null); p.reset(); };
  const thu = (n: number) => { setDoan(n); p.reset(); p.setPlaying(true); };
  useLabBridge('react', { ma, i: p.i, atEnd: p.atEnd, shows: a.man ?? '', queue: a.hang.length, guess: doan ?? '' }, { preset: (v) => doi(String(v)), guess: (v) => thu(Number(v)) });
  const the = (n: number | null) => `<button>${n}</button>`;
  return (
    <Frame title={t('React: one click, one render', 'React: một lần bấm, một lần render')} sub={t('What happens between setCount and the new number on the screen', 'Chuyện gì xảy ra từ lúc gọi setCount tới lúc màn hình hiện số mới')}>
      <div className={d.w}>
        <div className={d.hang}><Seg value={ma} onChange={doi} options={BAI_REACT.map((b) => [b.ma, chon(lang, b.ten)] as [string, string])} /><PhimTat lang={lang} /></div>

        <div className={cx(d.vong, d.vong4)} data-tour="react-cycle">
          {([['handler', t('1. Event handler', '1. Handler'), t('your code runs to the end', 'mã của bạn chạy tới hết')], ['render', '2. Render', t('React calls Counter', 'React gọi Counter')], ['commit', '3. Commit', t('React changes the DOM', 'React sửa DOM')], ['paint', '4. Paint', t('the browser draws', 'trình duyệt vẽ')]] as const).map(([k, x, y]) => <div key={k} className={a.pha === k ? d.vongBat : undefined}><b>{x}</b><span>{y}</span></div>)}
        </div>

        <div className={d.jsLuoi}>
          <Ma src={bai.src} loai="js" ln={a.ln} tour="react-code" />
          <div className={d.jsPhai} style={{ gridTemplateRows: 'auto 1fr' }}>
            <div className={d.khoi} data-tour="react-snapshot">
              <div className={d.tieuDe}><span>{t('Snapshots', 'Ảnh chụp')}</span><i>{t('each render has its own count', 'mỗi lần render có count riêng')}</i></div>
              <div className={d.anhChup}>{a.anhChup.map((x) => <div key={x.lan} className={cx(d.moi, x.cu && d.anhCu)}><small>Render {x.lan}</small>count = {x.count}</div>)}</div>
            </div>
            <div className={cx(d.khoi, (a.pha === 'handler' && a.hang.length > 0) || a.dang >= 0 ? d.khoiBat : undefined)} data-tour="react-queue">
              <div className={d.tieuDe}><span>{t('Update queue', 'Hàng đợi cập nhật')}</span><i>{a.dang >= 0 ? t('being worked through', 'đang xử lý') : t('read at the next render', 'đọc ở lần render sau')}</i></div>
              <div className={d.hangDoi}>
                {a.hang.length === 0 && <span className={d.rong}>{t('empty', 'rỗng')}</span>}
                {a.hang.map((x, i) => <div key={i} className={cx(d.moi, i === a.dang && d.hdDang)}><span>{x.laHam ? x.chu : t(`replace with ${x.chu}`, `thay bằng ${x.chu}`)}</span>{x.ra !== null && <b>{x.vao} → {x.ra}</b>}</div>)}
              </div>
            </div>
          </div>
        </div>

        <div className={d.baChang} data-tour="react-screen">
          <div className={cx(d.khoi, a.jsx !== null && a.pha === 'render' && d.khoiBat)}><div className={d.tieuDe}><span>JSX</span><i>{t('returned', 'trả về')}</i></div>{a.jsx === null ? <span className={d.rong}>{t('none yet', 'chưa có')}</span> : <code>{the(a.jsx)}</code>}</div>
          <i aria-hidden>→</i>
          <div className={cx(d.khoi, a.pha === 'commit' && d.khoiBat)}><div className={d.tieuDe}><span>DOM</span><i>{t(`${a.dom} change${a.dom === 1 ? '' : 's'}`, `${a.dom} lần sửa`)}</i></div>{a.cay === null ? <span className={d.rong}>{t('empty', 'rỗng')}</span> : <code>{the(a.cay)}</code>}</div>
          <i aria-hidden>→</i>
          <div className={cx(d.khoi, a.pha === 'paint' && d.khoiBat)}><div className={d.tieuDe}><span>{t('Screen', 'Màn hình')}</span></div>{a.man === null ? <span className={d.rong}>{t('blank', 'trống')}</span> : <span className={cx(d.nutWeb, a.pha === 'handler' && a.ln === bai.dongHandler && d.nutNhan)}>{a.man}</span>}</div>
        </div>
        <div className={d.khoi} data-tour="react-console">
          <div className={d.tieuDe}><span>Console</span></div>
          <div className={cx(s.mono, d.xep)} style={{ fontSize: 13, minHeight: 22, gap: '2px 16px' }}>{a.out.length ? a.out.map((x, i) => <span key={i} className={d.moi}>{x}</span>) : <span className={d.rong}>{t('nothing printed yet', 'chưa in gì')}</span>}</div>
        </div>

        <div className={doan === null && p.i === 0 && !p.playing ? d.doan : undefined} data-tour="react-guess">
          {doan === null && p.i === 0 && !p.playing && <p><b>{t('Predict first.', 'Đoán trước đã.')}</b> {t('The button shows 0. After one click, what will it show?', 'Nút đang hiện 0. Bấm một lần thì nút hiện số mấy?')}</p>}
          {(doan !== null || (p.i === 0 && !p.playing)) && <div className={d.oDoan}>
            {doan !== null && <span>{t('Your guess:', 'Bạn đoán:')}</span>}
            {bai.chon.map((n) => <button key={n} type="button" className={cx(d.the, doan === n && p.atEnd && (n === dapAn ? d.theDung : d.theSai))} disabled={doan !== null && doan !== n} aria-pressed={doan === n} onClick={() => thu(n)}>{n}</button>)}
            {doan !== null && p.atEnd && <span>{doan === dapAn ? t('Correct.', 'Đúng.') : t(`It shows ${dapAn}. Step back through the queue to see why.`, `Nút hiện ${dapAn}. Lùi lại chỗ hàng đợi để xem vì sao.`)}</span>}
            {doan !== null && <button type="button" className={s.btn} onClick={() => { setDoan(null); p.reset(); }}>{t('Guess again', 'Đoán lại')}</button>}
          </div>}
        </div>
        <Chan p={p} lang={lang} ev={a.ev} />
      </div>
    </Frame>
  );
}
