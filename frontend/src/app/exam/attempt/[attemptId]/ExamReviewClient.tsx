'use client';

/**
 * Exam result & review. Score ring + pass/fail, then per-question breakdown:
 *   FE  → each option marked correct/wrong/missed + bilingual explanation.
 *   PE  → AI grade (verdict, per-criterion scores, bilingual summary &
 *         suggestions) + revealed reference solution / expected output.
 * EN/VN toggle applies everywhere via pickLang + data-ml.
 */
import { useNgonNguDe } from '../../useNgonNguDe';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { ArrowLeft as ArrowLeftIcon, CheckCircle2 as CheckCircleIcon, XCircle as XCircleIcon, Clock as ClockIcon, RotateCw as ArrowPathIcon, Bookmark as BookmarkIcon, Eye as EyeIcon, EyeOff as EyeOffIcon } from 'lucide-react';
import { examApi } from '@/lib/api';
import { pickLang, giaiMaThucThe } from '@/lib/utils';
import ExamRichContent from '../../ExamRichContent';
import ExamQuestionComments from '../../ExamQuestionComments';
import { tenHien } from '../../danhSachDe';
import AnhDePhongTo from '@/components/exam/AnhDePhongTo';
import './../../exam.css';

interface ReviewQuestion {
  id: number; kind: string; sortOrder: number; points: number; prompt: string; imageUrl: string | null;
  options: { text: string }[] | null; correctIndexes: number[]; explanation: string | null;
  language: string | null; starterCode: string | null; sampleSolution: string | null;
  expectedOutput: string | null; rubric: unknown; speakingPrompts: { text: string }[] | null;
  myAnswer: unknown; bookmarked?: boolean; bookmarkNote?: string | null;
  // false ⇒ câu quiz Academy trong đề mô phỏng (không có dòng ExamQuestion) — không lưu sổ tay/bình luận.
  canSave?: boolean;
  chiAnh?: boolean;
  // Đề đã đổi sau lượt thi (WEB-47): không xác định được đã chọn gì / đang hiện bản đề lúc thi / đáp án được sửa sau đó.
  khongKhoiPhuc?: boolean; banCu?: boolean; suaDapAn?: boolean;
  chapter?: { key: string; title: string; clo: string[] };
}
interface ThongKeMuc { khoa: string; ten: string; dung: number; tong: number; tiLe: number }
interface PeGrade {
  score: number; maxScore: number; percent: number; verdict: string; summary: string;
  criteria: { id: string; name: string; score: number; maxScore: number; comment: string }[];
  suggestions: string[]; transcript?: string;
}
interface ReviewData {
  attempt: { id: number; examId: number; status: string; submittedAt: string | null; timeSpentSeconds: number; score: number | null; maxScore: number | null; passed: boolean | null; gradingMode: string; feedback: Record<string, unknown> };
  exam: { id: number; kind: string; peType: string | null; title: string; code: string | null; courseId: number; totalPoints: number; passMark: number };
  examBookmarked?: boolean;
  soKhongKhoiPhuc?: number;
  questions: ReviewQuestion[];
  // Phòng thi mô phỏng (22/11/2026): lượt mô phỏng + thống kê theo chương/CLO.
  mock?: { mode: string; loai: 'FE' | 'PE'; courseCode: string; cloTen: Record<string, string> } | null;
  chapterStats?: { theoChuong: ThongKeMuc[]; theoClo: ThongKeMuc[] } | null;
  cloTen?: Record<string, string>;
}

