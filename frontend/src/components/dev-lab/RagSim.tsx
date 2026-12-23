'use client';
/** RAG: cắt tài liệu, chấm điểm từng mảnh, đưa hai mảnh tốt nhất cho model kèm nguồn. Người học đổi cách cắt và chọn có bỏ tài liệu cũ hay không. */
import { useMemo, useState } from 'react';
import { useLabBridge } from '../labs/bus';
import { css as s, cx, Frame, Seg, tx, usePlayer } from '../os-lab/ui';
import { Chan, chon, d, Ma, PhimTat, type Lang } from './chung';
import { BAI_RAG, chayRag, MA_RAG, NGUONG, so2, tu, type Cat } from './engine/rag';

export default function RagSim({ lang = 'en', preset = 'hit' }: { lang?: Lang; preset?: string }) {
  const t = (en: string, vi: string) => tx(lang, en, vi); const n = lang === 'vi' ? 1 : 0;
  const dau = BAI_RAG.find((b) => b.ma === preset) ?? BAI_RAG[0];
  const [ma, setMa] = useState(dau.ma); const [cat, setCat] = useState<Cat>(dau.cat); const [bo, setBo] = useState(dau.bo); const [doan, setDoan] = useState<number | null>(null);
  const bai = BAI_RAG.find((b) => b.ma === ma)!; const anh = useMemo(() => chayRag(bai, cat, bo, n), [bai, cat, bo, n]); const cuoi = anh.at(-1)!; const dapAn = bai.chon(cuoi.tra!);
  const p = usePlayer(anh.length, 1800); const a = anh[Math.min(p.i, anh.length - 1)]; const xong = p.atEnd;
  const doi = (m: string) => { const b = BAI_RAG.find((x) => x.ma === m) ?? BAI_RAG[0]; setMa(b.ma); setCat(b.cat); setBo(b.bo); setDoan(null); p.reset(); };
  const doiCat = (c: Cat) => { setCat(c); setDoan(null); p.reset(); }; const doiBo = (x: boolean) => { setBo(x); setDoan(null); p.reset(); };
  const thu = (i: number) => { setDoan(i); p.reset(); p.setPlaying(true); };
  useLabBridge('rag', { ma, cut: cat, skip: bo, i: p.i, atEnd: xong, kind: xong ? cuoi.tra!.kieu : '', source: xong ? cuoi.tra!.nguon ?? '' : '', pieces: a.manh.length, guess: doan ?? '' }, { preset: (v) => doi(String(v)), cut: (v) => doiCat(v === 'cau' ? 'cau' : 'doan'), skip: (v) => doiBo(v === true || v === 'true'), guess: (v) => thu(Number(v)) });
  const to = (chu: string) => { if (!a.q.length) return chu; return chu.split(/([\p{L}\p{N}]+)/u).map((x, i) => (i % 2 && a.q.includes(tu(x)[0] ?? '') ? <mark key={i} className={d.rgChung}>{x}</mark> : x)); };
  return (
    <Frame title={t('Search first, then answer (RAG)', 'Tìm trước, trả lời sau (RAG)')} sub={t('The scores are really computed: they count shared words. Real systems compare meaning (embeddings), the steps stay the same. The model’s sentence is written in advance.', 'Điểm được tính thật, bằng cách đếm từ chung. Hệ thống thật so theo nghĩa (embedding), còn các bước thì y như vậy. Câu của model là soạn sẵn.')}>
      <div className={d.w}>
        <div className={d.hang}><Seg value={ma} onChange={doi} options={BAI_RAG.map((b) => [b.ma, chon(lang, b.ten)] as [string, string])} /><PhimTat lang={lang} /></div>
        <div className={d.rgChinh}>
          <span data-tour="rg-cut"><small>{t('cut by', 'cắt theo')}</small><Seg value={cat} onChange={(v) => doiCat(v as Cat)} options={[['doan', t('paragraph', 'đoạn')], ['cau', t('sentence', 'câu')]]} /></span>
          <label data-tour="rg-skip"><input type="checkbox" checked={bo} onChange={(e) => doiBo(e.target.checked)} />{t('leave out replaced documents', 'bỏ tài liệu đã bị thay')}</label>
        </div>
        <p className={d.rgHoi}><small>{t('customer asks', 'khách hỏi')}</small> “{to(bai.hoi[n])}”</p>

        <div className={d.jsLuoi}>
          <div className={d.dkPhai}>
            <Ma src={MA_RAG} loai="js" ln={a.ln} tour="rg-code" />
            <div className={cx(d.khoi, d.rgTra, a.pha === 'nguon' && d.khoiBat)} data-tour="rg-answer" aria-live="polite">
              <div className={d.tieuDe}><span>{t('The model sees only this', 'Model chỉ thấy chừng này')}</span></div>
              {a.dua ? a.dat.map((i) => <p key={i} className={d.rgGui}><code>[{a.manh[i].nguon}]</code> {a.manh[i].text}</p>) : <span className={d.rong}>{a.tra ? t('nothing, it was not asked', 'không gì cả, nó không được hỏi') : t('nothing yet', 'chưa có gì')}</span>}
              {a.tra && <p className={cx(d.moi, d.rgCau, xong && a.tra.kieu === 'sai' && d.rgSai, xong && a.tra.kieu !== 'sai' && d.rgDung)}><b>{t('Answer', 'Trả lời')}</b> {chon(lang, a.tra.chu)} {a.tra.nguon && <code>[{a.tra.nguon}]</code>}</p>}
            </div>
          </div>
          <div className={cx(d.khoi, d.rgKho, (a.pha === 'cat' || a.pha === 'tim') && d.khoiBat)} data-tour="rg-pieces">
            <div className={d.tieuDe}><span>{t('Pieces', 'Các mảnh')}</span><i>{a.cham ? t(`score, bar at ${NGUONG}`, `điểm, ngưỡng ${NGUONG}`) : a.manh.length ? a.manh.length : ''}</i></div>
            {!a.manh.length ? <span className={d.rong}>{t('not cut yet', 'chưa cắt')}</span> : <ol>
              {a.manh.map((m, i) => { const h = a.hang.indexOf(i); const loai = a.hang.length > 0 && (h < 0 || (a.dat.length < a.hang.length && a.ln !== 7 && !a.dat.includes(i))); return (
                <li key={`${m.nguon}-${i}`} className={cx(d.moi, h >= 0 && !loai && d.rgLay, loai && d.rgMo)}>
                  <small>{m.nguon}{m.cu && <em>{t('replaced', 'đã bị thay')}</em>}{h >= 0 && <b>#{h + 1}</b>}</small><span>{to(m.text)}</span>
                  <i className={d.rgDiem}>{a.cham ? <><u style={{ width: `${Math.round(m.score * 100)}%` }} /><s style={{ left: `${NGUONG * 100}%` }} /></> : null}</i><b className={s.mono}>{a.cham ? so2(m.score) : ''}</b>
                </li>); })}
            </ol>}
          </div>
        </div>

        <div className={doan === null && p.i === 0 && !p.playing ? d.doan : undefined} data-tour="rg-guess">
          {doan === null && p.i === 0 && !p.playing && <p><b>{t('Predict first.', 'Đoán trước đã.')}</b> {t('What will the assistant answer?', 'Trợ lý sẽ trả lời gì?')}</p>}
          {(doan !== null || (p.i === 0 && !p.playing)) && <div className={d.oDoan}>
            {doan !== null && <span>{t('Your guess:', 'Bạn đoán:')}</span>}
            {bai.dap.map((x, i) => <button key={x[0]} type="button" className={cx(d.the, doan === i && xong && (i === dapAn ? d.theDung : d.theSai))} disabled={doan !== null && doan !== i} aria-pressed={doan === i} onClick={() => thu(i)}>{chon(lang, x)}</button>)}
            {doan !== null && xong && <span>{doan === dapAn ? t('Correct.', 'Đúng.') : t(`It answers: ${bai.dap[dapAn][0]}.`, `Nó trả lời: ${bai.dap[dapAn][1]}.`)}</span>}
            {doan !== null && <button type="button" className={s.btn} onClick={() => { setDoan(null); p.reset(); }}>{t('Guess again', 'Đoán lại')}</button>}
          </div>}
        </div>
        <Chan p={p} lang={lang} ev={a.ev} tone={xong ? (cuoi.tra!.kieu === 'sai' ? 'bad' : 'ok') : undefined} />
      </div>
    </Frame>
  );
}
