'use client';
/** useEffect chạy lúc nào: bốn việc giống nhau, năm cách viết effect. Đoán số lần connect chạy trước rồi mới chạy. */
import { useMemo, useState } from 'react';
import { useLabBridge } from '../labs/bus';
import { css as s, cx, Frame, Seg, tx, usePlayer } from '../os-lab/ui';
import { Chan, chon, d, Ma, PhimTat, type Lang } from './chung';
import { BAI_EFFECT, chayEffect, VIEC } from './engine/effect';

export default function EffectSim({ lang = 'en', preset = 'deps' }: { lang?: Lang; preset?: string }) {
  const t = (en: string, vi: string) => tx(lang, en, vi);
  const [ma, setMa] = useState(BAI_EFFECT.some((b) => b.ma === preset) ? preset : 'deps');
  const bai = BAI_EFFECT.find((b) => b.ma === ma)!; const anh = useMemo(() => chayEffect(bai), [bai]); const dapAn = anh[anh.length - 1].noi;
  const [doan, setDoan] = useState<number | null>(null);
  const p = usePlayer(anh.length, 1400); const a = anh[Math.min(p.i, anh.length - 1)];
  const doi = (m: string) => { setMa(m); setDoan(null); p.reset(); };
  const thu = (n: number) => { setDoan(n); p.reset(); p.setPlaying(true); };
  useLabBridge('effect', { ma, i: p.i, atEnd: p.atEnd, setups: a.noi, open: a.mo.length, phase: a.pha, guess: doan ?? '' }, { preset: (v) => doi(String(v)), guess: (v) => thu(Number(v)) });
  const ro = !a.man && a.mo.length > 0; // component đã gỡ mà kết nối còn mở
  return (
    <Frame title={t('useEffect: when does it run?', 'useEffect: chạy lúc nào?')} sub={t('The same four things happen to a chat room, with five ways to write the effect', 'Cùng bốn việc xảy ra với một phòng chat, năm cách viết effect')}>
      <div className={d.w}>
        <div className={d.hang}><Seg value={ma} onChange={doi} options={BAI_EFFECT.map((b) => [b.ma, chon(lang, b.ten)] as [string, string])} /><PhimTat lang={lang} /></div>

        <div className={cx(d.vong, d.vong4)} data-tour="ef-jobs">
          {VIEC.map((v, i) => <div key={i} className={i === a.viec && p.i > 0 ? d.vongBat : undefined}><b>{i + 1}. {chon(lang, v.ten)}</b><span>{v.p ? `id=${v.p.id} theme=${v.p.theme}` : t('Room is removed', 'gỡ Room')}</span></div>)}
        </div>

        <div className={d.jsLuoi}>
          <div className={d.dkPhai}>
            <Ma src={bai.src} loai="js" ln={a.ln} tour="ef-code" />
            <ol className={d.pha5} data-tour="ef-phases" aria-label={t('Order inside one update', 'Thứ tự trong một lần cập nhật')}>
              {([['render', 'render'], ['commit', 'commit'], ['paint', 'paint'], ['cleanup', t('old cleanup', 'cleanup cũ')], ['setup', t('new setup', 'setup mới')]] as const).map(([k, x]) => <li key={k} className={a.pha === k ? d.phaBat : undefined} aria-current={a.pha === k ? 'step' : undefined}>{x}</li>)}
            </ol>
          </div>
          <div className={d.dkPhai}>
            <div className={cx(d.khoi, a.so && a.pha === 'render' && d.khoiBat)} data-tour="ef-deps">
              <div className={d.tieuDe}><span>{t('Dependencies', 'Dependency')}</span><i>{t('last render, this render', 'lần trước, lần này')}</i></div>
              <div className={d.soPhu}>
                <code>{a.so?.cu ?? '–'}</code><i aria-hidden>→</i><code>{a.so ? a.so.moi || t('(no array)', '(không có mảng)') : '–'}</code>
                {a.so && <span className={cx(d.nhan, a.so.chay ? d.nhanWarn : d.nhanOk)}>{a.so.chay ? t('run the effect', 'chạy effect') : t('skip', 'bỏ qua')}</span>}
              </div>
            </div>
            <div className={d.hai}>
              <div className={cx(d.khoi, d.efO, (a.pha === 'commit' || a.pha === 'paint') && d.khoiBat)} data-tour="ef-screen"><div className={d.tieuDe}><span>{t('Screen', 'Màn hình')}</span></div>{a.man ? <span className={cx(d.phongChat, a.man.theme === 'dark' && d.phongToi)}>{t('Room', 'Phòng')} {a.man.id}</span> : <span className={d.rong}>{t('no Room', 'không có Room')}</span>}</div>
              <div className={cx(d.khoi, d.efO, (a.pha === 'cleanup' || a.pha === 'setup') && d.khoiBat)} data-tour="ef-open"><div className={d.tieuDe}><span>{t('Open connections', 'Kết nối đang mở')}</span></div><div className={d.xep}>{a.mo.length ? a.mo.map((x, i) => <span key={`${x}${i}`} className={cx(d.nhan, d.moi, ro || a.mo.length > 1 ? d.nhanWarn : d.nhanOk)}>{x}</span>) : <span className={d.rong}>{t('none', 'không có')}</span>}</div></div>
            </div>
            <div className={cx(d.khoi, d.efCon)} data-tour="ef-console">
              <div className={d.tieuDe}><span>Console</span><i>{t(`connect: ${a.noi}`, `connect: ${a.noi} lần`)}</i></div>
              <div className={cx(s.mono, d.efRa)}>{a.out.length ? a.out.map((x, i) => <span key={i} className={cx(d.moi, x.startsWith('render') && d.efMo)}>{x}</span>) : <span className={d.rong}>{t('nothing printed yet', 'chưa in gì')}</span>}</div>
            </div>
          </div>
        </div>

        <div className={doan === null && p.i === 0 && !p.playing ? d.doan : undefined} data-tour="ef-guess">
          {doan === null && p.i === 0 && !p.playing && <p><b>{t('Predict first.', 'Đoán trước đã.')}</b> {t('After all four things, how many times has “connect” been printed?', 'Sau cả bốn việc, “connect” được in ra mấy lần?')}</p>}
          {(doan !== null || (p.i === 0 && !p.playing)) && <div className={d.oDoan}>
            {doan !== null && <span>{t('Your guess:', 'Bạn đoán:')}</span>}
            {bai.chon.map((n) => <button key={n} type="button" className={cx(d.the, doan === n && p.atEnd && (n === dapAn ? d.theDung : d.theSai))} disabled={doan !== null && doan !== n} aria-pressed={doan === n} onClick={() => thu(n)}>{n}</button>)}
            {doan !== null && p.atEnd && <span>{doan === dapAn ? t('Correct.', 'Đúng.') : t(`It ran ${dapAn} time${dapAn === 1 ? '' : 's'}. Step back and watch the Dependencies box.`, `Nó chạy ${dapAn} lần. Lùi lại và nhìn ô Dependency.`)}</span>}
            {doan !== null && <button type="button" className={s.btn} onClick={() => { setDoan(null); p.reset(); }}>{t('Guess again', 'Đoán lại')}</button>}
          </div>}
        </div>
        <Chan p={p} lang={lang} ev={a.ev} />
      </div>
    </Frame>
  );
}
