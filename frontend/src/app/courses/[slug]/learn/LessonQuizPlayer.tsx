'use client';

import { Fragment, useCallback, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { useBaoKhi } from '@/components/cuongmini/gan/useBaoKhi';
import { CheckCircle, XCircle, Clock, Play, RotateCcw, Trophy, Lightbulb } from 'lucide-react';
import { CodeBlock } from '@/components/social/CodeBlock';
import { pickLang } from '@/lib/utils';
import { coursesApi } from '@/lib/api';
import { CHU_QUIZ } from './chuQuiz';
import { chuPhuongAn, correctSet, hatGiongMoi, laDung, phimChonPhuongAn, thuTuHienThi, type QuizQuestion, type QuizQuestionType } from './quizLogic';
import { lietKeChu } from '@/lib/phongThi/lietKe';

export type { QuizQuestion, QuizQuestionType };
export interface QuizData {
  timeLimitSeconds: number;
  questions: QuizQuestion[];
}

// Legacy questions sometimes stored code with escaped "\n" — show them as real
// newlines so multi-line prompts read correctly.
function unescapeText(s: string): string {
  return (s || '').replace(/\\r\\n/g, '\n').replace(/\\n/g, '\n').replace(/\\t/g, '  ');
}

/** Chữ của đề: đoạn giữa hai dấu ` là mã; mã có sẵn dấu ` thì bọc bằng hai dấu `` (như Markdown). Dấu ` lẻ thì giữ nguyên. */
function ChuCoMa({ chu }: { chu: string }) {
  return (
    <>
      {chu.split(/(``[^\n]+?``|`[^`\n]+`)/).map((d, i) =>
        d.length > 2 && d.startsWith('`') && d.endsWith('`')
          ? <code key={i} className="rounded border border-darkborder bg-darkbg px-1 py-0.5 font-mono text-[0.9em] text-text-primary [overflow-wrap:anywhere]">{d.startsWith('``') ? d.slice(2, -2).trim() : d.slice(1, -1)}</code>
          : <Fragment key={i}>{d}</Fragment>)}
    </>
  );
}

function TimeBox({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-col items-center">
      <div className="px-3 py-2 rounded-lg bg-darkbg border border-darkborder font-mono text-2xl font-bold text-text-primary tabular-nums min-w-[48px] text-center">
        {String(value).padStart(2, '0')}
      </div>
      <span className="text-[10px] text-text-muted mt-1 uppercase tracking-wide">{label}</span>
    </div>
  );
}

/**
 * Quiz player — starts on a cover screen; the countdown runs only after "Start"
 * (22/12/2026). Multiple choice (one answer ⇒ radios, several ⇒ checkboxes) is
 * graded on submit / when time runs out; essays are self-assessed against the
 * model answer. Options are shuffled per attempt (quizLogic.ts) but every answer
 * is stored by its ORIGINAL index, so grading, review and data stay in step.
 * The student can retake freely. With `luuLuotCho` (signed-in, real lesson) start and submit are also recorded on the
 * server: the lesson tutor only gets the answer key once the latest attempt is submitted. A failed call never blocks the quiz.
 */
export default function LessonQuizPlayer({
  quiz,
  onSubmitted,
  locale = 'en',
  luuLuotCho,
}: {
  quiz: QuizData;
  onSubmitted?: () => void;
  locale?: 'en' | 'vi';
  /** Mã bài để máy chủ ghi lượt làm; bỏ trống ⇒ không ghi (khách, bản xem thử). */
  luuLuotCho?: number;
}) {
  const t = CHU_QUIZ[locale];
  const goc = useId();
  const questions = useMemo(() => (Array.isArray(quiz?.questions) ? quiz.questions : []), [quiz]);
  const mcQuestions = useMemo(() => questions.filter((q) => q.type !== 'ESSAY'), [questions]);
  const essayCount = questions.length - mcQuestions.length;
  const mcTotalPoints = useMemo(() => mcQuestions.reduce((s, q) => s + (Number(q.points) || 0), 0), [mcQuestions]);
  const gioiHan = Math.max(0, Number(quiz?.timeLimitSeconds) || 0);

  const [mcAnswers, setMcAnswers] = useState<Record<string, number[]>>({});
  const [essayAnswers, setEssayAnswers] = useState<Record<string, string>>({});
  /** Hạt giống thứ tự đáp án của lượt này; null = chưa bấm Bắt đầu. */
  const [hatGiong, setHatGiong] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [remaining, setRemaining] = useState(gioiHan);
  const submittedRef = useRef(false);
  const ketQuaRef = useRef<HTMLDivElement>(null);
  const cauDauRef = useRef<HTMLDivElement>(null);
  const thuTu = useMemo(
    () => new Map(questions.map((q) => [q.id, hatGiong === null ? [] : thuTuHienThi(q, hatGiong)])),
    [questions, hatGiong],
  );

  /** Nộp phải tới máy chủ SAU bắt đầu — nối đuôi, không thì "bắt đầu" tới trễ sẽ mở lại lượt vừa nộp. */
  const ghiRef = useRef<Promise<unknown>>(Promise.resolve());
  const ghi = useCallback((viec: () => Promise<unknown>) => {
    if (!luuLuotCho) return;
    ghiRef.current = ghiRef.current.then(viec).catch(() => viec()).catch(() => undefined); // mạng chập chờn: thử lại một lần
  }, [luuLuotCho]);

  const submit = useCallback(() => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    setSubmitted(true);
    if (luuLuotCho) ghi(async () => {
      const r = await coursesApi.submitLessonQuiz(luuLuotCho, mcAnswers);
      // Quiz này là phần cuối cùng còn thiếu ⇒ máy chủ vừa cấp chứng nhận, trang học hỏi lại để hiện băng chúc mừng.
      if ((r.data as { data?: { certificateNumber?: string } })?.data?.certificateNumber) window.dispatchEvent(new Event('ct:chung-nhan'));
    });
    onSubmitted?.();
  }, [onSubmitted, ghi, luuLuotCho, mcAnswers]);
  const submitRef = useRef(submit);
  submitRef.current = submit;

  const batDau = () => {
    if (luuLuotCho) ghi(() => coursesApi.startLessonQuiz(luuLuotCho));
    submittedRef.current = false;
    setMcAnswers({});
    setEssayAnswers({});
    setSubmitted(false);
    setRemaining(gioiHan);
    setHatGiong((cu) => hatGiongMoi(questions, cu));
  };

  // Đồng hồ tính theo MỐC hết giờ: thẻ chạy nền bị trình duyệt bóp nhịp thì quay lại vẫn đúng giờ thật.
  const dangLam = hatGiong !== null && !submitted;
  useEffect(() => {
    if (!dangLam) return;
    cauDauRef.current?.focus({ preventScroll: true });
    if (gioiHan <= 0) return;
    const het = Date.now() + gioiHan * 1000;
    const nhip = window.setInterval(() => {
      const con = Math.max(0, Math.ceil((het - Date.now()) / 1000));
      setRemaining(con);
      if (con === 0) { window.clearInterval(nhip); submitRef.current(); }
    }, 500);
    return () => window.clearInterval(nhip);
  }, [dangLam, hatGiong, gioiHan]);

  // Nộp xong đưa người học tới ĐIỂM: nút Nộp ở cuối trang, kết quả ở đầu.
  useEffect(() => {
    if (!submitted) return;
    const el = ketQuaRef.current;
    const giam = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    el?.focus({ preventScroll: true });
    el?.scrollIntoView({ behavior: giam ? 'auto' : 'smooth', block: 'center' });
  }, [submitted]);

  const score = submitted ? mcQuestions.reduce((s, q) => s + (laDung(q, mcAnswers[q.id] ?? []) ? (Number(q.points) || 0) : 0), 0) : 0;
  const correctCount = mcQuestions.filter((q) => laDung(q, mcAnswers[q.id] ?? [])).length;
  useBaoKhi(submitted, 'xong', mcQuestions.length ? { diem: correctCount / mcQuestions.length } : undefined);

  const chon = (qid: string, oi: number, nhieu: boolean) =>
    setMcAnswers((a) => {
      const cur = a[qid] || [];
      const next = !nhieu ? [oi] : cur.includes(oi) ? cur.filter((x) => x !== oi) : [...cur, oi];
      return { ...a, [qid]: next };
    });

  /** Phím A–D: chọn cho câu đang có tiêu điểm; vừa bắt đầu (chưa vào câu nào) thì tính cho câu trắc nghiệm đầu tiên chưa trả lời. */
  const bamPhim = (e: KeyboardEvent<HTMLDivElement>) => {
    const o = e.target as HTMLElement;
    if (submitted || o.tagName === 'TEXTAREA' || (o instanceof HTMLInputElement && !/^(radio|checkbox)$/.test(o.type))) return;
    const trong = o.closest<HTMLElement>('[data-cau]')?.dataset.cau;
    const i = trong !== undefined ? Number(trong) : questions.findIndex((x) => x.type !== 'ESSAY' && !mcAnswers[x.id]?.length);
    const q = questions[i];
    if (!q || q.type === 'ESSAY') return;
    const oi = phimChonPhuongAn(e, thuTu.get(q.id) ?? []);
    if (oi === null) return;
    e.preventDefault();
    chon(q.id, oi, correctSet(q).size > 1);
    e.currentTarget.querySelector<HTMLInputElement>(`[data-cau="${i}"] input[data-goc="${oi}"]`)?.focus();
  };

  const answeredCount =
    mcQuestions.filter((q) => (mcAnswers[q.id]?.length ?? 0) > 0).length +
    questions.filter((q) => q.type === 'ESSAY' && (essayAnswers[q.id]?.trim() ?? '') !== '').length;

  if (questions.length === 0) {
    return <div className="rounded-2xl border border-darkborder bg-darkcard p-6 text-text-muted text-sm">{t.trong}</div>;
  }

  return (
    <div className="rounded-2xl border border-darkborder bg-darkcard overflow-hidden">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 p-5 border-b border-darkborder/50 flex-wrap">
        <div>
          <h2 className="text-xl font-heading font-bold text-text-primary">{t.tieuDe}</h2>
          <p className="text-sm text-text-muted mt-1">{t.tomTat(questions.length, mcQuestions.length, essayCount, mcTotalPoints)}</p>
        </div>
        {dangLam && gioiHan > 0 && (
          <div className="flex items-center gap-2" role="timer" aria-label={t.conLai}>
            <Clock className="w-4 h-4 text-neon-violet" aria-hidden />
            <TimeBox label={t.gio} value={Math.floor(remaining / 3600)} />
            <span className="text-text-muted text-xl" aria-hidden>:</span>
            <TimeBox label={t.phut} value={Math.floor((remaining % 3600) / 60)} />
            <span className="text-text-muted text-xl" aria-hidden>:</span>
            <TimeBox label={t.giay} value={remaining % 60} />
          </div>
        )}
      </div>

      {/* Chưa bắt đầu */}
      {hatGiong === null && (
        <div className="p-6 text-center">
          <p className="text-sm text-text-secondary">{gioiHan > 0 ? t.gioiHan(Math.max(1, Math.round(gioiHan / 60))) : t.khongGioiHan}</p>
          <p className="mt-1 text-sm text-text-muted">{t.lamLaiTuDo}</p>
          <button type="button" onClick={batDau} className="mt-5 inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-neon-indigo to-neon-violet text-white font-medium text-sm hover:opacity-90">
            <Play className="w-4 h-4" aria-hidden /> {t.batDau}
          </button>
        </div>
      )}

      {/* Result banner */}
      {submitted && (
        <div ref={ketQuaRef} tabIndex={-1} role="status" className="m-5 mb-0 rounded-xl border border-green-500/30 bg-green-500/10 p-4 flex items-center gap-3 flex-wrap focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-violet/50">
          <Trophy className="w-6 h-6 text-yellow-400 shrink-0" aria-hidden />
          <div>
            <p className="text-sm font-semibold text-text-primary">{t.ketQua(score, mcTotalPoints)}</p>
            <p className="text-xs text-text-secondary">
              {[t.dungCau(correctCount, mcQuestions.length), gioiHan > 0 && remaining <= 0 ? t.hetGio : '', essayCount > 0 ? t.tuDoiChieu(essayCount) : ''].filter(Boolean).join(' · ')}
            </p>
          </div>
          <button type="button" onClick={batDau} className="ml-auto inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm bg-neon-violet/15 text-neon-violet hover:bg-neon-violet/25">
            <RotateCcw className="w-4 h-4" aria-hidden /> {t.lamLai}
          </button>
        </div>
      )}

      {/* Questions */}
      {hatGiong !== null && (
        <div ref={cauDauRef} tabIndex={-1} onKeyDown={bamPhim} className="p-5 space-y-6 focus:outline-none">
          {questions.map((q, idx) => {
            const isEssay = q.type === 'ESSAY';
            const correct = correctSet(q);
            const nhieu = correct.size > 1;
            const daChon = mcAnswers[q.id] ?? [];
            const mcCorrect = !isEssay && laDung(q, daChon);
            const idDe = `${goc}-${idx}`;
            return (
              <div key={q.id} data-cau={idx} className="border-b border-darkborder/20 pb-5 last:border-0 last:pb-0">
                <div className="flex gap-3">
                  <span className="text-text-muted font-semibold shrink-0">{idx + 1}.</span>
                  <div className="flex-1 min-w-0">
                    <span className={`mb-2 inline-block text-[11px] px-2 py-0.5 rounded-full font-semibold ${isEssay ? 'bg-amber-500/15 text-amber-300' : 'bg-neon-violet/15 text-neon-violet'}`}>
                      {isEssay ? t.tuLuan : nhieu ? t.chonNhieu : t.chonMot}
                    </span>
                    <p id={idDe} className="text-text-primary font-medium mb-3 whitespace-pre-wrap"><ChuCoMa chu={lietKeChu(unescapeText(pickLang(q.question, locale)))} /></p>

                    {q.code?.trim() && (
                      <div className="mb-3">
                        <CodeBlock code={unescapeText(q.code)} language={q.codeLang || 'javascript'} showLineNumbers={false} />
                      </div>
                    )}

                    {isEssay ? (
                      <div className="space-y-3">
                        <textarea
                          value={essayAnswers[q.id] || ''}
                          onChange={(e) => setEssayAnswers((a) => ({ ...a, [q.id]: e.target.value }))}
                          disabled={submitted}
                          rows={4}
                          aria-labelledby={idDe}
                          placeholder={t.nhapTraLoi}
                          className="w-full px-4 py-2.5 rounded-xl bg-darkbg border border-darkborder text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-neon-violet/50 resize-y disabled:opacity-70"
                        />
                        {submitted && q.sampleAnswer?.trim() && (
                          <div className="rounded-xl border border-green-500/30 bg-green-500/5 p-3">
                            <p className="text-xs font-semibold text-green-400 mb-1">{t.dapAnMau}</p>
                            <p className="text-sm text-text-secondary whitespace-pre-wrap"><ChuCoMa chu={lietKeChu(unescapeText(pickLang(q.sampleAnswer, locale)))} /></p>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-2" role={nhieu ? 'group' : 'radiogroup'} aria-labelledby={idDe}>
                        {(thuTu.get(q.id) ?? []).map((oi, viTri) => {
                          const picked = daChon.includes(oi);
                          const isCorrect = correct.has(oi);
                          let cls = 'border-darkborder hover:border-neon-violet/40';
                          if (submitted) {
                            if (isCorrect) cls = 'border-green-500/60 bg-green-500/10';
                            else if (picked) cls = 'border-red-500/60 bg-red-500/10';
                            else cls = 'border-darkborder opacity-70';
                          } else if (picked) {
                            cls = 'border-neon-violet/60 bg-neon-violet/10';
                          }
                          return (
                            <label key={oi} className={`flex items-center gap-3 px-4 py-2.5 rounded-xl border transition-colors ${submitted ? '' : 'cursor-pointer'} ${cls}`}>
                              <input
                                type={nhieu ? 'checkbox' : 'radio'}
                                name={idDe}
                                data-goc={oi}
                                checked={picked}
                                disabled={submitted}
                                onChange={() => chon(q.id, oi, nhieu)}
                                className="accent-neon-violet shrink-0 w-4 h-4"
                              />
                              <span className="text-sm font-semibold text-text-primary shrink-0">{chuPhuongAn(viTri)}.{' '}</span>
                              <span className="text-sm text-text-secondary flex-1 min-w-0 whitespace-pre-line"><ChuCoMa chu={lietKeChu(pickLang(q.options[oi], locale))} /></span>
                              {submitted && isCorrect && <CheckCircle className="w-4 h-4 text-green-400 shrink-0" aria-label={t.dapAnDung} />}
                              {submitted && picked && !isCorrect && <XCircle className="w-4 h-4 text-red-400 shrink-0" aria-label={t.banChon} />}
                            </label>
                          );
                        })}
                      </div>
                    )}

                    {/* After submit: per-question verdict + explanation */}
                    {submitted && !isEssay && (
                      <p className={`mt-2 text-sm font-semibold ${mcCorrect ? 'text-green-400' : 'text-red-400'}`}>
                        {mcCorrect ? t.chinhXac : daChon.length === 0 ? t.chuaTraLoi : t.chuaDung}
                      </p>
                    )}
                    {submitted && q.explanation?.trim() && (
                      <div className="mt-2 flex items-start gap-2 rounded-xl border border-neon-cyan/25 bg-neon-cyan/5 p-3">
                        <Lightbulb className="w-4 h-4 text-neon-cyan shrink-0 mt-0.5" aria-hidden />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-neon-cyan mb-0.5">{t.giaiThich}</p>
                          <p className="text-sm text-text-secondary whitespace-pre-wrap"><ChuCoMa chu={lietKeChu(unescapeText(pickLang(q.explanation, locale)))} /></p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Submit */}
      {dangLam && (
        <div className="p-5 border-t border-darkborder/50 flex items-center justify-between gap-4">
          <p className="text-xs text-text-muted">{t.daTraLoi(answeredCount, questions.length)}</p>
          <button type="button" onClick={submit} className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-neon-indigo to-neon-violet text-white font-medium text-sm hover:opacity-90">
            {t.nopBai}
          </button>
        </div>
      )}
    </div>
  );
}
