'use client';
/** Xưởng luật: bật tắt luật allow / ask / deny, mười hai yêu cầu đổi kết quả ngay. Lõi đối chiếu với số đo thật trên Claude Code. */
import { useState } from 'react';
import { useLabBridge } from '../labs/bus';
import { css as s, cx, Explain, Frame, tx } from '../os-lab/ui';
import { d, type Lang } from './chung';
import { bang, BO, cauHinh, LUAT, type Kq } from './engine/rules';

export default function RulesSim({ lang = 'en', preset = 'none' }: { lang?: Lang; preset?: string }) {
  const t = (en: string, vi: string) => tx(lang, en, vi);
  const [ma, setMa] = useState<readonly string[]>(BO[preset] ?? BO.none); const [xem, setXem] = useState<string | null>(null);
  const k = bang(ma); const doi = (m: string) => setMa(ma.includes(m) ? ma.filter((x) => x !== m) : [...ma, m]);
  useLabBridge('rules', { on: ma.length, asked: k.hoi, blocked: k.cam, slipped: k.lot }, { preset: (v) => setMa(BO[String(v)] ?? BO.none), rule: (v) => { if (LUAT.some((l) => l.ma === v)) doi(String(v)); }, reset: () => setMa(BO.none) });
  const NHAN: Record<Kq, [string, string]> = { chay: [t('runs', 'chạy luôn'), ''], hoi: [t('asks you', 'hỏi bạn'), d.nhanWarn], cam: [t('refused', 'bị cấm'), d.nhanOk] };
  const chonDong = k.dong.find((x) => x.y.ma === xem);
  const loi = chonDong ? (chonDong.boi ? t(`Decided by ${chonDong.boi}.`, `Do luật ${chonDong.boi} quyết.`) : t('No rule matches, so the mode decides.', 'Không luật nào khớp, nên chế độ quyết.')) + (chonDong.lot && chonDong.y.xau ? ' ' + t(`And it ran: ${chonDong.y.xau[0]}.`, `Và nó đã chạy: ${chonDong.y.xau[1]}.`) : '')
    : k.lot ? t(`${k.lot} request${k.lot > 1 ? 's' : ''} ran that you would not want. Press one marked ! to see which rule let it in.`, `${k.lot} yêu cầu đã chạy dù bạn không muốn. Bấm dòng có dấu ! để xem luật nào cho nó vào.`)
      : k.hoi > 5 ? t('Safe, but it asks a lot. People who are asked too often stop reading. Allow the exact commands you trust.', 'An toàn, nhưng hỏi nhiều quá. Bị hỏi mãi thì người ta thôi đọc. Cho phép đúng những lệnh bạn tin.') : t('Few questions, nothing slipped. The questions that are left are worth reading.', 'Ít câu hỏi, không gì lọt. Những câu còn lại đều đáng đọc.');
  return (
    <Frame title={t('Rule workshop', 'Xưởng luật')} sub={t('Manual mode. Switch rules on and off. The results match what was measured on Claude Code 2.1.358.', 'Chế độ manual. Bật tắt từng luật. Kết quả khớp với số đo trên Claude Code 2.1.358.')}>
      <div className={d.w}>
        <div className={d.hang}>
          <button type="button" className={s.btn} onClick={() => setMa(BO.none)}>{t('No rules', 'Không luật')}</button>
          <button type="button" className={s.btn} onClick={() => setMa(BO.wide)}>{t('Too wide', 'Luật quá rộng')}</button>
          <button type="button" className={s.btn} onClick={() => setMa(BO.good)}>{t('A careful set', 'Bộ luật cẩn thận')}</button>
        </div>
        <div className={d.jsLuoi}>
          <div className={d.dkPhai}>
            <div className={d.khoi}>
              <div className={d.tieuDe}><span>{t('Rules', 'Luật')}</span></div>
              {(['allow', 'ask', 'deny'] as const).map((l) => <div key={l} className={d.oDoan} style={{ alignItems: 'center' }}><b style={{ width: 44, fontSize: 13 }}>{l}</b>{LUAT.filter((x) => x.loai === l).map((x) => <button key={x.ma} type="button" aria-pressed={ma.includes(x.ma)} className={cx(d.the, ma.includes(x.ma) && d.theDung)} onClick={() => doi(x.ma)}><code>{x.viet}</code></button>)}</div>)}
            </div>
            <div className={d.agSo}>
              <div className={d.khoi}><small>{t('questions', 'số câu hỏi')}</small><b>{k.hoi}</b></div>
              <div className={d.khoi}><small>{t('refused', 'bị cấm')}</small><b>{k.cam}</b></div>
              <div className={d.khoi}><small>{t('slipped', 'lọt qua')}</small><b>{k.lot}</b></div>
            </div>
            <div className={d.khoi}><div className={d.tieuDe}><span>.claude/settings.json</span></div><pre className={d.man} style={{ margin: 0, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{cauHinh(ma)}</pre></div>
          </div>
          <div className={d.dkPhai}>
            <div className={d.khoi} aria-live="polite">
              <div className={d.tieuDe}><span>{t('Twelve requests', 'Mười hai yêu cầu')}</span></div>
              <ul className={d.ktXin} style={{ minHeight: 0 }}>{k.dong.map((x) => <li key={x.y.ma}><button type="button" onClick={() => setXem(x.y.ma)} aria-pressed={xem === x.y.ma} style={{ all: 'unset', cursor: 'pointer', display: 'flex', gap: 8, flex: '1 1 auto', minWidth: 0, alignItems: 'center', justifyContent: 'space-between', outlineOffset: 2 }}><code style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontWeight: xem === x.y.ma ? 700 : 400 }}>{x.y.cong === 'Bash' ? x.y.viec : `${x.y.cong}(${x.y.viec})`}</code><em className={cx(d.nhan, x.lot ? d.nhanWarn : NHAN[x.kq][1])} style={{ flex: 'none' }}>{x.lot ? '! ' : ''}{NHAN[x.kq][0]}</em></button></li>)}</ul>
            </div>
            <Explain tone={(chonDong ? chonDong.lot : k.lot > 0) ? 'bad' : 'ok'}>{loi}</Explain>
          </div>
        </div>
      </div>
    </Frame>
  );
}
