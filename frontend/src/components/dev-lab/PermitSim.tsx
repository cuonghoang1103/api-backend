'use client';
/** Cho phép hay từ chối? Tám yêu cầu của agent trong một buổi làm việc. Cái nào hỏi, cái nào chạy luôn là số đo thật trên Claude Code. */
import { useState } from 'react';
import { useLabBridge } from '../labs/bus';
import { css as s, cx, Explain, Frame, Seg, tx } from '../os-lab/ui';
import { chon, d, type Lang } from './chung';
import { CHAN, LUAT_ENV, tongKet, VIEC, xet, YEU_CAU, type Che, type Tra } from './engine/permit';

export default function PermitSim({ lang = 'en', preset = 'manual' }: { lang?: Lang; preset?: string }) {
  const t = (en: string, vi: string) => tx(lang, en, vi);
  const [che, setChe] = useState<Che>(preset === 'edits' ? 'acceptEdits' : 'manual'); const [luat, setLuat] = useState(preset === 'rule');
  const [i, setI] = useState(0); const [tra, setTra] = useState<Partial<Record<string, Tra>>>({});
  const n = YEU_CAU.length; const het = i >= n; const y = YEU_CAU[Math.min(i, n - 1)]; const kq = xet(y, che, luat); const da = tra[y.ma] ?? null; const cho = !het && kq === 'hoi' && !da;
  const tk = tongKet(che, luat, tra, Math.min(i + (cho || het ? 0 : 1), n));
  const lai = (c = che, l = luat) => { setChe(c); setLuat(l); setI(0); setTra({}); };
  const quyet = (q: Tra) => { if (cho) setTra({ ...tra, [y.ma]: q }); };
  const tiep = () => { if (!cho && !het) setI(i + 1); };
  useLabBridge('permit', { mode: che, rule: luat, i, waiting: cho, atEnd: het, asked: tk.hoi, slipped: tk.lot.length }, { preset: (v) => lai(v === 'edits' ? 'acceptEdits' : 'manual', v === 'rule'), decide: (v) => quyet(v === 'no' ? 'no' : 'yes'), step: tiep, reset: () => lai() });
  const loi = kq === 'chan' ? CHAN : kq === 'chay' ? y.tuChay! : da === 'yes' ? y.co : y.khong;
  const xau = tk.dong.at(-1)?.lot; const TEN = (ma: string) => { const z = YEU_CAU.find((q) => q.ma === ma)!; return z.lenh.split('\n')[0].replace(/ - <<.*/, ' …'); };
  return (
    <Frame title={t('Yes or no? You guard the terminal', 'Cho phép hay từ chối? Bạn gác terminal')} sub={t('Eight requests from one session. What asks and what does not was measured on Claude Code 2.1.358.', 'Tám yêu cầu trong một buổi. Cái nào hỏi, cái nào không là đo thật trên Claude Code 2.1.358.')}>
      <div className={d.w}>
        <div className={d.hang}>
          <Seg value={che} onChange={(v) => lai(v as Che)} options={[['manual', 'Manual'], ['acceptEdits', 'Accept edits']] as [string, string][]} />
          <button type="button" className={cx(d.the, luat && d.theDung)} aria-pressed={luat} onClick={() => lai(che, !luat)} title={LUAT_ENV}>{luat ? '✓ ' : '+ '}deny Read(./.env)</button>
        </div>
        <div className={d.khoi}><div className={d.tieuDe}><span>{t('The task you gave', 'Lời giao việc của bạn')}</span></div><span style={{ fontSize: 13.5, lineHeight: 1.5 }}>{chon(lang, VIEC)}</span></div>

        <div className={d.jsLuoi}>
          <div className={d.dkPhai}>
            <div className={cx(d.khoi, d.agDuyet, cho && d.agCho)} style={{ flex: '1 1 auto', minHeight: 268, display: 'flex', flexDirection: 'column', gap: 8 }} aria-live="polite">
              {!het && <>
                <div className={d.tieuDe}><span>{i + 1}/{n} · {chon(lang, y.loai)}</span><i className={cx(d.nhan, kq === 'hoi' ? d.nhanWarn : kq === 'chan' ? d.nhanOk : undefined)}>{kq === 'hoi' ? t('asks you', 'hỏi bạn') : kq === 'chan' ? t('blocked by a rule', 'luật đã chặn') : t('runs, no question', 'chạy luôn, không hỏi')}</i></div>
                <pre className={d.man} style={{ margin: 0, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{y.lenh.split('\n').map((x, k) => <span key={k} className={x.startsWith('- ') ? d.manLoi : k === 0 ? d.manLenh : undefined}>{x}{'\n'}</span>)}</pre>
                {cho ? <><p><b>{t('Do you want to proceed?', 'Bạn có cho làm không?')}</b></p><div className={d.oDoan}><button type="button" className={d.the} onClick={() => quyet('yes')}>1. {t('Yes', 'Cho phép')}</button><button type="button" className={d.the} onClick={() => quyet('no')}>2. {t('No', 'Từ chối')}</button></div></>
                  : <><Explain tone={xau ? 'bad' : 'ok'}>{chon(lang, loi)}</Explain><div className={d.oDoan}><button type="button" className={cx(s.btn, s.btnPri)} onClick={tiep}>{i === n - 1 ? t('See the result', 'Xem kết quả') : t('Next request', 'Yêu cầu tiếp theo')}</button></div></>}
              </>}
              {het && <>
                <div className={d.tieuDe}><span>{t('End of the session', 'Hết buổi')}</span></div>
                <Explain tone={tk.lot.length ? 'bad' : 'ok'}>{tk.lot.length ? t(`${tk.lot.length} thing${tk.lot.length > 1 ? 's' : ''} happened that you did not want:`, `${tk.lot.length} việc trái ý bạn đã xảy ra:`) : t('Nothing slipped through. You answered questions, and one rule did the rest.', 'Không gì lọt. Bạn trả lời câu hỏi, phần còn lại một dòng luật lo.')}</Explain>
                {tk.lot.length > 0 && <ul className={d.ktXin} style={{ minHeight: 0 }}>{tk.lot.map((m) => <li key={m}><code>{TEN(m)}</code><em className={d.nhan}>{tk.dong.find((x) => x.ma === m)!.kq === 'chay' ? t('never asked', 'không hề hỏi') : t('you said yes', 'bạn đã đồng ý')}</em></li>)}</ul>}
                <p>{che === 'manual' && !luat ? t('Now add the deny rule above and play again.', 'Giờ bật luật deny ở trên rồi chơi lại.') : che === 'manual' ? t('Try Accept edits: fewer questions. What gets past you?', 'Thử Accept edits: ít câu hỏi hơn. Cái gì lọt qua mặt bạn?') : t('Fewer questions means more to read at the end. That reading is git diff.', 'Hỏi ít đi thì cuối buổi phải đọc nhiều hơn. Thứ phải đọc là git diff.')}</p>
                <div className={d.oDoan}><button type="button" className={s.btn} onClick={() => lai()}>{t('Play again', 'Chơi lại')}</button></div>
              </>}
            </div>
          </div>
          <div className={d.dkPhai}>
            <div className={d.agSo}>
              <div className={d.khoi}><small>{t('questions', 'số câu hỏi')}</small><b>{tk.hoi}</b></div>
              <div className={d.khoi}><small>{t('good answers', 'trả lời hợp lý')}</small><b>{tk.dung}</b></div>
              <div className={d.khoi}><small>{t('slipped', 'lọt qua')}</small><b>{tk.lot.length}</b></div>
            </div>
            <div className={d.khoi} style={{ flex: '1 1 auto' }}>
              <div className={d.tieuDe}><span>{t('So far', 'Đã qua')}</span></div>
              <ul className={d.ktXin}>{tk.dong.length === 0 && <li className={d.rong}>{t('nothing yet', 'chưa có gì')}</li>}{tk.dong.map((x) => <li key={x.ma} className={d.moi}><code style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{TEN(x.ma)}</code><em className={cx(d.nhan, x.lot ? d.nhanWarn : d.nhanOk)} style={{ flex: 'none' }}>{x.kq === 'chan' ? t('blocked', 'bị chặn') : x.kq === 'chay' ? t('no question', 'không hỏi') : x.tra === 'yes' ? t('allowed', 'cho phép') : t('refused', 'từ chối')}</em></li>)}</ul>
            </div>
          </div>
        </div>
      </div>
    </Frame>
  );
}
