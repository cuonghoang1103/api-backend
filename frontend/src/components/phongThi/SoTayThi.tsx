'use client';

/** Sổ tay: đề đã lưu và câu đã lưu (gồm câu sai đưa vào từ trang kết quả), gom theo môn, có ghi chú riêng. */
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import AnhDePhongTo from '@/components/exam/AnhDePhongTo';
import ExamRichContent from '@/app/exam/ExamRichContent';
import { examApi } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { chiChuCai, chu, dem, ten, useNhoCuon, type L } from './dungChung';
import g from './goc.module.css';
import s from './danhSach.module.css';

interface Mon { title: string; slug: string; courseCode: string | null }
interface DeLuu { id: number; examId: number; exam: { id: number; code: string | null; nhan: string; ky: string | null; loai: string; questionCount: number; durationMinutes: number }; course: Mon | null }
interface CauLuu {
  id: number; note: string | null; questionId: number; examId: number; course: Mon | null;
  question: { id: number; kind: string; prompt: string; imageUrl: string | null; options: { text: string }[] | null; correctIndexes: number[]; explanation: string | null; chiAnh?: boolean; so?: number };
  exam: { id: number; code: string | null; nhan: string; ky: string | null; loai: string };
}

export default function SoTayThi({ L }: { L: L }) {
  const t = chu(L);
  const dangNhap = useAuthStore((x) => x.isAuthenticated);
  const [de, setDe] = useState<DeLuu[] | null>(null); const [cau, setCau] = useState<CauLuu[] | null>(null);
  const [mo, setMo] = useState<string | null>(null);
  useEffect(() => {
    if (!dangNhap) return;
    examApi.myExamBookmarks().then((r) => setDe((r.data as { data: DeLuu[] }).data)).catch(() => setDe([]));
    examApi.myQuestionBookmarks().then((r) => setCau((r.data as { data: CauLuu[] }).data)).catch(() => setCau([]));
  }, [dangNhap]);
  useNhoCuon('so-tay', !!de && !!cau);
  const ma = (c: Mon | null) => c?.courseCode ?? ten(c?.title, L) ?? '';
  const nhom = useMemo(() => {
    const m = new Map<string, { mon: Mon | null; ds: CauLuu[] }>();
    for (const c of cau ?? []) { const k = c.course?.courseCode ?? c.course?.slug ?? ''; (m.get(k) ?? m.set(k, { mon: c.course, ds: [] }).get(k)!).ds.push(c); }
    return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [cau]);

  const boDe = async (id: number) => { try { await examApi.toggleExamBookmark(id); setDe((x) => (x ?? []).filter((d) => d.examId !== id)); toast.success(t('Đã bỏ lưu đề', 'Paper removed')); } catch { toast.error(t('Chưa bỏ lưu được', 'Could not remove it')); } };
  const boCau = async (id: number) => { try { await examApi.toggleQuestionBookmark(id); setCau((x) => (x ?? []).filter((c) => c.questionId !== id)); toast.success(t('Đã bỏ câu khỏi sổ tay', 'Question removed')); } catch { toast.error(t('Chưa bỏ được', 'Could not remove it')); } };

  if (!dangNhap) return <div className={s.trong}>{t('Đăng nhập để dùng sổ tay. ', 'Log in to use your notebook. ')}<Link className={g.gach} href="/login?callbackUrl=%2Fexam%3Fmuc%3Dso-tay">{t('Đăng nhập', 'Log in')}</Link></div>;
  if (!de || !cau) return <div className={s.trong}>{t('Đang mở sổ tay', 'Opening your notebook')}</div>;
  if (!de.length && !cau.length) return <div className={s.trong}>{t('Sổ tay đang trống. Lưu một đề ở trang môn, hoặc đưa câu sai vào đây từ trang kết quả.', 'Your notebook is empty. Save a paper from a course page, or add wrong answers from a result page.')}</div>;
  return (
    <section aria-label={t('Sổ tay', 'Notebook')}>
      {de.length > 0 && (<>
        <div className={s.dau}><h2>{t(`${de.length} đề đã lưu`, `${dem(de.length, 'saved paper')}`)}</h2></div>
        {de.map((d) => (
          <div key={d.id} className={s.luot}>
            <b>{ma(d.course)}</b>
            <div><h3>{[ten(d.exam.nhan, L), d.exam.ky].filter(Boolean).join(', ')}</h3><p>{t(`${d.exam.questionCount} câu, ${d.exam.durationMinutes} phút`, `${dem(d.exam.questionCount, 'question')}, ${d.exam.durationMinutes} min`)}</p></div>
            <span /><span className={s.diem} />
            <div className={s.nuts}><Link className={g.phu} href={`/exam/${d.examId}`}>{t('Mở đề', 'Open')}</Link><button type="button" className={g.phu} onClick={() => void boDe(d.examId)}>{t('Bỏ lưu', 'Remove')}</button></div>
          </div>
        ))}
      </>)}
      {cau.length > 0 && (<>
        <div className={s.dau}><h2>{t(`${cau.length} câu đã lưu`, dem(cau.length, 'saved question'))}</h2></div>
        {nhom.map(([k, n]) => (
          <div key={k}>
            <div className={s.nhomMon}><h3>{ma(n.mon)}</h3><span className={g.mo}>{t(`${n.ds.length} câu`, dem(n.ds.length, 'question'))}</span>
              {nhom.length > 1 && <button type="button" className={g.gach} style={{ marginLeft: 'auto' }} aria-expanded={mo === k || nhom[0][0] === k && mo === null} onClick={() => setMo(mo === k || (nhom[0][0] === k && mo === null) ? '' : k)}>{mo === k || (nhom[0][0] === k && mo === null) ? t('Thu gọn', 'Collapse') : t('Xem câu', 'Show')}</button>}
            </div>
            {(nhom.length === 1 || mo === k || (mo === null && nhom[0][0] === k)) && n.ds.map((c) => <Cau key={c.id} c={c} L={L} bo={() => void boCau(c.questionId)} />)}
          </div>
        ))}
      </>)}
    </section>
  );
}

function Cau({ c, L, bo }: { c: CauLuu; L: L; bo: () => void }) {
  const t = chu(L);
  const [ghi, setGhi] = useState(c.note ?? ''); const [luuRoi, setLuuRoi] = useState(c.note ?? '');
  const [xem, setXem] = useState(false);
  const q = c.question;
  return (
    <article className={s.cau}>
      <div className={s.hang}>
        <span>{[ten(c.exam.nhan, L), c.exam.ky, q.so ? t(`câu ${q.so}`, `question ${q.so}`) : ''].filter(Boolean).join(', ')}</span>
        <Link className={g.phu} href={`/exam/${c.examId}`}>{t('Mở đề', 'Open paper')}</Link>
        <button type="button" className={g.phu} onClick={bo}>{t('Bỏ câu', 'Remove')}</button>
      </div>
      {q.chiAnh && q.imageUrl ? <AnhDePhongTo url={q.imageUrl} isVi={L === 'vi'} /> : <ExamRichContent html={q.prompt} L={L} />}
      {!xem && <div><button type="button" className={g.phu} onClick={() => setXem(true)}>{t('Xem đáp án', 'Show answer')}</button></div>}
      {xem && q.kind === 'MCQ' && q.options && !chiChuCai(q) && (
        <div className={s.pa}>{q.options.map((o, i) => <div key={i} data-dung={q.correctIndexes.includes(i)}><kbd>{'ABCDEFGH'[i]}</kbd><ExamRichContent html={o.text} L={L} inline /></div>)}</div>
      )}
      {xem && chiChuCai(q) && <p><b>{q.correctIndexes.length ? t(`Đáp án: ${q.correctIndexes.map((i) => 'ABCDEFGH'[i]).join(', ')}`, `Answer: ${q.correctIndexes.map((i) => 'ABCDEFGH'[i]).join(', ')}`) : t('Câu này chưa có đáp án.', 'No answer key for this question yet.')}</b></p>}
      {xem && q.explanation && <div className={s.gt}><ExamRichContent html={q.explanation} L={L} loiGiai /></div>}
      <div>
        <textarea className={s.ghi} rows={1} value={ghi} onChange={(e) => setGhi(e.target.value)} aria-label={t('Ghi chú của bạn', 'Your note')} placeholder={t('Ghi chú: vì sao câu này khó nhớ', 'Note: why is this one tricky?')} />
        {ghi.trim() !== luuRoi.trim() && <button type="button" className={g.phu} onClick={async () => { try { await examApi.updateQuestionBookmarkNote(c.questionId, ghi); setLuuRoi(ghi); toast.success(t('Đã lưu ghi chú', 'Note saved')); } catch { toast.error(t('Chưa lưu được ghi chú', 'Could not save the note')); } }}>{t('Lưu ghi chú', 'Save note')}</button>}
      </div>
    </article>
  );
}
