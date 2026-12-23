'use client';
/** Git: nhánh là cái tên trỏ vào commit; merge nối hai đường bằng một commit hai cha; rebase chép commit nên mã băm đổi. Đọc từ dưới lên như git log --graph. */
import { useMemo, useState } from 'react';
import { useLabBridge } from '../labs/bus';
import { css as s, cx, Frame, Seg, tx, usePlayer } from '../os-lab/ui';
import { Chan, chon, d, PhimTat, type Lang } from './chung';
import { BAI_GIT, chayGit } from './engine/git';

const CAO = 46; const X = [14, 40, 66];
export default function GitSim({ lang = 'en', preset = 'merge' }: { lang?: Lang; preset?: string }) {
  const t = (en: string, vi: string) => tx(lang, en, vi);
  const [ma, setMa] = useState(BAI_GIT.some((b) => b.ma === preset) ? preset : 'merge'); const [doan, setDoan] = useState<number | null>(null);
  const bai = BAI_GIT.find((b) => b.ma === ma)!; const anh = useMemo(() => chayGit(bai), [bai]); const p = usePlayer(anh.length, 2000); const a = anh[Math.min(p.i, anh.length - 1)]; const xong = p.atEnd;
  const doi = (m: string) => { setMa(m); setDoan(null); p.reset(); }; const thu = (i: number) => { setDoan(i); p.reset(); p.setPlaying(true); };
  useLabBridge('git', { ma, i: p.i, atEnd: xong, commits: a.commit.length, orphans: a.mo.length, head: a.head, guess: doan ?? '' }, { preset: (v) => doi(String(v)), guess: (v) => thu(Number(v)) });
  const y = (hang: number) => (bai.hang - 1 - hang) * CAO + CAO / 2; const mo = new Set(a.mo); const theo = (id: string) => a.commit.find((c) => c.id === id)!;
  const nhan = (id: string) => Object.entries(a.ten).filter(([, v]) => v === id).map(([k]) => k).sort((m, n) => Number(n === a.head) - Number(m === a.head));
  const raCua = (i: number) => anh.filter((x, k) => x.lenh === i && k <= p.i).flatMap((x) => x.ra);
  return (
    <Frame title={t('Branch, merge, rebase', 'Nhánh, merge, rebase')} sub={t('Read it from the bottom up, like git log --graph. The hashes come from a real repository.', 'Đọc từ dưới lên, giống git log --graph. Mã băm lấy từ một kho thật.')}>
      <div className={d.w}>
        <div className={d.hang}><Seg value={ma} onChange={doi} options={BAI_GIT.map((b) => [b.ma, chon(lang, b.ten)] as [string, string])} /><PhimTat lang={lang} /></div>
        <div className={d.gtLuoi}>
          <div className={cx(d.khoi, d.gtLenh)} data-tour="gt-commands">
            <div className={d.tieuDe}><span>{t('Commands', 'Lệnh')}</span></div>
            <ol>{bai.lenh.map((l, i) => <li key={l} className={cx(a.lenh === i && !(xong && i < bai.lenh.length - 1) && d.gtChay, a.lenh > i && d.gtXong)} aria-current={a.lenh === i ? 'step' : undefined}><span aria-hidden>$</span>{l}{raCua(i).map((x) => <small key={x} className={x.startsWith('!') ? d.gtLoi : undefined}>{x}</small>)}</li>)}</ol>
          </div>
          <div className={cx(d.khoi, d.gtO)} data-tour="gt-graph">
            <div className={d.tieuDe}><span>{t('History', 'Lịch sử')}</span><i>{t('newest on top', 'mới nhất ở trên')}</i></div>
            <div className={d.gtCay} style={{ height: bai.hang * CAO }}>
              <svg aria-hidden viewBox={`0 0 90 ${bai.hang * CAO}`} preserveAspectRatio="xMinYMin meet">
                {a.commit.flatMap((c) => c.cha.map((h) => { const g = theo(h); const [x1, y1, x2, y2] = [X[c.lan], y(c.hang), X[g.lan], y(g.hang)]; const re = c.lan === g.lan ? `M${x1} ${y1}L${x2} ${y2}` : g.lan > c.lan || c.cha.length > 1 ? `M${x1} ${y1}C${x1} ${y1 + 30} ${x2} ${y1 + 8} ${x2} ${y1 + CAO - 4}L${x2} ${y2}` : `M${x1} ${y1}L${x1} ${y2 - CAO + 4}C${x1} ${y2 - 8} ${x2} ${y2 - 30} ${x2} ${y2}`; return <path key={`${c.id}-${h}`} d={re} className={mo.has(c.id) ? d.gtMo : undefined} />; }))}
                {a.commit.map((c) => <circle key={c.id} cx={X[c.lan]} cy={y(c.hang)} r={a.bat.includes(c.id) ? 8 : 6.5} className={cx(a.bat.includes(c.id) && d.gtBat, mo.has(c.id) && d.gtMo)} />)}
              </svg>
              {a.commit.map((c) => (
                <div key={c.id} className={cx(d.gtHang, d.moi, a.bat.includes(c.id) && d.gtBat, mo.has(c.id) && d.gtMo)} style={{ top: y(c.hang) - CAO / 2 }}>
                  <div><b>{c.id}</b><code>{c.bam}</code>{a.head === c.id && <em className={cx(d.gtTen, d.gtDay)} style={{ fontStyle: 'normal' }}>HEAD</em>}{nhan(c.id).map((n) => <em key={n} style={{ fontStyle: 'normal' }} className={cx(d.gtTen, n.startsWith('origin/') && d.gtXa, n === a.head && d.gtDay)}>{n === a.head ? `HEAD → ${n}` : n}</em>)}</div>
                  <span title={c.chu}>{c.chu}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className={doan === null && p.i === 0 && !p.playing ? d.doan : undefined} data-tour="gt-guess">
          {doan === null && p.i === 0 && !p.playing && <p><b>{t('Predict first.', 'Đoán trước đã.')}</b> {chon(lang, bai.hoi)}</p>}
          {(doan !== null || (p.i === 0 && !p.playing)) && <div className={d.oDoan}>
            {doan !== null && <span>{t('Your guess:', 'Bạn đoán:')}</span>}
            {bai.dap.map((x, i) => <button key={x[0]} type="button" className={cx(d.the, doan === i && xong && (i === bai.dung ? d.theDung : d.theSai))} disabled={doan !== null && doan !== i} aria-pressed={doan === i} onClick={() => thu(i)}>{chon(lang, x)}</button>)}
            {doan !== null && xong && <span>{doan === bai.dung ? t('Correct.', 'Đúng.') : t(`It is ${bai.dap[bai.dung][0]}.`, `Đáp án là ${bai.dap[bai.dung][1]}.`)}</span>}
            {doan !== null && <button type="button" className={s.btn} onClick={() => { setDoan(null); p.reset(); }}>{t('Guess again', 'Đoán lại')}</button>}
          </div>}
        </div>
        <Chan p={p} lang={lang} ev={a.ev} tone={ma === 'shared' && a.lenh > 0 ? 'bad' : xong ? 'ok' : undefined} />
      </div>
    </Frame>
  );
}