export default function ExamReviewClient({ attemptId }: { attemptId: number }) {
  const router = useRouter();
  const [L, setL] = useNgonNguDe();
  const isVi = L === 'vi';
  const [data, setData] = useState<ReviewData | null>(null);
  useEffect(() => {
    if (data) document.title = `${isVi ? 'Kết quả' : 'Result'}: ${tenHien(data.exam.title, L)} | CuongThai`;
  }, [data, L, isVi]);
  const [examBm, setExamBm] = useState(false);
  // Per-question saved state: { on, note }.
  const [qBm, setQBm] = useState<Record<number, { on: boolean; note: string }>>({});

  useEffect(() => {
    let alive = true;
    examApi.getAttempt(attemptId)
      .then((r) => {
        if (!alive) return;
        const d = r.data.data as ReviewData;
        // Chưa nộp thì chưa có gì để xem lại (máy chủ cũng không trả đáp án) ⇒ về đúng phòng đang thi.
        if (d.attempt.status === 'IN_PROGRESS') { router.replace(d.mock ? `/exam/mo-phong/${d.mock.loai.toLowerCase()}/${attemptId}` : `/exam/${d.exam.id}`); return; }
        setData(d);
        setExamBm(!!d.examBookmarked);
        const init: Record<number, { on: boolean; note: string }> = {};
        for (const q of d.questions) init[q.id] = { on: !!q.bookmarked, note: q.bookmarkNote || '' };
        setQBm(init);
      })
      .catch((e) => { toast.error(e?.response?.data?.message || 'Không tải được kết quả'); router.push('/exam'); });
    return () => { alive = false; };
  }, [attemptId, router]);

  const toggleExamBm = async () => {
    if (!data) return;
    try { const r = await examApi.toggleExamBookmark(data.exam.id); setExamBm(r.data.data.bookmarked); toast.success(r.data.data.bookmarked ? (isVi ? 'Đã lưu đề' : 'Exam saved') : (isVi ? 'Đã bỏ lưu' : 'Removed')); }
    catch { toast.error(isVi ? 'Lỗi' : 'Error'); }
  };
  const toggleQBm = async (qid: number) => {
    try {
      const cur = qBm[qid];
      const r = await examApi.toggleQuestionBookmark(qid, cur?.note || undefined);
      setQBm((s) => ({ ...s, [qid]: { on: r.data.data.bookmarked, note: s[qid]?.note || '' } }));
      toast.success(r.data.data.bookmarked ? (isVi ? 'Đã lưu câu vào sổ tay' : 'Saved to notebook') : (isVi ? 'Đã bỏ lưu' : 'Removed'));
    } catch { toast.error(isVi ? 'Lỗi' : 'Error'); }
  };
  const saveQNote = async (qid: number, note: string) => {
    try { await examApi.updateQuestionBookmarkNote(qid, note); setQBm((s) => ({ ...s, [qid]: { on: true, note } })); toast.success(isVi ? 'Đã lưu ghi chú' : 'Note saved'); }
    catch { toast.error(isVi ? 'Lỗi' : 'Error'); }
  };

  if (!data) return <div className="min-h-[60vh] flex items-center justify-center text-text-muted">{isVi ? 'Đang tải…' : 'Loading…'}</div>;

  const { attempt, exam, questions, mock, chapterStats } = data;
  const thiLai = mock ? `/exam/mo-phong?course=${mock.courseCode}${mock.loai === 'PE' ? '&tab=pe' : ''}` : `/exam/${exam.id}`;
  const khongDiem = attempt.score == null;
  const score = attempt.score ?? 0;
  const max = attempt.maxScore ?? exam.totalPoints;
  const pct = max ? Math.round((score / max) * 100) : 0;
  const passed = attempt.passed === true;
  const ringCol = khongDiem ? 'var(--border-color)' : passed ? 'var(--exam-ok)' : 'var(--exam-danger)';
  const pePerQ = ((attempt.feedback?.perQuestion as { questionId: number; grade?: PeGrade; ungraded?: boolean }[]) || []);
  const feGrade = attempt.feedback as { correctCount?: number; total?: number; chuaCoDapAn?: number };

  const mins = Math.floor(attempt.timeSpentSeconds / 60);
  const secs = attempt.timeSpentSeconds % 60;

  return (
    <div className="exam-root min-h-screen" data-ml={L}>
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <button onClick={() => router.push('/exam')} className="text-sm text-text-secondary hover:text-text-primary flex items-center gap-1"><ArrowLeftIcon className="w-4 h-4" />{isVi ? 'Phòng thi' : 'Exam Room'}</button>
          <div className="flex items-center gap-2">
            {!mock && (
              <button onClick={toggleExamBm} className="exam-bm h-8 px-2.5 gap-1.5 text-xs font-semibold" data-on={examBm} title={isVi ? 'Lưu đề vào sổ tay' : 'Bookmark this exam'}>
                <BookmarkIcon className="w-4 h-4" fill={examBm ? 'currentColor' : 'none'} />{examBm ? (isVi ? 'Đã lưu' : 'Saved') : (isVi ? 'Lưu đề' : 'Save exam')}
              </button>
            )}
            <button onClick={() => setL(isVi ? 'en' : 'vi')} className="text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-[var(--border-color)] hover:border-[var(--exam-accent)]">{isVi ? 'EN' : 'VI'}</button>
          </div>
        </div>

        {/* Score card */}
        <div className="exam-card p-6 sm:p-8 mb-6 flex flex-col sm:flex-row items-center gap-6">
          <div className="exam-ring" style={{ ['--p' as string]: pct, ['--ring-col' as string]: ringCol }}>
            <div className="exam-ring-hole">
              <div className="text-3xl font-bold exam-timer" style={{ color: khongDiem ? 'var(--text-secondary)' : ringCol }}>{khongDiem ? '…' : score}</div>
              <div className="text-xs text-text-muted">{khongDiem ? (isVi ? 'chưa có điểm' : 'no score') : `/ ${max}`}</div>
            </div>
          </div>
          <div className="flex-1 text-center sm:text-left">
            <div className="flex items-center justify-center sm:justify-start gap-2 mb-2">
              {!khongDiem && <span className={`exam-badge ${passed ? 'exam-badge-pass' : 'exam-badge-fail'}`}>
                {passed ? <CheckCircleIcon className="w-4 h-4" /> : <XCircleIcon className="w-4 h-4" />}
                {passed ? (isVi ? 'ĐẠT' : 'PASSED') : (isVi ? 'CHƯA ĐẠT' : 'NOT PASSED')}
              </span>}
              {exam.code && <span className="exam-badge" style={{ background: 'var(--bg-surface)', color: 'var(--text-secondary)' }}>{exam.code}</span>}
              {mock && <span className="exam-badge exam-badge-fe">{mock.mode === 'MOCK_PRACTICE' ? (isVi ? 'Luyện' : 'Practice') : (isVi ? 'Thi' : 'Exam')}</span>}
            </div>
            <h1 className="text-xl font-bold mb-1">{tenHien(exam.title, L)}</h1>
            <div className="text-sm text-text-secondary flex items-center justify-center sm:justify-start gap-3 flex-wrap">
              <span>{isVi ? 'Điểm đạt' : 'Pass'}: ≥ {exam.passMark}</span>
              <span className="flex items-center gap-1"><ClockIcon className="w-4 h-4" />{mins}:{String(secs).padStart(2, '0')}</span>
              {exam.kind === 'FE' && feGrade.correctCount != null && <span>{feGrade.correctCount}/{feGrade.total} {isVi ? 'câu đúng' : 'correct'}</span>}
            </div>
            <button onClick={() => router.push(thiLai)} className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--exam-accent)]"><ArrowPathIcon className="w-4 h-4" />{mock ? (isVi ? 'Đề mô phỏng mới' : 'New mock paper') : (isVi ? 'Thi lại' : 'Retake')}</button>
          </div>
        </div>

        {chapterStats && chapterStats.theoChuong.length > 0 && (
          <ThongKeChuong stats={chapterStats} cloTen={mock?.cloTen ?? data.cloTen ?? {}} L={L} />
        )}

        {!!feGrade.chuaCoDapAn && (
          <div className="exam-card p-4 mb-6 text-sm text-text-secondary" role="note">
            {khongDiem
              ? (isVi ? 'Đề này chưa có đáp án nên chưa có điểm. Lựa chọn của bạn vẫn được lưu bên dưới.' : 'This paper has no answer key yet, so there is no score. Your choices are saved below.')
              : (isVi ? `${feGrade.chuaCoDapAn} câu chưa có đáp án. Điểm chỉ tính trên ${feGrade.total} câu còn lại.` : `${feGrade.chuaCoDapAn} ${feGrade.chuaCoDapAn === 1 ? 'question has' : 'questions have'} no answer key yet. Your score counts the other ${feGrade.total}.`)}
          </div>
        )}

        {!!data.soKhongKhoiPhuc && (
          <div className="exam-card p-4 mb-6 text-sm text-text-secondary" role="note">
            {isVi
              ? `Đề đã được cập nhật sau lượt thi này. Điểm giữ nguyên như lúc nộp, nhưng ${data.soKhongKhoiPhuc}/${questions.length} câu không khôi phục được lựa chọn của bạn.`
              : `This paper was updated after you took it. Your score is unchanged, but your choices could not be restored for ${data.soKhongKhoiPhuc} of ${questions.length} questions.`}
          </div>
        )}

        {/* Per-question review */}
        <div className="space-y-4">
          {questions.map((q, i) => {
            const perQ = pePerQ.find((p) => p.questionId === q.id);
            const grade = perQ?.grade;
            // Code typed in-room (Progress Test) is stored as a plain string.
            const myCode = typeof q.myAnswer === 'string' ? (q.myAnswer as string) : null;
            return (
              <div key={q.id} className="exam-card p-5">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="text-sm font-semibold text-text-secondary">{isVi ? 'Câu' : 'Question'} {i + 1} · {q.points}{isVi ? 'đ' : ' pt'}</div>
                  {q.canSave !== false && (
                    <button onClick={() => toggleQBm(q.id)} className="exam-bm h-8 px-2.5 gap-1.5 text-xs font-semibold" data-on={qBm[q.id]?.on}
                      title={qBm[q.id]?.on ? (isVi ? 'Bỏ lưu câu' : 'Remove from notebook') : (isVi ? 'Lưu câu vào sổ tay' : 'Save to notebook')}>
                      <BookmarkIcon className="w-4 h-4" fill={qBm[q.id]?.on ? 'currentColor' : 'none'} />{qBm[q.id]?.on ? (isVi ? 'Đã lưu' : 'Saved') : (isVi ? 'Lưu câu' : 'Save')}
                    </button>
                  )}
                </div>
                {q.chapter && <div className="text-[11px] text-text-muted -mt-2 mb-2">{pickLang(q.chapter.title, L)}{q.chapter.clo.length ? ` · ${q.chapter.clo.join(', ')}` : ''}</div>}
                {q.chiAnh && q.imageUrl
                  ? <AnhDePhongTo url={q.imageUrl} isVi={isVi} className="mb-3" />
                  : <><div className="text-[15px] leading-relaxed mb-3"><ExamRichContent html={q.prompt} L={L} /></div>{q.imageUrl && <QuestionImageToggle url={q.imageUrl} isVi={isVi} />}</>}

                {/* FE options */}
                {q.kind === 'MCQ' && (
                  <div className="space-y-2">
                    <TrangThaiChon q={q} isVi={isVi} />
                    {(q.options || []).map((o, oi) => {
                      const my = Array.isArray(q.myAnswer) ? (q.myAnswer as number[]) : [];
                      const isCorrect = q.correctIndexes.includes(oi);
                      const chosen = my.includes(oi);
                      const state = isCorrect && chosen ? 'correct' : chosen && !isCorrect ? 'wrong' : isCorrect ? 'missed' : undefined;
                      const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
                      return (
                        <div key={oi} className="exam-opt" data-xem="true" data-state={state}>
                          <span className="exam-opt-mark">{letters[oi]}</span>
                          <span className="pt-0.5"><ExamRichContent html={o.text} L={L} inline /></span>
                          {(chosen || isCorrect) && (
                            <span className="ml-auto shrink-0 flex flex-col items-end gap-1 text-xs font-semibold">
                              {chosen && <span className="exam-opt-nhan" data-kieu="chon">{isVi ? 'Bạn chọn' : 'Your choice'}</span>}
                              {isCorrect && <span className="exam-opt-nhan" data-kieu="dung">{isVi ? 'Đáp án đúng' : 'Correct answer'}</span>}
                            </span>
                          )}
                        </div>
                      );
                    })}
                    {q.explanation && (
                      <div className="exam-explain mt-3 text-sm">
                        <div className="font-semibold mb-1 text-[var(--exam-accent)]">{isVi ? 'Giải thích' : 'Explanation'}</div>
                        <ExamRichContent html={q.explanation} L={L} loiGiai />
                      </div>
                    )}
                  </div>
                )}

                {/* PE grade */}
                {q.kind !== 'MCQ' && grade && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <span className={`exam-badge ${grade.percent >= (exam.passMark / exam.totalPoints * 100) ? 'exam-badge-pass' : 'exam-badge-fail'}`}>{grade.score}/{grade.maxScore} · {grade.verdict}</span>
                    </div>
                    {myCode && (
                      <details>
                        <summary className="cursor-pointer text-sm font-semibold text-text-secondary">{isVi ? 'Bài làm của bạn' : 'Your submission'}</summary>
                        <pre className="exam-terminal mt-2">{myCode}</pre>
                      </details>
                    )}
                    {grade.summary && <p className="text-sm">{pickLang(grade.summary, L)}</p>}
                    {grade.criteria?.length > 0 && (
                      <div className="space-y-1.5">
                        {grade.criteria.map((c) => (
                          <div key={c.id} className="text-sm">
                            <div className="flex justify-between"><span className="font-medium">{pickLang(c.name, L)}</span><span className="exam-timer text-text-secondary">{c.score}/{c.maxScore}</span></div>
                            {c.comment && <div className="text-text-secondary text-[13px]">{pickLang(c.comment, L)}</div>}
                          </div>
                        ))}
                      </div>
                    )}
                    {grade.suggestions?.length > 0 && (
                      <div className="exam-explain text-sm">
                        <div className="font-semibold mb-1 text-[var(--exam-accent)]">{isVi ? 'Gợi ý cải thiện' : 'Suggestions'}</div>
                        <ul className="list-disc pl-5 space-y-1">{grade.suggestions.map((s, si) => <li key={si}>{pickLang(s, L)}</li>)}</ul>
                      </div>
                    )}
                    {grade.transcript && (<div><div className="text-xs text-text-muted mb-1">{isVi ? 'Bản ghi giọng nói' : 'Transcript'}</div><p className="text-sm text-text-secondary italic">“{grade.transcript}”</p></div>)}
                    {q.sampleSolution && (
                      <details className="mt-2">
                        <summary className="cursor-pointer text-sm font-semibold text-[var(--exam-accent)]">{isVi ? 'Xem đáp án mẫu' : 'Show reference solution'}</summary>
                        <pre className="exam-terminal mt-2">{giaiMaThucThe(q.sampleSolution)}</pre>
                      </details>
                    )}
                    {q.expectedOutput && (
                      <details className="mt-1">
                        <summary className="cursor-pointer text-sm font-semibold text-text-secondary">{isVi ? 'Kết quả mong đợi' : 'Expected output'}</summary>
                        <pre className="exam-terminal mt-2">{q.expectedOutput}</pre>
                      </details>
                    )}
                  </div>
                )}

                {q.kind !== 'MCQ' && !grade && (
                  <div className="space-y-2">
                    <p className="text-sm text-text-muted">
                      {perQ?.ungraded
                        ? (isVi
                          ? 'AI không chấm được câu này lúc bạn nộp, nên câu này KHÔNG bị tính vào điểm (không trừ điểm của bạn). Thi lại để được chấm.'
                          : 'AI could not grade this question when you submitted, so it was left OUT of the score (you were not penalised). Retake to get it graded.')
                        : (isVi ? 'Chưa có bài chấm cho câu này.' : 'No grade for this question.')}
                    </p>
                    {myCode && <pre className="exam-terminal">{myCode}</pre>}
                    {q.sampleSolution && (
                      <details>
                        <summary className="cursor-pointer text-sm font-semibold text-[var(--exam-accent)]">{isVi ? 'Xem đáp án mẫu' : 'Show reference solution'}</summary>
                        <pre className="exam-terminal mt-2">{giaiMaThucThe(q.sampleSolution)}</pre>
                      </details>
                    )}
                  </div>
                )}

                {/* Personal note — appears once the question is saved */}
                {qBm[q.id]?.on && <NoteEditor qid={q.id} initial={qBm[q.id]?.note || ''} isVi={isVi} onSave={saveQNote} />}

                {q.canSave !== false && <ExamQuestionComments questionId={q.id} vi={isVi} />}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// Một dòng nói rõ tình trạng của câu khi không có lựa chọn nào để đánh dấu, hoặc khi đề đã đổi.
function TrangThaiChon({ q, isVi }: { q: ReviewQuestion; isVi: boolean }) {
  const chon = Array.isArray(q.myAnswer) ? q.myAnswer.length : 0;
  const cau = q.khongKhoiPhuc
    ? (isVi ? 'Đề đã được cập nhật sau lượt thi này, không khôi phục được lựa chọn của bạn ở câu này.' : 'This question was updated after your attempt, so your choice cannot be restored.')
    : q.banCu
      ? (isVi ? 'Câu này đã được sửa sau lượt thi. Đây là bản bạn đã làm.' : 'This question has been edited since. This is the version you answered.')
      : q.suaDapAn && chon
        ? (isVi ? 'Đáp án của câu này đã được sửa sau lượt thi; điểm của lượt này tính theo đáp án cũ.' : 'The answer key was corrected after your attempt; this attempt was scored with the old key.')
        : !q.correctIndexes.length ? (isVi ? 'Câu này chưa có đáp án.' : 'This question has no answer key yet.')
        : !chon ? (isVi ? 'Bạn bỏ trống câu này.' : 'You left this question blank.') : null;
  return cau ? <p className="text-[13px] text-text-secondary mb-1">{cau}</p> : null;
}

// Thống kê theo chương / CLO (lượt FE) — chương yếu nhất lên đầu để biết ôn gì trước.
function ThongKeChuong({ stats, cloTen, L }: { stats: { theoChuong: ThongKeMuc[]; theoClo: ThongKeMuc[] }; cloTen: Record<string, string>; L: 'en' | 'vi' }) {
  const isVi = L === 'vi';
  const mau = (p: number) => (p >= 70 ? 'var(--exam-ok)' : p >= 40 ? 'var(--exam-warn)' : 'var(--exam-danger)');
  const Dong = ({ m, ten }: { m: ThongKeMuc; ten: string }) => (
    <div>
      <div className="flex justify-between gap-3 text-[13px]"><span className="truncate">{ten}</span><span className="tabular-nums text-text-secondary shrink-0">{m.dung}/{m.tong} · {m.tiLe}%</span></div>
      <div className="h-1.5 rounded-full mt-1 overflow-hidden" style={{ background: 'var(--bg-surface)' }}><div className="h-full rounded-full" style={{ width: `${m.tiLe}%`, background: mau(m.tiLe) }} /></div>
    </div>
  );
  return (
    <div className="exam-card p-5 mb-6 grid sm:grid-cols-2 gap-5">
      <div>
        <div className="font-semibold mb-3">{isVi ? 'Theo chương' : 'By chapter'}</div>
        <div className="space-y-2.5">{[...stats.theoChuong].sort((a, b) => a.tiLe - b.tiLe).map((m) => <Dong key={m.khoa} m={m} ten={pickLang(m.ten, L)} />)}</div>
      </div>
      {stats.theoClo.length > 0 && (
        <div>
          <div className="font-semibold mb-3">{isVi ? 'Theo CLO' : 'By CLO'}</div>
          <div className="space-y-2.5">{stats.theoClo.map((m) => <Dong key={m.khoa} m={m} ten={`${m.khoa}${cloTen[m.khoa] ? ` — ${pickLang(cloTen[m.khoa], L)}` : ''}`} />)}</div>
        </div>
      )}
    </div>
  );
}

// The original question scan, collapsed by default — the prompt above already
// has everything transcribed, so showing both at once is redundant clutter.
function QuestionImageToggle({ url, isVi }: { url: string; isVi: boolean }) {
  const [show, setShow] = useState(false);
  return (
    <div className="mb-3">
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-[var(--border-color)] hover:border-[var(--exam-accent)] text-text-secondary"
      >
        {show ? <EyeOffIcon className="w-3.5 h-3.5" /> : <EyeIcon className="w-3.5 h-3.5" />}
        {show ? (isVi ? 'Ẩn ảnh đề gốc' : 'Hide original image') : (isVi ? 'Xem ảnh đề gốc' : 'Show original image')}
      </button>
      {show && <AnhDePhongTo url={url} isVi={isVi} className="mt-2.5" />}
    </div>
  );
}

// Small inline note editor for a saved question; only offers "Save" when dirty.
function NoteEditor({ qid, initial, isVi, onSave }: { qid: number; initial: string; isVi: boolean; onSave: (qid: number, note: string) => void }) {
  const [note, setNote] = useState(initial);
  useEffect(() => { setNote(initial); }, [initial]);
  const dirty = note.trim() !== initial.trim();
  return (
    <div className="flex items-end gap-2 mt-3">
      <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={1}
        placeholder={isVi ? 'Ghi chú ôn tập (vì sao khó nhớ…)' : 'Revision note (why it was tricky…)'}
        className="exam-note flex-1" />
      {dirty && <button onClick={() => onSave(qid, note)} className="px-3 py-1.5 rounded-lg text-white text-xs font-semibold shrink-0" style={{ background: 'linear-gradient(135deg, var(--exam-accent), var(--exam-accent-2))' }}>{isVi ? 'Lưu ghi chú' : 'Save note'}</button>}
    </div>
  );
}
