'use client';
/**
 * Câu hỏi cuối bài đọc. Trả lời hết rồi mới Nộp: lúc đó mới chấm, hiện lời giải và ghi điểm (máy này + tài khoản nếu đã đăng nhập).
 * Mở bài, chọn thử, bỏ dở đều không ghi gì. Câu viết không tính điểm: xem đáp án mẫu hoặc nhờ AI chấm.
 */
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, Eye, Loader2, Sparkles, XCircle } from 'lucide-react';
import { baoHoc } from '@/components/cuongmini/gan/baoHoc';
import { css as c } from '@/components/language/ctl/chung';
import { ChuDoc } from '@/components/language/ctl/ChuDoc';
import { ProgressRing, useLangUser } from '@/components/language/primitives';
import { usePro } from '@/hooks/usePro';
import { chamBai, type NnDoc } from '@/lib/baiDoc';
import { ghiDiemBaiDoc, khoBaiDoc, khoaBaiDoc } from '@/lib/ctlanguage/khoTrinhDuyet';
import { languageApi, type AiGradeResult } from '@/lib/language-api';
import type { ReadingQuestion } from '@/types/language';
import { loiMayChu, useChu, useTieng } from '@/app/language/chu/chung';
import { GhiChuTiengViet } from '@/app/language/chu/GhiChuTiengViet';
import { CHU_NGHE_DOC } from '@/app/language/chu/ngheDoc';
import s from './doc.module.css';

/** Câu hỏi bằng tiếng đang học thì có thể kèm cách đọc trong ngoặc; câu hỏi tiếng Việt, tiếng Anh in thẳng. */
const Chu = ({ x, nn }: { x: string; nn: NnDoc }) => (x.includes('|') && x.includes('{') ? <ChuDoc goc={x} nn={nn} hienDoc /> : <>{x}</>);

export function CauHoi({ cau, code, nn, idBai }: { cau: ReadingQuestion[]; code: string; nn: NnDoc; idBai: number }) {
  const tx = useChu(CHU_NGHE_DOC);
  const { isAuthenticated } = useLangUser();
  const [chon, setChon] = useState<Record<string, number | undefined>>({});
  const [viet, setViet] = useState<Record<string, string>>({});
  const [daNop, setDaNop] = useState(false);
  const [nhac, setNhac] = useState(false);
  const khoa = khoaBaiDoc(code, idBai);
  const tot = khoBaiDoc.useGiaTri()[khoa];
  const kq = chamBai(cau, chon);
  if (!cau.length) return null;

  const nop = () => {
    if (kq.conThieu) { setNhac(true); return; }
    setDaNop(true); setNhac(false);
    if (!kq.tong) return;
    const cao = ghiDiemBaiDoc(khoa, kq.phanTram);
    baoHoc('xong', { diem: kq.phanTram / 100, sauNop: true });
    // Không gửi `quality`: bài đọc không vào lịch ôn lặp của thẻ từ.
    if (isAuthenticated) languageApi.recordProgress({ itemType: 'READING', itemId: idBai, status: cao >= 80 ? 'MASTERED' : 'REVIEWING' }).catch(() => { /* điểm vẫn giữ trên máy */ });
  };
  const lamLai = () => { setChon({}); setDaNop(false); setNhac(false); };

  return (
    <section className={s.phu} aria-labelledby="cau-hoi-bai-doc">
      <h2 id="cau-hoi-bai-doc" className={c.h2}>{tx.cauHoiSo(cau.length)}</h2>
      <p className={c.note} style={{ margin: '4px 0 12px' }}>{tx.moTaNop}</p>
      <ol style={{ listStyle: 'none', padding: 0 }}>
        {cau.map((q, i) => (
          <li key={q.id} className={s.hoi}>
            <div className={s.hoiChu}>{i + 1}. <Chu x={q.prompt} nn={nn} /></div>
            {q.kind === 'mc' ? (
              <div className={s.pas} role="radiogroup" aria-label={tx.cauHoi}>
                {q.options.map((o, j) => {
                  const ket = !daNop ? undefined : j === q.correctIndex ? 'dung' : chon[q.id] === j ? 'sai' : undefined;
                  return (
                    <button key={j} type="button" role="radio" aria-checked={chon[q.id] === j} className={s.pa} disabled={daNop} data-kq={ket}
                      data-chon={(!daNop && chon[q.id] === j) || undefined} onClick={() => setChon({ ...chon, [q.id]: j })}>
                      <b>{String.fromCharCode(65 + j)}</b><span className={c.minh}><Chu x={o} nn={nn} /></span>
                      {ket === 'dung' ? <CheckCircle2 size={20} color="var(--lh-ok)" aria-label={tx.chinhXac} /> : ket === 'sai' ? <XCircle size={20} color="var(--lh-bad)" aria-label={tx.kiemTra} /> : null}
                    </button>
                  );
                })}
              </div>
            ) : <CauViet q={q} code={code} giaTri={viet[q.id] ?? ''} doi={(v) => setViet({ ...viet, [q.id]: v })} hien={daNop} />}
            {daNop && q.kind === 'mc' ? (
              <div className={s.giai} data-sai={chon[q.id] !== q.correctIndex || undefined}>
                <b>{chon[q.id] === q.correctIndex ? tx.chinhXac : tx.chuaDung(String.fromCharCode(65 + q.correctIndex))}</b>{' '}
                {q.explanation ? <Chu x={q.explanation} nn={nn} /> : null}
                <GhiChuTiengViet chu={q.explanation} className={c.note} />
              </div>
            ) : null}
          </li>
        ))}
      </ol>
      <div className={s.nop}>
        {!daNop ? <button type="button" className={c.btn} onClick={nop}>{tx.nopBai}</button> : (
          <><span className={s.diem} role="status">{tx.tracNghiem(kq.dung, kq.tong)}</span>
            <button type="button" className={`${c.btn} ${c.btnPhu}`} onClick={lamLai}>{tx.lamLai}</button></>
        )}
        {nhac && kq.conThieu > 0 ? <span className={c.note} role="status">{tx.conThieuCau(kq.conThieu)}</span> : null}
        {tot != null ? <span className={c.note}>{tx.diemTot(tot)}</span> : null}
      </div>
    </section>
  );
}

