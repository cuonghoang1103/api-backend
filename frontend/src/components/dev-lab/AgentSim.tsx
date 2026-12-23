'use client';
/** Vòng lặp agent: model xin, chương trình hoặc người cho phép, công cụ chạy, kết quả quay lại. Người học là người duyệt. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { useLabBridge } from '../labs/bus';
import { css as s, cx, Frame, Seg, tx, usePlayer } from '../os-lab/ui';
import { Chan, chon, d, Ma, PhimTat, type Lang } from './chung';
import { BAI_AGENT, chayAgent, MA_AGENT, type Quyet } from './engine/agent';

export default function AgentSim({ lang = 'en', preset = 'answer' }: { lang?: Lang; preset?: string }) {
  const t = (en: string, vi: string) => tx(lang, en, vi);
  const [ma, setMa] = useState(BAI_AGENT.some((b) => b.ma === preset) ? preset : 'answer'); const [quyet, setQuyet] = useState<Quyet>(null); const [doan, setDoan] = useState<number | null>(null);
  const bai = BAI_AGENT.find((b) => b.ma === ma)!; const anh = useMemo(() => chayAgent(bai, quyet), [bai, quyet]); const dapAn = useMemo(() => chayAgent(bai, 'yes').at(-1)!.goi, [bai]);
  const p = usePlayer(anh.length, 1700); const a = anh[Math.min(p.i, anh.length - 1)]; const xong = p.atEnd && !a.cho;
  const doi = (m: string) => { setMa(m); setQuyet(null); setDoan(null); p.reset(); };
  const thu = (n: number) => { setDoan(n); setQuyet(null); p.reset(); p.setPlaying(true); };
  const chonQuyet = (q: 'yes' | 'no') => setQuyet(q);
  // Quyết xong thì dãy bước mới dài ra ⇒ sang bước kế rồi chạy tiếp. Hai nút vừa bấm biến mất: đưa tiêu điểm về ô duyệt để phím tắt còn dùng được.
  const oDuyet = useRef<HTMLDivElement>(null);
  const truoc = useRef<Quyet>(null); useEffect(() => { if (quyet && !truoc.current) { oDuyet.current?.focus({ preventScroll: true }); p.setI(p.i + 1); p.setPlaying(true); } truoc.current = quyet; }, [quyet]); // eslint-disable-line react-hooks/exhaustive-deps
  useLabBridge('agent', { ma, i: p.i, atEnd: xong, waiting: !!a.cho, calls: a.goi, messages: a.tin.length, decision: quyet ?? '', guess: doan ?? '' }, { preset: (v) => doi(String(v)), guess: (v) => thu(Number(v)), decide: (v) => chonQuyet(v === 'no' ? 'no' : 'yes') });
  const ds = useRef<HTMLOListElement>(null); useEffect(() => { if (ds.current) ds.current.scrollTop = ds.current.scrollHeight; }, [a.tin.length]);
  const nutQuyet = <><button type="button" className={d.the} onClick={() => chonQuyet('yes')}>{t('Approve', 'Cho phép')}</button><button type="button" className={d.the} onClick={() => chonQuyet('no')}>{t('Refuse', 'Từ chối')}</button></>;
  const VAI = { user: t('customer', 'khách'), model: 'model', tool: t('tool result', 'kết quả công cụ') };
  return (
    <Frame title={t('The agent loop, with a person in it', 'Vòng lặp agent, có người duyệt')} sub={t('The model’s replies here are written in advance. The loop is real code.', 'Câu trả lời của model ở đây là soạn sẵn. Vòng lặp là mã thật.')}>
      <div className={d.w}>
        <div className={d.hang}><Seg value={ma} onChange={doi} options={BAI_AGENT.map((b) => [b.ma, chon(lang, b.ten)] as [string, string])} /><PhimTat lang={lang} /></div>

        <div className={cx(d.vong, d.vong4)} data-tour="ag-loop">
          {([['model', t('1. Ask the model', '1. Hỏi model'), t('send all messages', 'gửi mọi tin')], ['duyet', t('2. Allowed?', '2. Có được phép?'), t('program or person', 'chương trình hoặc người')], ['chay', t('3. Run the tool', '3. Chạy công cụ'), t('your code, your rights', 'mã của bạn, quyền của bạn')], ['ghi', t('4. Add the result', '4. Thêm kết quả'), t('then back to 1', 'rồi về lại 1')]] as const).map(([k, x, y]) => <div key={k} className={a.pha === k ? d.vongBat : undefined}><b>{x}</b><span>{y}</span></div>)}
        </div>

        <div className={d.jsLuoi}>
          <div className={d.dkPhai}>
            <Ma src={MA_AGENT} loai="js" ln={a.ln} tour="ag-code" />
            <div className={d.agSo} data-tour="ag-count">
              <div className={d.khoi}><small>{t('turn', 'lượt')}</small><b>{a.luot} / 4</b></div>
              <div className={d.khoi}><small>{t('calls to the model', 'số lần gọi model')}</small><b>{a.goi}</b></div>
              <div className={d.khoi}><small>{t('messages', 'số tin')}</small><b>{a.tin.length}</b></div>
            </div>
          </div>
          <div className={d.dkPhai}>
            <div className={cx(d.khoi, d.agTin, (a.pha === 'model' || a.pha === 'ghi') && d.khoiBat)} data-tour="ag-messages">
              <div className={d.tieuDe}><span>messages</span><i>{t('sent again every turn', 'gửi lại ở mỗi lượt')}</i></div>
              <ol ref={ds}>{a.tin.map((x, i) => <li key={i} className={cx(d.moi, x.vai === 'tool' && d.agTool, x.vai === 'model' && d.agModel, x.xau && d.agXau)}><small>{VAI[x.vai]}{x.tool && ` · ${t('asks for a tool', 'xin công cụ')}`}</small><span className={x.vai === 'user' || (x.vai === 'model' && !x.tool) ? undefined : s.mono}>{chon(lang, x.chu)}</span></li>)}</ol>
            </div>
            <div ref={oDuyet} tabIndex={-1} className={cx(d.khoi, d.agDuyet, a.cho && d.agCho)} data-tour="ag-approve" aria-live="polite">
              <div className={d.tieuDe}><span>{t('Approval', 'Duyệt')}</span>{quyet && !a.cho && <i>{quyet === 'yes' ? t('you approved', 'bạn đã cho phép') : t('you refused', 'bạn đã từ chối')}</i>}</div>
              {a.cho ? <><p>{t('The customer asked:', 'Khách hỏi:')} “{chon(lang, bai.hoi)}”<br />{t('The model wants to run:', 'Model muốn chạy:')} <code>{a.cho.args}</code></p>
                <div className={d.oDoan}>{nutQuyet}</div></>
                : quyet ? <button type="button" className={s.btn} onClick={() => { setQuyet(null); const i = anh.findIndex((x) => x.cho); p.setPlaying(false); p.setI(i); }}>{t('Decide again', 'Quyết lại')}</button> : <span className={d.rong}>{t('nothing to approve', 'chưa có gì phải duyệt')}</span>}
            </div>
          </div>
        </div>

        <div className={doan === null && p.i === 0 && !p.playing ? d.doan : undefined} data-tour="ag-guess">
          {doan === null && p.i === 0 && !p.playing && <p><b>{t('Predict first.', 'Đoán trước đã.')}</b> {t(`The customer writes: “${bai.hoi[0]}” How many times will the program call the model?`, `Khách viết: “${bai.hoi[1]}” Chương trình sẽ gọi model mấy lần?`)}</p>}
          {(doan !== null || (p.i === 0 && !p.playing)) && <div className={d.oDoan}>
            {doan !== null && <span>{t('Your guess:', 'Bạn đoán:')}</span>}
            {[1, 2, 3, 4].map((n) => <button key={n} type="button" className={cx(d.the, doan === n && xong && (n === dapAn ? d.theDung : d.theSai))} disabled={doan !== null && doan !== n} aria-pressed={doan === n} onClick={() => thu(n)}>{n}</button>)}
            {doan !== null && xong && <span>{doan === dapAn ? t('Correct.', 'Đúng.') : t(`It was called ${dapAn} times: once for every tool request${ma === 'limit' ? '' : ', and once for the answer'}.`, `Model được gọi ${dapAn} lần: mỗi lần xin công cụ một lượt${ma === 'limit' ? '' : ', thêm một lượt để trả lời'}.`)}</span>}
            {doan !== null && <button type="button" className={s.btn} onClick={() => { setDoan(null); setQuyet(null); p.reset(); }}>{t('Guess again', 'Đoán lại')}</button>}
          </div>}
        </div>
        <Chan p={p} lang={lang} ev={a.ev} tone={a.cho ? 'warn' : undefined} extra={a.cho ? <span className={cx(d.agDuyet, d.chiHep)}>{nutQuyet}</span> : undefined} />
      </div>
    </Frame>
  );
}
