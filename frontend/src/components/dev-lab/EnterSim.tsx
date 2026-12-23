'use client';
/** Bấm Enter thì chuyện gì xảy ra: terminal, shell, kernel, chương trình. Mỗi thẻ là một lệnh dừng hoặc rẽ ở một tầng khác nhau. */
import { useMemo, useState } from 'react';
import { useLabBridge } from '../labs/bus';
import { css as s, cx, Frame, Seg, tx, usePlayer } from '../os-lab/ui';
import { Chan, chon, d, PhimTat, type Lang } from './chung';
import { BAI_ENTER, chayEnter, NOI } from './engine/enter';

export default function EnterSim({ lang = 'en', preset = 'glob' }: { lang?: Lang; preset?: string }) {
  const t = (en: string, vi: string) => tx(lang, en, vi);
  const [ma, setMa] = useState(BAI_ENTER.some((b) => b.ma === preset) ? preset : 'glob');
  const bai = BAI_ENTER.find((b) => b.ma === ma)!; const anh = useMemo(() => chayEnter(bai), [bai]); const [doan, setDoan] = useState<number | null>(null);
  const p = usePlayer(anh.length, 1900); const a = anh[Math.min(p.i, anh.length - 1)];
  const doi = (m: string) => { setMa(m); setDoan(null); p.reset(); };
  const thu = (n: number) => { setDoan(n); p.reset(); p.setPlaying(true); };
  useLabBridge('enter', { ma, i: p.i, atEnd: p.atEnd, layer: a.lop ?? '', exit: a.ma ?? '', guess: doan ?? '' }, { preset: (v) => doi(String(v)), guess: (v) => thu(Number(v)) });
  const nhac = <span className={d.ktNhac}>an@may:~/thu$ </span>;
  const tang = (k: 'terminal' | 'shell' | 'kernel' | 'program') => cx(d.khoi, d.ktTang, a.lop === k && d.khoiBat);
  return (
    <Frame title={t('You press Enter. What happens?', 'Bấm Enter thì chuyện gì xảy ra?')} sub={t('One short command, four workers', 'Một lệnh ngắn, bốn người làm việc')}>
      <div className={d.w}>
        <div className={d.hang}><Seg value={ma} onChange={doi} options={BAI_ENTER.map((b) => [b.ma, b.lenh] as [string, string])} /><PhimTat lang={lang} /></div>

        <div className={tang('terminal')} data-tour="kt-terminal">
          <div className={d.tieuDe}><span>1. Terminal</span><i>{t('draws letters, passes keys on', 'vẽ chữ, chuyển phím')}</i></div>
          <pre className={cx(d.man, d.ktMan)}>{nhac}{a.go}{!a.go && <span className={d.ktCon} />}{'\n'}{a.ra.map((x, i) => <span key={i} className={cx(d.moi, x.loi && d.manLoi)}>{x.chu}{'\n'}</span>)}{a.dau2 && <>{nhac}<span className={d.ktCon} /></>}</pre>
        </div>

        <div className={tang('shell')} data-tour="kt-shell">
          <div className={d.tieuDe}><span>2. Shell (bash)</span><i>{a.giai === 0 ? t('waiting for a line', 'chờ một dòng chữ') : a.giai === 1 ? t('cut into words', 'cắt thành từng từ') : t('after replacing stars, variables and quotes', 'sau khi thay dấu sao, biến và dấu nháy')}</i></div>
          <div className={d.ktShell}>
            <div className={d.ktTu}>{a.tu.length === 0 && <span className={d.rong}>{t('nothing yet', 'chưa có gì')}</span>}{a.tu.map((n, i) => <span key={i} className={d.ktLenh}>{i > 0 && <b>|</b>}{n.map((x, j) => <code key={j} className={cx(d.moi, x.moi && a.giai === 2 && d.ktMoi, j === 0 && d.ktDau)}>{x.chu}</code>)}</span>)}</div>
            <div className={d.ktPath}><small>PATH</small>{a.path ? a.path.map((x, i) => { const boQua = !x.co && a.path!.slice(0, i).some((y) => y.co); return <span key={x.noi} className={cx(d.moi, x.co && d.ktCo)}>{x.noi} {boQua ? '' : x.co ? t('✓ found', '✓ thấy') : t('✗ no', '✗ không có')}</span>; }) : <span>{bai.coSan && a.giai === 2 && p.i > 3 ? t('not needed: echo is built in', 'không cần: echo có sẵn') : NOI.join(' : ')}</span>}</div>
            <div className={d.ktMa}><small>$?</small><b className={a.ma === null ? undefined : a.ma ? d.ktHong : d.ktTot}>{a.ma ?? '–'}</b></div>
          </div>
        </div>

        <div className={d.hai} style={{ alignItems: 'stretch' }}>
          <div className={tang('kernel')} data-tour="kt-kernel">
            <div className={d.tieuDe}><span>3. Kernel</span><i>{t('the only one that touches disk and screen', 'chỉ nó chạm vào đĩa và màn hình')}</i></div>
            <ul className={d.ktXin}>{a.xin.length === 0 && <li className={d.rong}>{t('nobody has asked for anything', 'chưa ai xin gì')}</li>}{a.xin.map((x, i) => <li key={i} className={d.moi}><span>{chon(lang, x.gi)}</span><em className={cx(d.nhan, x.kq === 'ok' ? d.nhanOk : d.ktTuChoi)}>{x.kq === 'ok' ? t('done', 'được') : t('refused', 'từ chối')}</em></li>)}</ul>
          </div>
          <div className={tang('program')} data-tour="kt-program">
            <div className={d.tieuDe}><span>4. {t('Programs running', 'Chương trình đang chạy')}</span></div>
            <div className={d.ktCts}>{a.ct.length === 0 && <span className={d.rong}>{t('none', 'chưa có')}</span>}{a.ct.map((x, i) => <div key={i} className={cx(d.ktCt, d.moi, x.xong !== null && d.ktXong)}><b>{x.ten}{x.ten === 'bash' && ` ${t('(copy)', '(bản sao)')}`}</b><span>{t('gets:', 'nhận:')} <code>{x.argv.slice(1).join(' ')}</code></span><span>{t('writes to:', 'ghi ra:')} {x.ra === 'pipe' ? t('the pipe', 'ống dẫn') : t('the screen', 'màn hình')}</span><span>{x.xong === null ? t('running', 'đang chạy') : t(`ended, code ${x.xong}`, `đã xong, mã ${x.xong}`)}</span></div>)}</div>
          </div>
        </div>

        <div className={doan === null && p.i === 0 && !p.playing ? d.doan : undefined} data-tour="kt-guess">
          {doan === null && p.i === 0 && !p.playing && <p><b>{t('Predict first.', 'Đoán trước đã.')}</b> {chon(lang, bai.hoi)}</p>}
          {(doan !== null || (p.i === 0 && !p.playing)) && <div className={d.oDoan}>
            {doan !== null && <span>{t('Your guess:', 'Bạn đoán:')}</span>}
            {bai.dap.map((n, i) => <button key={i} type="button" className={cx(d.the, doan === i && p.atEnd && (i === bai.dung ? d.theDung : d.theSai))} disabled={doan !== null && doan !== i} aria-pressed={doan === i} onClick={() => thu(i)}>{chon(lang, n)}</button>)}
            {doan !== null && p.atEnd && <span>{doan === bai.dung ? t('Correct.', 'Đúng.') : t(`The answer is: ${bai.dap[bai.dung][0]}. Step back and look again.`, `Đáp án: ${bai.dap[bai.dung][1]}. Lùi lại và nhìn kỹ hơn.`)}</span>}
            {doan !== null && <button type="button" className={s.btn} onClick={() => { setDoan(null); p.reset(); }}>{t('Guess again', 'Đoán lại')}</button>}
          </div>}
        </div>
        <Chan p={p} lang={lang} ev={a.ev} />
      </div>
    </Frame>
  );
}
