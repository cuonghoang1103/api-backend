'use client';
/** JavaScript từng dòng: dòng đang chạy, call stack, hàng microtask, hàng task, console. Đoán thứ tự in ra trước rồi mới chạy. */
import { useMemo, useState } from 'react';
import { useLabBridge } from '../labs/bus';
import { css as s, cx, Frame, Seg, tx, usePlayer } from '../os-lab/ui';
import { Chan, chon, d, Ma, PhimTat, type Lang } from './chung';
import { BAI_JS, chayJs, xaoDoan } from './engine/js';

export default function JsSim({ lang = 'en', preset = 'callstack' }: { lang?: Lang; preset?: string }) {
  const t = (en: string, vi: string) => tx(lang, en, vi);
  const [ma, setMa] = useState(BAI_JS.some((b) => b.ma === preset) ? preset : 'callstack');
  const bai = BAI_JS.find((b) => b.ma === ma)!; const anh = useMemo(() => chayJs(bai), [bai]);
  const that = anh[anh.length - 1].out; const the = useMemo(() => xaoDoan(that), [that]);
  const [doan, setDoan] = useState<number[]>([]); const [xong, setXong] = useState(false);
  const p = usePlayer(anh.length, 1100); const a = anh[Math.min(p.i, anh.length - 1)];
  const doi = (m: string) => { setMa(m); setDoan([]); setXong(false); p.reset(); };
  const coHang = bai.ma !== 'callstack'; const dangDoan = !xong && p.i === 0 && !p.playing;
  const dung = doan.filter((k, i) => the[k] === that[i]).length;
  useLabBridge('js', { ma, i: p.i, atEnd: p.atEnd, out: a.out.join(','), stack: a.stack.length, guessed: xong, right: dung }, {
    preset: (v) => doi(String(v)), guess: (v) => { const c = String(v).split(','); const con = the.map((x, i) => [x, i] as const); setDoan(c.map((x) => { const k = con.findIndex((y) => y[0] === x); return k < 0 ? -1 : con.splice(k, 1)[0][1]; }).filter((k) => k >= 0)); setXong(true); },
  });
  return (
    <Frame title={t('JavaScript, one line at a time', 'JavaScript chạy từng dòng')} sub={t('Call stack, console and the two queues of the event loop', 'Call stack, console và hai hàng đợi của event loop')}>
      <div className={d.w}>
        <div className={d.hang}><Seg value={ma} onChange={doi} options={BAI_JS.map((b) => [b.ma, chon(lang, b.ten)] as [string, string])} /><PhimTat lang={lang} /></div>

        <div className={d.jsLuoi}>
          <Ma src={bai.src} loai="js" ln={a.ln} tour="js-code" />
          <div className={d.jsPhai}>
            <div className={cx(d.khoi, a.pha !== 'nghi' && a.stack.length > 0 && d.khoiBat)} data-tour="js-stack">
              <div className={d.tieuDe}><span>Call stack</span><i>{t('top runs first', 'đỉnh chạy trước')}</i></div>
              <div className={d.chong}>
                {a.stack.length === 0 && <div className={d.rong}>{t('empty', 'rỗng')}</div>}
                {a.stack.map((k, i) => ({ k, i })).reverse().map(({ k, i }) => {
                  const bien = Object.entries(k.bien);
                  return <div key={i} className={cx(d.khung, i === a.stack.length - 1 && d.khungDinh)}><span>{k.ten}</span>{bien.length > 0 && <small>{bien.map(([x, v]) => `${x} = ${v}`).join(', ')}</small>}</div>;
                })}
              </div>
            </div>
            <div className={d.khoi} data-tour="js-console">
              <div className={d.tieuDe}><span>Console</span><i>{t(`${a.out.length} of ${that.length} lines`, `${a.out.length}/${that.length} dòng`)}</i></div>
              <div className={s.mono} style={{ minHeight: 22, fontSize: 13 }}>{a.out.length ? a.out.map((x, i) => <div key={i} className={d.moi}>{x}</div>) : <span className={d.rong}>{t('nothing printed yet', 'chưa in gì')}</span>}</div>
            </div>
          </div>
        </div>

        {coHang && <>
          <div className={d.vong} data-tour="js-loop">
            {([['script', t('1. Run the script', '1. Chạy script'), t('to the last line', 'tới dòng cuối')], ['micro', t('2. All microtasks', '2. Hết microtask'), t('until that queue is empty', 'tới khi hàng này rỗng')], ['task', t('3. One task', '3. Một task'), t('then back to step 2', 'rồi quay lại bước 2')]] as const).map(([k, x, y]) => <div key={k} className={a.pha === k ? d.vongBat : undefined}><b>{x}</b><span>{y}</span></div>)}
          </div>
          <div className={d.jsHang} data-tour="js-queues">
            {([['micro', t('Microtasks', 'Hàng microtask'), t('.then, await', '.then, await'), a.micro], ['task', t('Tasks', 'Hàng task'), t('setTimeout, clicks', 'setTimeout, bấm chuột'), a.task]] as const).map(([k, x, y, ds]) => (
              <div key={k} className={cx(d.khoi, a.pha === k && d.khoiBat)}><div className={d.tieuDe}><span>{x}</span><i>{y}</i></div><div className={d.xep}>{ds.length ? ds.map((v, i) => <span key={`${v}-${i}`} className={d.viec}>{v}</span>) : <span className={d.rong}>{t('empty', 'rỗng')}</span>}</div></div>
            ))}
          </div>
        </>}

        {dangDoan ? (
          <div className={d.doan} data-tour="js-guess">
            <p><b>{t('Predict first.', 'Đoán trước đã.')}</b> {t('Tap the lines in the order you think they are printed, then run.', 'Bấm các dòng theo thứ tự bạn nghĩ sẽ in ra, rồi mới chạy.')}</p>
            <div className={d.oDoan}>{the.map((x, i) => <button key={i} type="button" className={d.the} disabled={doan.includes(i)} onClick={() => setDoan((v) => [...v, i])}>{x}</button>)}</div>
            <div className={d.oDoan}>
              <span>{t('Your order:', 'Thứ tự của bạn:')}</span>{doan.length ? doan.map((k) => <b key={k} className={s.mono}>{the[k]}</b>) : <span>{t('none yet', 'chưa có')}</span>}
              {doan.length > 0 && <button type="button" className={s.btn} onClick={() => setDoan((v) => v.slice(0, -1))}>{t('Undo', 'Bỏ dòng cuối')}</button>}
              <button type="button" className={cx(s.btn, s.primary)} disabled={doan.length < the.length} onClick={() => { setXong(true); p.setPlaying(true); }}>{t('Run and check', 'Chạy và so')}</button>
            </div>
          </div>
        ) : xong && (
          <div className={d.oDoan} data-tour="js-guess">
            <span>{t('Your guess:', 'Bạn đoán:')}</span>
            {doan.map((k, i) => <span key={k} className={cx(d.the, a.out.length > i && (the[k] === a.out[i] ? d.theDung : d.theSai))}>{the[k]}</span>)}
            {p.atEnd && <span>{dung === that.length ? t('All correct.', 'Đúng hết.') : t(`${dung} of ${that.length} in the right place. Step back to see where it differs.`, `Đúng chỗ ${dung}/${that.length}. Lùi lại từng bước để xem lệch từ đâu.`)}</span>}
            <button type="button" className={s.btn} onClick={() => { setDoan([]); setXong(false); p.reset(); }}>{t('Guess again', 'Đoán lại')}</button>
          </div>
        )}
        <Chan p={p} lang={lang} ev={a.ev} />
      </div>
    </Frame>
  );
}
