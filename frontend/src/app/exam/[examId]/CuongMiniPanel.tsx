'use client';

// CuongMini — AI đồng hành khi thi (Pro only). Nút nổi mở panel trượt từ phải:
// 3 gợi ý dựng sẵn + chat tự do về ĐÚNG câu đang thi + nút "Hiện đáp án".
// 18/10/2026: rambo tắt mặc định — model chính đi modelapi (gpt-6-sol), lùi sang cổng chính hãng rồi gpt-6-sol
// (modelapi.vn) nếu rambo lỗi; có công tắc chọn tay. Reset chat mỗi khi đổi câu
// (key={questionId} ở component cha).

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Loader2, Send, X, Eye, BookOpen } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { examApi } from '@/lib/api';
import type { LuotHoi } from '@/lib/phongThi/api';
import { pickLang, giaiMaThucThe } from '@/lib/utils';
import { cauQuaNhieu, docSseGiaSu, laQuaNhieuCau } from '@/lib/docSseGiaSu';
import DangSoanCau from '@/components/academy/giaSu/DangSoanCau';
import { lietKeMarkdown } from '@/lib/phongThi/lietKe';
import ChatMarkdown from '@/components/chat/ChatMarkdown';
import ExamRichContent from '../ExamRichContent';
import { CuongMiniRobot } from '@/components/cuongmini/CuongMiniRobot';

type Mode =
  | 'how_to_solve' | 'how_to_remember' | 'knowledge'
  | 'why_others_wrong' | 'similar_example' | 'common_mistakes' | 'summary_rule'
  | 'translate' | 'hint'
  | 'free_qa';
export type CheDoCuongMini = Mode;
type Provider = 'opus' | 'sol';

interface Turn {
  role: 'user' | 'assistant';
  content: string;
  streaming?: boolean;
  /** Đang xếp hàng sau câu trước. */
  cho?: boolean;
  cached?: boolean;
  /** Nút đã bấm để có câu trả lời này. */
  nhan?: string;
  /** Giờ hỏi, với lượt lấy từ lịch sử trên máy chủ. */
  luc?: string;
}
export type NgonTraLoi = 'vi' | 'en';
const KHOA_NGON = 'pt-ai-ngon';
export const nhanCheDo = (mode: string, isVi: boolean) => { const x = QUICK.find((y) => y.mode === mode); return x ? (isVi ? x.label : x.en) : null; };

/** Các câu hỏi dựng sẵn; phòng ôn hiện thành hàng nút dưới câu. */
export const QUICK: { mode: Mode; label: string; en: string }[] = [
  { mode: 'hint', label: 'Gợi ý, chưa lộ đáp án', en: 'Hint, without the answer' },
  { mode: 'translate', label: 'Dịch đề và từ khoá', en: 'Translate and key words' },
  { mode: 'how_to_solve', label: 'Câu này làm như nào?', en: 'How do I solve this?' },
  { mode: 'how_to_remember', label: 'Câu này nhớ như nào?', en: 'How do I remember this?' },
  { mode: 'knowledge', label: 'Câu này kiến thức là gì?', en: 'What does this test?' },
  { mode: 'why_others_wrong', label: 'Vì sao các đáp án khác sai?', en: 'Why are the other options wrong?' },
  { mode: 'similar_example', label: 'Cho ví dụ tương tự để luyện thêm', en: 'Give me a similar example' },
  { mode: 'common_mistakes', label: 'Lỗi hay gặp khi làm câu này?', en: 'Common mistakes here?' },
  { mode: 'summary_rule', label: 'Tóm tắt công thức/quy tắc liên quan', en: 'Sum up the rule or formula' },
];

function getToken(): string {
  if (typeof document === 'undefined') return '';
  const m = document.cookie.match(/(?:^|;)\s*backend_token=([^;]*)/);
  return m ? decodeURIComponent(m[1]) : '';
}

const toMsg = (t: Turn) => ({ role: t.role, content: t.content });

