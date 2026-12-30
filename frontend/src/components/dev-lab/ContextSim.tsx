'use client';
/** Hành lý của agent: sáu việc, mỗi việc chọn một cách; nhìn túi đầy dần, tổng số đã gửi, và câu dặn còn hay rơi. */
import { useState } from 'react';
import { useLabBridge } from '../labs/bus';
import { css as s, cx, Explain, Frame, tx } from '../os-lab/ui';
import { chon, d, type Lang } from './chung';
import { LUOI, NEN, tinh, VIEC } from './engine/context';

const DAY = 96;
const MAU: Record<string, string> = { luat: '#7c5cd6', doc: '#2f7dbf', test: '#2e9160', log: '#cf5b3f', phu: '#8a8f98', moi: '#c98a1b', tomtat: '#4f9aa8' };
export default function ContextSim({ lang = 'en', preset = 'play' }: { lang?: Lang; preset?: string }) {
  const t = (en: string, vi: string) => tx(lang, en, vi);
  const [lam, setLam] = useState<number[]>(preset === 'lazy' ? [...LUOI] : []); const [xong, setXong] = useState(false);
  const k = tinh(lam); const luoi = tinh(LUOI.slice(0, lam.length)); const i = lam.length; const het = i >= VIEC.length; const vua = i ? VIEC[i - 1].cach[lam[i - 1]] : null;
  const di = (c: number) => { if (!het && VIEC[i].cach[c]) { setLam([...lam, c]); setXong(true); } }; const lai = () => { setLam([]); setXong(false); };
  useLabBridge('context', { step: i, atEnd: het, bag: k.tui, sent: k.gui, rule: k.luat ?? 'none' }, { choose: (v) => di(Number(v)), preset: (v) => { setLam(v === 'lazy' ? [...LUOI] : []); setXong(false); }, reset: lai });
  const so = (x: number) => x.toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US', { maximumFractionDigits: 1 });
  const TEN: Record<string, string> = { luat: t('your rule', 'câu dặn'), doc: t('code', 'mã'), test: t('test output', 'kết quả test'), log: t('git history', 'lịch sử git'), phu: t('side question', 'câu lạc đề'), moi: t('new task', 'việc mới'), tomtat: t('summary', 'bản tóm tắt') };
  const luat = { chat: [t('in the chat', 'nằm trong chat'), ''], tep: [t('in the file', 'nằm trong tệp'), d.nhanOk], mat: [t('may be lost', 'có thể đã rơi'), d.nhanWarn], none: [t('not said yet', 'chưa dặn'), ''] }[k.luat ?? 'none'];
  return (
    <Frame title={t('What the agent carries', 'Hành lý của agent')} sub={t('Every message sends the whole bag again. Sizes in thousands of characters, measured on Claude Code 2.1.358.', 'Mỗi tin nhắn là gửi lại cả túi. Cỡ tính bằng nghìn ký tự, đo trên Claude Code 2.1.358.')}>
      <div className={d.w}>
        <div className={d.khoi}>
          <div className={d.tieuDe}><span>{t('The bag', 'Cái túi')}</span><i className={d.nhan}>{so(k.tui)}</i></div>
          <div style={{ display: 'flex', height: 34, borderRadius: 8, overflow: 'hidden', border: '1px solid currentColor', background: 'transparent' }} role="img" aria-label={t(`Bag: ${so(k.tui)} thousand characters`, `Túi: ${so(k.tui)} nghìn ký tự`)}>
            <span style={{ width: `${(NEN / DAY) * 100}%`, background: 'color-mix(in srgb, currentColor 18%, transparent)', fontSize: 11.5, display: 'grid', placeItems: 'center', whiteSpace: 'nowrap', overflow: 'hidden' }}>{t('always there', 'luôn có sẵn')} · {NEN}</span>
            {k.mon.map((x, j) => <span key={j} style={{ width: `${(x.to / DAY) * 100}%`, minWidth: 3, background: MAU[x.ma], transition: 'width .3s' }} />)}
          </div>
          <div className={d.oDoan} style={{ fontSize: 12.5, minHeight: 22 }}>{k.mon.map((x, j) => <span key={j} style={{ display: 'inline-flex', gap: 5, alignItems: 'center' }}><i style={{ width: 9, height: 9, borderRadius: 3, background: MAU[x.ma] }} />{TEN[x.ma]} {so(x.to)}</span>)}</div>
        </div>
        <div className={d.agSo}>
          <div className={d.khoi}><small>{t('sent so far', 'đã gửi tổng cộng')}</small><b>{so(k.gui)}</b></div>
          <div className={d.khoi}><small>{t('the lazy way', 'nếu làm kiểu lười')}</small><b>{so(luoi.gui)}</b></div>
          <div className={d.khoi}><small>{t('“do not touch test”', '“đừng đụng test”')}</small><i className={cx(d.nhan, luat[1])} style={{ justifySelf: 'start' }}>{luat[0]}</i></div>
        </div>
        <div className={cx(d.khoi, d.agDuyet, !het && d.agCho)} style={{ minHeight: 230, display: 'flex', flexDirection: 'column', gap: 10 }} aria-live="polite">
          {vua && xong && <Explain tone={lam[i - 1] === 0 ? 'warn' : 'ok'}>{chon(lang, vua.sau)}</Explain>}
          {!het && <><div className={d.tieuDe}><span>{t(`Job ${i + 1} of ${VIEC.length}`, `Việc ${i + 1} trên ${VIEC.length}`)}</span></div><span style={{ fontSize: 14.5, lineHeight: 1.55 }}>{chon(lang, VIEC[i].ten)}</span>
            <div className={d.oDoan} style={{ flexDirection: 'column', alignItems: 'stretch' }}>{VIEC[i].cach.map((c, j) => <button key={j} type="button" className={d.the} style={{ textAlign: 'left', whiteSpace: 'normal' }} onClick={() => di(j)}>{j + 1}. {chon(lang, c.chu)}</button>)}</div></>}
          {het && <><Explain tone={k.luat === 'mat' ? 'bad' : k.tui > 70 ? 'warn' : 'ok'}>{k.luat === 'mat' ? t('The bag is light, but your rule went out with it. A rule that must live belongs in a file.', 'Túi nhẹ rồi, nhưng câu dặn cũng đi theo. Điều nào phải sống lâu thì để trong tệp.') : k.tui > 70 ? t('It works, and every next sentence about colours sends all of this again. Try once more with a lighter bag.', 'Vẫn làm được, chỉ là từ giờ mỗi câu về màu sắc lại gửi kèm cả đống này. Thử lại với cái túi nhẹ hơn xem.') : t('A light bag and the rule is still there. That is the whole skill.', 'Túi nhẹ mà câu dặn vẫn còn. Kỹ năng này chỉ có vậy thôi.')}</Explain><div className={d.oDoan}><button type="button" className={cx(s.btn, s.btnPri)} onClick={lai}>{t('Pack again', 'Xếp túi lại')}</button></div></>}
        </div>
      </div>
    </Frame>
  );
}