function CauViet({ q, code, giaTri, doi, hien }: { q: Extract<ReadingQuestion, { kind: 'open' }>; code: string; giaTri: string; doi: (v: string) => void; hien: boolean }) {
  const tx = useChu(CHU_NGHE_DOC);
  const nt = useTieng();
  const router = useRouter();
  const { isPro } = usePro();
  const [mo, setMo] = useState(false);
  const [cham, setCham] = useState(false);
  const [loi, setLoi] = useState<string | null>(null);
  const [kq, setKq] = useState<AiGradeResult | null>(null);
  const NHAN: Record<AiGradeResult['verdict'], string> = { good: tx.tot, ok: tx.kha, poor: tx.canCaiThien };

  const nhoAi = async () => {
    if (!isPro) { router.push('/pro'); return; }
    setCham(true); setLoi(null);
    try {
      const r = await languageApi.gradeAnswer({ languageCode: code, prompt: q.prompt, answer: giaTri, sampleAnswer: q.sampleAnswer || undefined });
      setKq(r.data.data ?? null);
    } catch (e) { setLoi(loiMayChu(e, nt, tx.loiCham)); } finally { setCham(false); }
  };

  return (
    <div>
      {/* Đổi chữ là bỏ kết quả cũ, kẻo điểm của câu trước nằm dưới câu mới. */}
      <textarea className={s.oViet} rows={3} value={giaTri} placeholder={tx.vietTraLoi} aria-label={tx.vietTraLoi} onChange={(e) => { doi(e.target.value); setKq(null); setLoi(null); }} />
      <div className={s.nutDoan}>
        <button type="button" className={c.chip} onClick={() => void nhoAi()} disabled={cham || !giaTri.trim()}>
          {cham ? <Loader2 size={15} className={c.spin} /> : <Sparkles size={15} />} {cham ? tx.dangCham : tx.chamAi}{isPro ? '' : ' (Pro)'}</button>
        {!hien && !mo && (q.sampleAnswer || q.explanation) ? <button type="button" className={c.chip} onClick={() => setMo(true)}><Eye size={15} /> {tx.xemDapAn}</button> : null}
      </div>
      {loi ? <p className={c.loi} style={{ marginTop: 10 }}>{loi}</p> : null}
      {kq ? (
        <div className={s.giai} style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
          <ProgressRing value={kq.score} size={54} label={`${kq.score}`} />
          <div className={c.minh}><b>{NHAN[kq.verdict]}</b>{kq.feedback ? <p>{kq.feedback}</p> : null}
            {kq.corrected ? <p style={{ marginTop: 6, whiteSpace: 'pre-wrap' }}><b>{tx.goiYSua}:</b> {kq.corrected}</p> : null}</div>
        </div>
      ) : null}
      {hien || mo ? (
        <div className={s.giai}>
          {q.sampleAnswer ? <p style={{ whiteSpace: 'pre-wrap' }}><b>{tx.dapAnMau}:</b> {q.sampleAnswer}</p> : null}
          {q.explanation ? <p style={{ marginTop: 4 }}>{q.explanation}</p> : null}
          <GhiChuTiengViet chu={q.explanation} className={c.note} />
        </div>
      ) : null}
    </div>
  );
}