export default function CuongMiniPanel({ examId, attemptId, questionId, questionLabel, isVi, mo, datMo, hoiNgay, nhung, lichSu, khiXong, khiXoa, anDapAn }: {
  examId: number;
  attemptId: number;
  questionId: number;
  questionLabel: string; // "Câu 5"
  isVi: boolean;
  /** Truyền cả hai thì nơi gọi tự đặt nút mở (phòng thi mới); không truyền thì panel tự có nút nổi. */
  mo?: boolean;
  datMo?: (v: boolean) => void;
  /** Mở kèm một câu hỏi: đổi `lan` là hỏi ngay. */
  hoiNgay?: { mode: Mode; cau?: string; lan: number } | null;
  /** Nằm trong cột phải của phòng ôn, không phải ngăn kéo phủ lên trang. */
  nhung?: boolean;
  /** Các lượt đã hỏi về câu này, lấy từ máy chủ. */
  lichSu?: LuotHoi[];
  khiXong?: () => void;
  khiXoa?: () => Promise<void>;
  /** Trang đã có nút hiện đáp án riêng. */
  anDapAn?: boolean;
}) {
  const [tuMo, setTuMo] = useState(false);
  const open = mo ?? tuMo;
  const setOpen = datMo ?? setTuMo;
  const [turns, setTurns] = useState<Turn[]>(() => (lichSu ?? []).flatMap((x) => [...(x.hoi ? [{ role: 'user' as const, content: x.hoi, luc: x.luc }] : []), { role: 'assistant' as const, content: x.tra, nhan: nhanCheDo(x.mode, isVi) ?? undefined, luc: x.hoi ? undefined : x.luc }]));
  const [ngon, setNgon] = useState<NgonTraLoi>('vi');
  useEffect(() => { try { if (localStorage.getItem(KHOA_NGON) === 'en') setNgon('en'); } catch { /* chế độ riêng tư */ } }, []);
  const doiNgon = (x: NgonTraLoi) => { setNgon(x); try { localStorage.setItem(KHOA_NGON, x); } catch { /* bỏ qua */ } };
  const [question, setQuestion] = useState('');
  const [asking, setAsking] = useState(false);
  // undefined = tự động (rambo/Opus trước, lùi sang Sol nếu rambo lỗi/chậm).
  const [provider, setProvider] = useState<Provider | undefined>(undefined);
  const [reveal, setReveal] = useState<{
    kind: string; correctIndexes: number[]; explanation: string | null;
    sampleSolution: string | null; expectedOutput: string | null;
    rubric: { criterion?: string; maxScore?: number }[] | null;
  } | null>(null);
  const [revealArmed, setRevealArmed] = useState(false);
  // undefined = chưa tải; null = câu này chưa được gán chương (ẩn thẻ).
  const [relatedLesson, setRelatedLesson] = useState<{ sectionTitle: string; courseTitle: string; lessonTitle: string; url: string } | null | undefined>(undefined);
  const endRef = useRef<HTMLDivElement>(null);
  const dangHoi = useRef<AbortController | null>(null);
  // Đổi câu là khung này bị gỡ và câu trả lời không còn chỗ hiện ⇒ dừng luôn, trả làn cho câu sau.
  useEffect(() => () => dangHoi.current?.abort(), []);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, [turns, asking]);

  // Tải link bài học liên quan đúng 1 lần khi panel mở lần đầu cho câu này —
  // tra DB thẳng (ExamQuestion.sectionId), không gọi AI, không cần đợi.
  useEffect(() => {
    if (!open || relatedLesson !== undefined) return;
    examApi.aiRelatedLesson(attemptId, questionId)
      .then((r) => setRelatedLesson(r.data.data))
      .catch(() => setRelatedLesson(null));
  }, [open, relatedLesson, attemptId, questionId]);

  const patch = (i: number, upd: Partial<Turn>) => setTurns((t) => t.map((x, idx) => (idx === i ? { ...x, ...upd } : x)));

  const runStream = useCallback(async (aIdx: number, mode: Mode, q: string, history: Turn[], signal: AbortSignal) => {
    const res = await fetch(`/api/v1/exams/attempts/${attemptId}/ai/ask-stream`, {
      method: 'POST',
      signal,
      headers: { 'Content-Type': 'application/json', ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}) },
      body: JSON.stringify({ questionId, mode, question: q, history: history.map(toMsg), provider, lang: ngon }),
    });
    const kq = await docSseGiaSu(res, { onChu: (acc) => patch(aIdx, { content: acc, cho: false }), onCho: (cho) => patch(aIdx, { cho }) });
    patch(aIdx, { content: kq.answer, streaming: false, cho: false, cached: kq.cached });
  }, [attemptId, questionId, provider, ngon]);

  const ask = useCallback(async (mode: Mode, text?: string) => {
    const q = (text || '').trim();
    if (mode === 'free_qa' && !q) return;
    if (asking) return;
    setAsking(true);
    const history = turns.filter((t) => !t.streaming);
    const showUser = mode === 'free_qa';
    const nhan = QUICK.find((x) => x.mode === mode);
    if (showUser) setQuestion('');
    const aIdx = history.length + (showUser ? 1 : 0);
    setTurns((t) => {
      const base = showUser ? [...t, { role: 'user' as const, content: q }] : [...t];
      return [...base, { role: 'assistant' as const, content: '', streaming: true, nhan: nhan ? (isVi ? nhan.label : nhan.en) : undefined }];
    });
    const goLuot = () => { setTurns((t) => t.slice(0, showUser ? -2 : -1)); if (showUser) setQuestion((cu) => (cu.trim() ? cu : q)); };
    const dung = new AbortController(); dangHoi.current = dung;
    try {
      await runStream(aIdx, mode, q, history, dung.signal);
      khiXong?.();
    } catch (loi) {
      if (dung.signal.aborted) { goLuot(); return; }
      if (laQuaNhieuCau(loi)) { goLuot(); toast.error(cauQuaNhieu(loi, isVi ? 'vi' : 'en')); return; }
      try {
        const r = await examApi.aiAsk(attemptId, { questionId, mode, question: q, history: history.map(toMsg), provider, lang: ngon });
        patch(aIdx, { content: r.data.data.answer, streaming: false, cached: r.data.data.cached });
        khiXong?.();
      } catch (e: unknown) {
        const status = (e as { response?: { status?: number } })?.response?.status;
        goLuot();
        const ma = (e as { response?: { data?: { code?: string } } })?.response?.data?.code;
        toast.error(ma === 'DE_DANG_THI' ? (isVi ? 'Bạn đang thi tính giờ đề có câu này. Nộp bài xong là hỏi được.' : 'You have a timed attempt with this question. Submit it first.') : status === 403 ? (isVi ? 'Hỏi CuongMini là tính năng Pro.' : 'Asking CuongMini is a Pro feature.') : (isVi ? 'CuongMini chưa trả lời được. Thử lại nhé.' : 'CuongMini could not answer. Please try again.'));
      }
    } finally { setAsking(false); }
  }, [asking, turns, runStream, attemptId, questionId, provider, isVi, ngon, khiXong]);

  const daHoi = useRef(0);
  useEffect(() => {
    if (!hoiNgay || hoiNgay.lan === daHoi.current) return;
    daHoi.current = hoiNgay.lan;
    void ask(hoiNgay.mode, hoiNgay.cau);
  }, [hoiNgay, ask]);

  const doReveal = useCallback(async () => {
    try {
      const r = await examApi.aiReveal(attemptId, questionId);
      setReveal(r.data.data);
    } catch (e: unknown) {
      const status = (e as { response?: { status?: number } })?.response?.status;
      toast.error(status === 403 ? (isVi ? 'CuongMini là tính năng Pro.' : 'CuongMini is a Pro feature.') : (isVi ? 'Chưa lấy được đáp án.' : 'Could not load the answer.'));
    }
  }, [attemptId, questionId, isVi]);

  return (
    <>
      {!datMo && !nhung && <button type="button" onClick={() => setOpen(true)}
        className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full px-4 py-3 font-semibold shadow-lg transition-transform active:scale-95"
        style={{ background: 'var(--text-primary)', color: 'var(--bg-card)' }}
        aria-label={isVi ? 'Hỏi CuongMini' : 'Ask CuongMini'}>
        <CuongMiniRobot size={26} tinh /> {isVi ? 'Hỏi CuongMini' : 'Ask CuongMini'}
      </button>}

      {(open || nhung) && (
        <div className={nhung ? 'flex h-full min-h-0 flex-col' : 'fixed inset-0 z-[95] flex justify-end'}>
          {!nhung && <button type="button" aria-label={isVi ? 'Đóng' : 'Close'} className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />}
          <div className={nhung ? 'flex min-h-0 flex-1 flex-col' : 'relative flex h-full w-full max-w-md flex-col shadow-2xl'}
            style={{ background: nhung ? 'transparent' : 'var(--bg-card)', color: 'var(--text-primary)' }}>
            {!nhung && <div className="flex items-center justify-between border-b px-4 py-3" style={{ borderColor: 'var(--border-color)' }}>
              <div className="flex items-center gap-2 font-bold">
                <CuongMiniRobot size={34} mood={asking ? 'nghi' : 'thuong'} /> CuongMini · {questionLabel}
              </div>
              <button type="button" onClick={() => setOpen(false)} aria-label={isVi ? 'Đóng' : 'Close'} className="flex h-11 w-11 items-center justify-center rounded-lg hover:bg-[var(--bg-surface)]"><X className="h-4 w-4" /></button>
            </div>}

            <details className="border-b" style={{ borderColor: 'var(--border-color)' }} open={!nhung || undefined}>
              <summary className="flex min-h-[44px] cursor-pointer items-center gap-2 px-4 text-[13.5px]" style={{ color: 'var(--text-secondary)' }}>
                <span className="flex-1">{ngon === 'vi' ? (isVi ? 'Trả lời bằng tiếng Việt, kèm thuật ngữ Anh' : 'Answers in Vietnamese with English terms') : (isVi ? 'Trả lời bằng tiếng Anh dễ' : 'Answers in simple English')}</span>
                <span className="underline">{isVi ? 'Đổi' : 'Change'}</span>
              </summary>
              <div className="flex flex-wrap items-center gap-1.5 px-4 pb-3 text-[13px]">
                {(['vi', 'en'] as const).map((x) => (
                  <button key={x} type="button" aria-pressed={ngon === x} onClick={() => doiNgon(x)} className="min-h-[36px] rounded-full border px-3 font-semibold max-md:min-h-[44px]"
                    style={{ borderColor: ngon === x ? 'var(--text-primary)' : 'var(--border-color)', color: ngon === x ? 'var(--text-primary)' : 'var(--text-secondary)' }}>
                    {x === 'vi' ? 'Tiếng Việt' : 'English'}
                  </button>
                ))}
                <span className="mx-1 h-5 w-px" style={{ background: 'var(--border-color)' }} aria-hidden="true" />
                {([undefined, 'opus', 'sol'] as (Provider | undefined)[]).map((p) => (
                  <button key={p ?? 'auto'} type="button" aria-pressed={provider === p} onClick={() => setProvider(p)} className="min-h-[36px] rounded-full border px-3 font-semibold max-md:min-h-[44px]"
                    style={{ borderColor: provider === p ? 'var(--text-primary)' : 'var(--border-color)', color: provider === p ? 'var(--text-primary)' : 'var(--text-secondary)' }}>
                    {/* 18/10/2026: chỉ tên CuongMini — không hiện tên model thật. */}
                    {p === undefined ? (isVi ? 'Tự chọn model' : 'Auto model') : p === 'opus' ? (isVi ? 'CuongMini Gia sư' : 'CuongMini Tutor') : 'CuongMini Max'}
                  </button>
                ))}
                {khiXoa && turns.length > 0 && !asking && <button type="button" className="ml-auto min-h-[36px] underline max-md:min-h-[44px]"
                  onClick={async () => { if (!window.confirm(isVi ? 'Xoá mọi câu bạn đã hỏi về câu này?' : 'Delete everything you asked about this question?')) return; try { await khiXoa(); setTurns([]); } catch { toast.error(isVi ? 'Chưa xoá được' : 'Could not delete'); } }}>{isVi ? 'Xoá lịch sử câu này' : 'Clear this history'}</button>}
              </div>
            </details>

            {relatedLesson && (
              <Link href={`${relatedLesson.url}&fromExam=${examId}`} target="_blank"
                className="flex items-center gap-2 border-b px-4 py-2 text-xs hover:bg-[var(--bg-surface)]"
                style={{ borderColor: 'var(--border-color)', color: 'var(--text-secondary)' }}>
                <BookOpen className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--text-primary)' }} />
                <span className="min-w-0 flex-1 truncate">
                  {isVi ? 'Bài học liên quan: ' : 'Related lesson: '}
                  <b style={{ color: 'var(--text-primary)' }}>{pickLang(relatedLesson.lessonTitle, isVi ? 'vi' : 'en')}</b>
                  {' — '}{pickLang(relatedLesson.sectionTitle, isVi ? 'vi' : 'en')}
                  {' · '}{pickLang(relatedLesson.courseTitle, isVi ? 'vi' : 'en')}
                </span>
                <span className="shrink-0 font-semibold" style={{ color: 'var(--text-primary)' }}>{isVi ? 'Mở →' : 'Open →'}</span>
              </Link>
            )}

            <div className="flex-1 space-y-2 overflow-y-auto px-4 py-3">
              {turns.length === 0 && (
                <div className="flex items-start gap-3 text-sm" style={{ color: 'var(--text-secondary)' }}><CuongMiniRobot size={56} /><p className="min-w-0 flex-1 pt-1">
                  {isVi ? 'Hỏi CuongMini về câu đang thi — cách làm, cách nhớ, kiến thức nền, hoặc gõ câu hỏi riêng của bạn.' : 'Ask CuongMini about this question — how to solve, how to remember, the underlying knowledge, or your own question.'}
                </p></div>
              )}
              {turns.map((t, i) => (
                <div key={i} className="rounded-lg px-3 py-2 text-sm"
                  style={{ background: t.role === 'user' ? 'var(--bg-surface)' : 'var(--bg-surface)' }}>
                  {t.luc && <span className="mb-1 block text-[12.5px]" style={{ color: 'var(--text-secondary)' }}>{isVi ? 'Đã hỏi' : 'Asked'} {new Date(t.luc).toLocaleString(isVi ? 'vi-VN' : 'en-GB', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</span>}
                  {t.role === 'user'
                    ? <span className="whitespace-pre-wrap">{t.content}</span>
                    : <>{t.nhan && <b className="mb-1 block">{t.nhan}</b>}{(t.streaming && !t.content)
                      ? <DangSoanCau cho={t.cho} onHuy={() => dangHoi.current?.abort()} ngon={isVi ? 'vi' : 'en'} dangSoan={isVi ? 'Đang soạn…' : 'Thinking…'} />
                      : (
                        <>
                          <div className="chat-studio" style={{ background: 'transparent' }}><ChatMarkdown content={t.streaming ? t.content : lietKeMarkdown(t.content)} renderMath={!t.streaming} /></div>
                          {t.cached && !t.streaming && (
                            <span className="mt-1 inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-semibold" style={{ background: 'var(--bg-surface)', color: 'var(--text-primary)' }}>
                              ⚡ {isVi ? 'Có sẵn — từng hỏi trước đó' : 'Cached — asked before'}
                            </span>
                          )}
                        </>
                      )}</>}
                </div>
              ))}
              <div ref={endRef} />

              {reveal && reveal.kind === 'MCQ' && (
                <div className="rounded-lg border px-3 py-2 text-sm" style={{ borderColor: '#f59e0b', background: 'rgba(245,158,11,.08)' }}>
                  <div className="mb-1 font-bold">{isVi ? 'Đáp án đúng' : 'Correct answer'}: {reveal.correctIndexes.map((i) => String.fromCharCode(65 + i)).join(', ') || (isVi ? 'câu này chưa có đáp án' : 'no answer key yet')}</div>
                  {reveal.explanation && <ExamRichContent html={reveal.explanation} L={isVi ? 'vi' : 'en'} loiGiai />}
                </div>
              )}
              {reveal && reveal.kind !== 'MCQ' && (
                <div className="rounded-lg border px-3 py-2 text-sm space-y-2" style={{ borderColor: '#f59e0b', background: 'rgba(245,158,11,.08)' }}>
                  {reveal.rubric && reveal.rubric.length > 0 && (
                    <div>
                      <div className="mb-1 font-bold">{isVi ? 'Tiêu chí chấm' : 'Grading rubric'}</div>
                      <ul className="list-disc space-y-0.5 pl-4">
                        {reveal.rubric.map((r, i) => (
                          <li key={i}>{giaiMaThucThe(pickLang(r.criterion || '', isVi ? 'vi' : 'en'))}{r.maxScore != null ? ` (${r.maxScore}${isVi ? ' điểm' : ' marks'})` : ''}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {reveal.sampleSolution && (
                    <div>
                      <div className="mb-1 font-bold">{isVi ? 'Lời giải mẫu' : 'Sample solution'}</div>
                      <ChatMarkdown content={'```\n' + giaiMaThucThe(reveal.sampleSolution) + '\n```'} />
                    </div>
                  )}
                  {reveal.explanation && <ExamRichContent html={reveal.explanation} L={isVi ? 'vi' : 'en'} loiGiai />}
                  {!reveal.sampleSolution && !reveal.explanation && (!reveal.rubric || !reveal.rubric.length) && (
                    <p style={{ color: 'var(--text-secondary)' }}>{isVi ? 'Câu này chưa có đáp án mẫu — hỏi CuongMini để được gợi ý.' : 'No sample answer for this one yet — ask CuongMini for hints.'}</p>
                  )}
                </div>
              )}
            </div>

            <div className="border-t px-4 py-3" style={{ borderColor: 'var(--border-color)' }}>
              {(
                <div className={`mb-2 flex gap-1.5 ${turns.length ? 'overflow-x-auto pb-1' : 'flex-wrap'}`}>
                  {QUICK.map((s) => (
                    <button key={s.mode} type="button" onClick={() => void ask(s.mode)} disabled={asking}
                      className="min-h-[36px] shrink-0 max-md:min-h-[44px] rounded-full border px-3 py-1 text-sm disabled:opacity-40"
                      style={{ borderColor: 'var(--border-color)', background: 'var(--bg-surface)', color: 'var(--text-secondary)' }}>
                      {isVi ? s.label : s.en}
                    </button>
                  ))}
                </div>
              )}
              <div className="flex items-end gap-2">
                <textarea
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void ask('free_qa', question); } }}
                  rows={2}
                  placeholder={isVi ? 'Hỏi CuongMini về câu này…' : 'Ask CuongMini about this question…'}
                  className="flex-1 resize-none rounded-lg border px-3 py-2 text-sm outline-none"
                  style={{ borderColor: 'var(--border-color)', background: 'var(--bg-surface)', color: 'var(--text-primary)' }}
                />
                <button onClick={() => void ask('free_qa', question)} disabled={asking || !question.trim()}
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1 rounded-lg px-3 py-2 text-sm font-semibold disabled:opacity-40" aria-label={isVi ? 'Gửi câu hỏi' : 'Send'}
                  style={{ background: 'var(--text-primary)', color: 'var(--bg-card)' }}>
                  {asking ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
                </button>
              </div>

              {!reveal && !anDapAn && (
                revealArmed ? (
                  <button type="button" onClick={() => void doReveal()}
                    className="mt-2 w-full rounded-lg border py-2 text-sm font-semibold"
                    style={{ borderColor: '#f59e0b', color: '#f59e0b' }}>
                    {isVi ? 'Chắc chắn? Bấm lần nữa để hiện đáp án' : 'Sure? Tap again to reveal'}
                  </button>
                ) : (
                  <button type="button" onClick={() => setRevealArmed(true)}
                    className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-lg border py-2 text-sm font-semibold"
                    style={{ borderColor: 'var(--border-color)', color: 'var(--text-secondary)' }}>
                    <Eye className="h-3.5 w-3.5" /> {isVi ? 'Hiện đáp án' : 'Show answer'}
                  </button>
                )
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
