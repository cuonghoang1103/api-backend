'use client';

/**
 * Exam Room — the live exam-taking experience for one exam.
 *
 * Handles all four kinds behind one shell (intro → taking → submit → redirect
 * to review): FE multiple-choice (single & multi-select, question navigator,
 * flags), PE CODE (read problems, upload one .zip), PE WRITE (English essays),
 * PE SPEAK (record audio per question, auto-generate questions if none).
 * Server-authoritative countdown (expiresAt); auto-submits on timeout. EN/VN
 * toggle throughout. Anti-cheat: counts tab/window blur events.
 */
import { useNgonNguDe } from '../useNgonNguDe';
import { thoatDauNhoHon } from '@/lib/dauNhoHon';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import {
  Clock as ClockIcon, Flag as FlagIcon, Check as CheckIcon,
  ArrowLeft as ArrowLeftIcon, ArrowRight as ArrowRightIcon,
  Upload as ArrowUpTrayIcon, Download as ArrowDownTrayIcon,
  Mic as MicrophoneIcon, Square as StopIcon, FileText as DocumentTextIcon,
  Eye as EyeIcon, EyeOff as EyeOffIcon, Bot as BotIcon,
} from 'lucide-react';
import { examApi, examMockApi, type ExamHeader, type ExamTakingQuestion } from '@/lib/api';
import { pickLang, sanitizeHtml, stripInlineColors, giaiMaThucThe } from '@/lib/utils';
import ExamRichContent from '../ExamRichContent';
import ExamQuestionComments from '../ExamQuestionComments';
import { tenHien } from '../danhSachDe';
import CuongMiniPanel from './CuongMiniPanel';
import { useNguCanhTrang } from '@/store/nguCanhTrangStore';
import AnhDePhongTo from '@/components/exam/AnhDePhongTo';
import { useAnKhungWeb } from '@/lib/phongThi/anKhungWeb';

import './../exam.css';

type FullExam = ExamHeader & { questions: ExamTakingQuestion[]; peTaiPea?: string | null };
type Phase = 'loading' | 'intro' | 'taking' | 'submitting';

function fmt(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const p = (n: number) => String(n).padStart(2, '0');
  return h > 0 ? `${p(h)}:${p(m)}:${p(sec)}` : `${p(m)}:${p(sec)}`;
}

export default function ExamRoomClient({ examId }: { examId: number }) {
  const router = useRouter();
  const [L, setL] = useNgonNguDe();
  const isVi = L === 'vi';

  const [phase, setPhase] = useState<Phase>('loading');
  const [exam, setExam] = useState<FullExam | null>(null);
  useEffect(() => { if (exam) document.title = `${tenHien(exam.title, L)}${exam.code ? ` (${exam.code})` : ''} | CuongThai`; }, [exam, L]);
  const [attemptId, setAttemptId] = useState<number | null>(null);
  const [aiAssisted, setAiAssisted] = useState(false);
  // Đảo thứ tự CÂU (12/12/2026): id câu theo thứ tự hiển thị; null = thứ tự gốc. Đáp án KHÔNG đảo —
  // nhiều câu có ảnh chụp đề ghi sẵn A/B/C/D. `hoiDao` = đang mở hộp hỏi cho nút nào (false = thi thường, true = CuongMini).
  const [thuTuCau, setThuTuCau] = useState<number[] | null>(null);
  const [hoiDao, setHoiDao] = useState<boolean | null>(null);
  const [expiresAt, setExpiresAt] = useState<number | null>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const startedRef = useRef<number>(Date.now());
  const blurCount = useRef<number>(0);

  // Answers
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number[]>>({});
  const [flags, setFlags] = useState<Set<number>>(new Set());
  const [essays, setEssays] = useState<Record<number, string>>({});
  // Diagram screenshot for SRS PE questions ("draw a Context/Use-Case/ERD
  // diagram") — a text box alone can't answer those, so WriteRunner shows an
  // extra upload slot when it detects that keyword in the question prompt.
  const [diagramFiles, setDiagramFiles] = useState<Record<number, File>>({});
  // Code typed in-room for CODE questions that live inside an MCQ paper
  // (Progress Test = 30 MCQ + 1–2 coding questions). PE CODE still uploads a zip.
  const [codeAnswers, setCodeAnswers] = useState<Record<number, string>>({});
  const [zipFile, setZipFile] = useState<File | null>(null);
  const [recordings, setRecordings] = useState<Record<string, Blob>>({}); // key `${qid}:${promptIdx}`
  const [genPrompts, setGenPrompts] = useState<Record<number, { text: string; imageUrl?: string }[]>>({});

  const [dangMo, setDangMo] = useState(false);
  // Đang làm bài: ẩn thanh web; tính giờ thì ẩn luôn nút CuongMini nổi (EX-10).
  const dangLam = phase === 'taking' || phase === 'submitting';
  useAnKhungWeb(dangLam, dangLam && !aiAssisted && !!expiresAt);

  const submittedRef = useRef(false);
  // Tự nộp khi hết giờ chỉ được phép chạy ĐÚNG MỘT LẦN cho cả phiên thi.
  //
  // Vì sao cần ref riêng thay vì dùng lại submittedRef: khi nộp lỗi, catch
  // phải gỡ submittedRef để nút "Nộp bài" tay còn bấm được — nhưng lúc đó
  // effect hết giờ lại thấy đủ điều kiện cũ (phase 'taking' + remaining<=0 +
  // guard đã gỡ) nên gọi lại ngay, hỏng lại, gỡ lại… thành vòng lặp vô hạn
  // chạy nhanh hết mức mạng cho phép. Sự cố 06/08/2026: một tab thi nói bắn
  // 18.297 POST submit-speak trong 10 phút (mỗi lần upload lại toàn bộ file
  // ghi âm), đốt sạch rate limit 2000/15min và làm TOÀN BỘ API trả 429 cho
  // IP đó — nhìn hệt như sập database.
  const autoSubmitTriedRef = useRef(false);

  // ── Load exam ────────────────────────────────────────────────────────
  useEffect(() => {
    let alive = true;
    examApi.getForTaking(examId)
      .then((r) => { if (alive) { setExam(r.data.data); setPhase('intro'); } })
      .catch((e) => { toast.error(e?.response?.data?.message || 'Không tải được đề thi'); router.push('/exam'); });
    return () => { alive = false; };
  }, [examId, router]);

  // ── Timer tick ───────────────────────────────────────────────────────
  useEffect(() => {
    if (phase !== 'taking') return;
    const t = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(t);
  }, [phase]);

  // ── Anti-cheat: count blur/visibility while taking ───────────────────
  useEffect(() => {
    if (phase !== 'taking') return;
    const onBlur = () => { blurCount.current += 1; };
    const onVis = () => { if (document.hidden) blurCount.current += 1; };
    window.addEventListener('blur', onBlur);
    document.addEventListener('visibilitychange', onVis);
    return () => { window.removeEventListener('blur', onBlur); document.removeEventListener('visibilitychange', onVis); };
  }, [phase]);

  const remaining = expiresAt ? expiresAt - nowMs : 0;
  const timeSpentSeconds = () => Math.max(0, Math.floor((Date.now() - startedRef.current) / 1000));

  // ── Start / resume ───────────────────────────────────────────────────
  const start = useCallback(async (withAi = false, dao = false) => {
    try {
      const opts = { ...(withAi ? { aiAssisted: true } : {}), ...(dao ? { daoThuTu: true } : {}) };
      const r = await examApi.start(examId, Object.keys(opts).length ? opts : undefined);
      setThuTuCau(r.data.data.thuTuCau ?? r.data.data.saved?.thuTuCau ?? null);
      setAttemptId(r.data.data.attemptId);
      // Đồng hồ theo giờ MÁY CHỦ: quy startedAt/expiresAt về đồng hồ máy người học (máy lệch giờ vẫn đếm đúng).
      const lech = r.data.data.serverNow ? new Date(r.data.data.serverNow).getTime() - Date.now() : 0;
      setExpiresAt(r.data.data.expiresAt ? new Date(r.data.data.expiresAt).getTime() - lech : null);
      setAiAssisted(!!r.data.data.aiAssisted);
      startedRef.current = new Date(r.data.data.startedAt).getTime() - lech; // lúc BẮT ĐẦU lượt, không phải lúc mở trang
      setNowMs(Date.now());
      // Bài đã tự lưu (22/11/2026) — trước đây "Tiếp tục bài thi" mở lại một tờ trắng.
      const saved = r.data.data.saved;
      if (r.data.data.resumed && saved) {
        const mcq: Record<number, number[]> = {};
        const code: Record<number, string> = {};
        for (const [k, v] of Object.entries(saved.answers || {})) {
          if (Array.isArray(v)) mcq[Number(k)] = v.map(Number);
          else if (typeof v === 'string') code[Number(k)] = v;
        }
        setAnswers(mcq);
        setCodeAnswers(code);
        setFlags(new Set(saved.flags || []));
      }
      setPhase('taking');
      if (r.data.data.resumed) toast(isVi ? 'Tiếp tục bài thi đang dở — đáp án đã lưu được giữ nguyên' : 'Resumed — your saved answers are back');
    } catch (e) {
      toast.error((e as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Không bắt đầu được');
    }
  }, [examId, isVi]);

  // ── Submit ───────────────────────────────────────────────────────────
  const doSubmit = useCallback(async (auto = false) => {
    if (!exam || !attemptId || submittedRef.current) return;
    submittedRef.current = true;
    setPhase('submitting');
    const ts = timeSpentSeconds();
    const integrity = { blurCount: blurCount.current, auto };
    try {
      if (exam.kind === 'FE') {
        const payload: Record<string, number[]> = {};
        for (const [k, v] of Object.entries(answers)) payload[k] = v;
        const codePayload: Record<string, string> = {};
        for (const [k, v] of Object.entries(codeAnswers)) if (v.trim()) codePayload[k] = v;
        await examApi.submitFe(attemptId, { answers: payload, codeAnswers: codePayload, timeSpentSeconds: ts, integritySignals: integrity });
      } else if (exam.peType === 'CODE') {
        if (!zipFile) { submittedRef.current = false; setPhase('taking'); toast.error(isVi ? 'Hãy chọn file .zip để nộp' : 'Please choose a .zip to submit'); return; }
        await examApi.submitCode(attemptId, zipFile, ts);
      } else if (exam.peType === 'WRITE') {
        const payload: Record<string, string> = {};
        for (const [k, v] of Object.entries(essays)) payload[k] = v;
        await examApi.submitWrite(attemptId, { essays: payload, images: diagramFiles, timeSpentSeconds: ts });
      } else if (exam.peType === 'SPEAK') {
        const q = exam.questions.find((x) => x.kind === 'SPEAK');
        if (q) {
          const prompts = (q.speakingPrompts?.length ? q.speakingPrompts : genPrompts[q.id]) || [];
          const blobs: Blob[] = [];
          for (let i = 0; i < prompts.length; i++) {
            const b = recordings[`${q.id}:${i}`];
            if (b) blobs.push(b);
          }
          if (!blobs.length) { submittedRef.current = false; setPhase('taking'); toast.error(isVi ? 'Hãy thu âm ít nhất một câu' : 'Please record at least one answer'); return; }
          await examApi.submitSpeak(attemptId, q.id, blobs, ts);
        }
      }
      toast.success(isVi ? 'Đã nộp bài!' : 'Submitted!');
      router.push(`/exam/attempt/${attemptId}`);
    } catch (e) {
      submittedRef.current = false;
      setPhase('taking');
      const msg = (e as { response?: { data?: { message?: string } } })?.response?.data?.message
        || (isVi ? 'Nộp bài thất bại' : 'Submit failed');
      // Lần tự nộp đã dùng hết — nói rõ để người học biết phải bấm tay,
      // vì sẽ KHÔNG có lần tự nộp thứ hai (chống vòng lặp, xem autoSubmitTriedRef).
      toast.error(
        auto
          ? `${msg} — ${isVi ? 'hãy bấm "Nộp bài" để thử lại' : 'press "Submit" to retry'}`
          : msg,
      );
    }
  }, [exam, attemptId, answers, codeAnswers, essays, diagramFiles, zipFile, recordings, genPrompts, router, isVi]);

  // Auto-submit on timeout — CHỈ MỘT LẦN, kể cả khi lần đó hỏng.
  // Hỏng thì người học tự bấm "Nộp bài" (catch đã gỡ submittedRef nên nút
  // vẫn dùng được); tuyệt đối không để effect tự gọi lại — xem chú thích ở
  // autoSubmitTriedRef.
  useEffect(() => {
    if (
      phase === 'taking' &&
      expiresAt &&
      remaining <= 0 &&
      !submittedRef.current &&
      !autoSubmitTriedRef.current
    ) {
      autoSubmitTriedRef.current = true;
      toast(isVi ? 'Hết giờ — tự động nộp bài' : "Time's up — auto-submitting");
      void doSubmit(true);
    }
  }, [phase, expiresAt, remaining, doSubmit, isVi]);

  // Tự lưu đề FE (trắc nghiệm + câu code trong Progress Test) ~0,8 s sau mỗi thay đổi.
  // PE (zip / ghi âm / ảnh) không tự lưu được — file chỉ nằm trên máy người học.
  useEffect(() => {
    if (phase !== 'taking' || !attemptId || exam?.kind !== 'FE') return;
    const h = setTimeout(() => {
      const mcq: Record<string, number[]> = {};
      for (const [k, v] of Object.entries(answers)) mcq[k] = v;
      const code: Record<string, string> = {};
      for (const [k, v] of Object.entries(codeAnswers)) code[k] = v;
      examMockApi.saveProgress(attemptId, { answers: mcq, codeAnswers: code, flags: [...flags], idx }).catch(() => { /* lần sau lưu lại */ });
    }, 800);
    return () => clearTimeout(h);
  }, [phase, attemptId, exam?.kind, answers, codeAnswers, flags, idx]);

  // Danh sách câu theo thứ tự HIỂN THỊ (đã đảo nếu người học chọn). Câu không có trong thứ tự đã lưu
  // (đề được thêm câu sau khi bắt đầu) xếp cuối. Đáp án vẫn lưu theo questionId nên chấm điểm không đổi.
  const dsCau = useMemo(() => {
    if (!exam) return [] as ExamTakingQuestion[];
    if (!thuTuCau?.length || exam.kind !== 'FE') return exam.questions;
    const vt = new Map(thuTuCau.map((id, i) => [id, i]));
    return [...exam.questions].sort((a, b) => (vt.get(a.id) ?? 1e9) - (vt.get(b.id) ?? 1e9));
  }, [exam, thuTuCau]);

  /*
   * NGỮ CẢNH cho khung CuongMini nổi (21/12/2026). ⚠️ CHỐNG GIAN LẬN: đang làm bài TÍNH GIỜ (`taking`/`submitting` mà
   * không `aiAssisted`) ⇒ `chan: true` — chỉ gửi tên đề, KHÔNG gửi câu hỏi/đáp án (máy chủ cũng xoá mọi nội dung khi
   * thấy `chan`). Phòng ôn cùng CuongMini (không tính giờ) ⇒ gửi câu đang xem + lựa chọn người học đã chọn.
   * Không đổi luật chống gian lận sẵn có (đếm rời tab, tự nộp…).
   */
  useNguCanhTrang(exam ? (() => {
    const ten = tenHien(exam.title, L);
    const dangThi = phase === 'taking' || phase === 'submitting';
    if (dangThi && !aiAssisted) return { loai: 'thi-that' as const, tieuDe: ten, chan: true };
    if (!dangThi) return { loai: 'luyen-thi' as const, tieuDe: ten, buoc: L === 'vi' ? 'Đang ở trang giới thiệu đề (chưa vào làm bài)' : 'On the exam intro page' };
    const cau = dsCau[idx];
    if (!cau) return { loai: 'luyen-thi' as const, tieuDe: ten };
    const boThe = (h: string) => giaiMaThucThe(thoatDauNhoHon(h).replace(/<br\s*\/?>|<\/(p|li|div)>/gi, '\n').replace(/<[^>]+>/g, ' ')).replace(/[ \t]+/g, ' ').trim();
    const chon = answers[cau.id] ?? [];
    const luaChon = (cau.options ?? []).map((o, i) => `${String.fromCharCode(65 + i)}. ${boThe(pickLang(o.text, L))}${chon.includes(i) ? '   ← người học đang chọn' : ''}`).join('\n');
    return {
      loai: 'luyen-thi' as const,
      tieuDe: `${ten} · ${L === 'vi' ? 'Câu' : 'Q'} ${idx + 1}/${dsCau.length}`,
      muc: ['Exam Room', ten],
      buoc: `${L === 'vi' ? 'Câu' : 'Question'} ${idx + 1}/${dsCau.length}${cau.multiSelect ? ` (chọn ${cau.selectCount})` : ''}\n${boThe(pickLang(cau.prompt, L))}${luaChon ? `\n${luaChon}` : ''}${cau.imageUrl ? '\n(Câu có ảnh — ảnh không gửi kèm)' : ''}`,
      code: cau.kind === 'CODE' && (codeAnswers[cau.id] ?? cau.starterCode) ? { ngonNgu: cau.language ?? undefined, ma: codeAnswers[cau.id] ?? cau.starterCode ?? '' } : undefined,
      ngonNguTrang: L,
    };
  })() : null);

  // Đề PE của môn có phòng nộp .zip riêng: mở thẳng ĐÚNG đề đang xem (EX-03), không về danh sách môn.
  const moPhongPe = async () => {
    if (!exam?.peTaiPea) return;
    setDangMo(true);
    try { const r = await examMockApi.startPe(exam.peTaiPea, { examId, cheDo: 'thi' }); router.push(`/exam/mo-phong/pe/${r.data.data.attemptId}`); }
    catch (e) { setDangMo(false); toast.error((e as { response?: { data?: { message?: string } } })?.response?.data?.message || (isVi ? 'Không mở được đề' : 'Could not open the paper')); }
  };

  // Bấm "Bắt đầu thi" / "Bắt đầu thi với CuongMini": lượt MỚI của đề trắc nghiệm ⇒ hỏi có đảo câu không;
  // tiếp tục lượt dở ⇒ vào thẳng, giữ thứ tự đã chọn lúc đầu.
  const batDau = (withAi: boolean) => {
    const dangDo = withAi ? exam?.my?.aiInProgressId : exam?.my?.inProgressId;
    if (exam?.kind === 'FE' && !dangDo && exam.questions.length > 1) setHoiDao(withAi);
    else void start(withAi);
  };

  if (phase === 'loading' || !exam) {
    return <div className="min-h-[60vh] flex items-center justify-center text-text-muted">{isVi ? 'Đang tải…' : 'Loading…'}</div>;
  }

  // A question counts as done when an option is picked (MCQ) or code is typed
  // (a CODE question sitting inside an MCQ paper — Progress Test).
  const isDone = (qq: ExamTakingQuestion) =>
    qq.kind === 'CODE' ? (codeAnswers[qq.id]?.trim().length ?? 0) > 0 : (answers[qq.id]?.length ?? 0) > 0;
  const answeredCount = exam.kind === 'FE' ? exam.questions.filter(isDone).length : 0;

  // ── Intro screen ─────────────────────────────────────────────────────
  if (phase === 'intro') {
    return (
      <div className="exam-root" data-ml={L}>
        {hoiDao !== null && (
          <HoiDaoCau isVi={isVi} soCau={exam.questions.length}
            onChon={(dao) => { const ai = hoiDao; setHoiDao(null); try { localStorage.setItem('exam.daoThuTu', dao ? '1' : '0'); } catch { /* chế độ riêng tư */ } void start(ai, dao); }}
            onHuy={() => setHoiDao(null)} />
        )}
        <div className="max-w-2xl mx-auto px-4 py-10">
          <button onClick={() => router.push('/exam')} className="text-sm text-text-secondary hover:text-text-primary flex items-center gap-1 mb-6">
            <ArrowLeftIcon className="w-4 h-4" /> {isVi ? 'Phòng thi' : 'Exam Room'}
          </button>
          <div className="exam-card p-6 sm:p-8">
            <div className="flex items-center gap-2 mb-3">
              <span className={`exam-badge ${exam.kind === 'FE' ? 'exam-badge-fe' : 'exam-badge-pe'}`}>
                {exam.kind === 'FE'
                  ? exam.questions.every((qq) => qq.kind === 'CODE')
                    ? (isVi ? 'Lập trình (FE)' : 'Coding (FE)')
                    : (isVi ? 'Trắc nghiệm (FE)' : 'Multiple Choice (FE)')
                  : `PE · ${exam.peType}`}
              </span>
              {exam.source === 'REAL' && <span className="exam-badge exam-badge-real">{isVi ? 'Đề thật' : 'Real paper'}</span>}
              {exam.code && <span className="exam-badge" style={{ background: 'var(--bg-surface)', color: 'var(--text-secondary)' }}>{exam.code}</span>}
            </div>
            <h1 className="text-2xl font-bold mb-2">{tenHien(exam.title, L)}</h1>
            {exam.description && <p className="text-text-secondary mb-4">{pickLang(exam.description, L)}</p>}

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 my-5">
              <Stat label={isVi ? 'Thời gian' : 'Duration'} value={`${exam.durationMinutes}'`} />
              <Stat label={isVi ? 'Số câu' : 'Questions'} value={String(exam.questions.length)} />
              <Stat label={isVi ? 'Điểm tối đa' : 'Max score'} value={String(exam.totalPoints)} />
              <Stat label={isVi ? 'Điểm đạt' : 'Pass'} value={`≥ ${exam.passMark}`} />
            </div>

            {exam.chiLuyen && (
              <p className="exam-explain text-sm mb-5" role="note">
                {isVi ? 'Đề này chưa có đáp án. Bạn luyện chọn A, B, C, D trên trang đề gốc, không tính giờ và chưa có điểm.' : 'This paper has no answer key yet. Practise picking A, B, C, D on the original pages: untimed, with no score.'}
              </p>
            )}
            {exam.coDapAn === 'MOT_PHAN' && (
              <p className="exam-explain text-sm mb-5" role="note">{isVi ? 'Một số câu của đề này chưa có đáp án. Điểm chỉ tính trên những câu đã có.' : 'Some questions in this paper have no answer key yet. Your score only counts the ones that do.'}</p>
            )}

            {exam.instructions && (
              <div className="rich-content text-sm text-text-secondary mb-5" data-ml={L}
                dangerouslySetInnerHTML={{ __html: sanitizeHtml(stripInlineColors(pickLang(exam.instructions, L))) }} />
            )}

            {exam.attachmentUrl && (
              <a href={exam.attachmentUrl} download
                className="inline-flex items-center gap-2 px-4 py-2.5 mb-5 rounded-xl border border-[var(--exam-accent)] text-[var(--exam-accent)] font-semibold text-sm hover:bg-[rgba(99,102,241,.08)]">
                <ArrowDownTrayIcon className="w-4 h-4" />
                {pickLang(exam.attachmentName || (isVi ? 'Tải file đề (Given)|||Download exam files (Given)' : 'Download exam files (Given)'), L)}
              </a>
            )}

            <div className="exam-explain text-sm mb-6">
              {exam.kind === 'FE'
                ? exam.questions.every((qq) => qq.kind === 'CODE')
                  ? (isVi
                    ? 'Đề gồm toàn câu lập trình. Bạn gõ code ngay trong phòng thi cho từng câu, AI chấm theo tiêu chí. Đồng hồ chạy ngay khi bắt đầu và tự nộp khi hết giờ — hoặc bấm "Bắt đầu thi với CuongMini" để luyện không tính giờ, có AI gợi ý.'
                    : 'This paper is all coding questions. Type your code right here for each one; AI grades it against a rubric. The timer starts immediately and auto-submits when it ends — or use "Start Exam with CuongMini" for an untimed practice room with AI hints.')
                  : exam.questions.some((qq) => qq.kind === 'CODE')
                    ? (isVi
                      ? 'Đề gồm câu trắc nghiệm và câu lập trình. Câu trắc nghiệm chấm tự động, câu lập trình bạn gõ code ngay trong phòng thi và AI chấm theo tiêu chí. Đồng hồ chạy ngay khi bắt đầu và tự nộp khi hết giờ.'
                      : 'This paper mixes multiple-choice with coding questions. MCQs are auto-graded; for the coding ones you type your code right here and AI grades it against a rubric. The timer starts immediately and auto-submits when it ends.')
                    : (isVi ? 'Chọn đáp án cho từng câu. Có câu chọn nhiều đáp án. Đồng hồ chạy ngay khi bắt đầu và tự nộp khi hết giờ.' : 'Answer each question. Some allow multiple answers. The timer starts immediately and auto-submits when it ends.')
                : exam.peTaiPea
                  ? (isVi ? 'Làm trên máy của bạn, nộp một file .zip, rồi tự chấm theo tiêu chí. Muốn ôn không tính giờ thì mở cùng CuongMini.' : 'Work on your own machine, hand in one .zip, then mark it against the rubric. For untimed study, open it with CuongMini.')
                : exam.peType === 'CODE'
                  ? (isVi ? 'Đọc đề, viết code ở IDE/VS Code của bạn, nén tất cả file thành .zip rồi nộp để AI chấm.' : 'Read the problems, code in your own IDE/VS Code, then upload all files as one .zip for AI grading.')
                  : exam.peType === 'WRITE'
                    ? (isVi ? 'Viết bài bằng TIẾNG ANH ngay trong phòng thi. Bài được AI chấm theo tiêu chí.' : 'Write your answer in ENGLISH here in the exam room. Graded by AI against a rubric.')
                    : (isVi ? 'Đề nói: thu âm câu trả lời bằng tiếng Anh cho từng câu hỏi. AI chấm nội dung & phát âm.' : 'Speaking exam: record your English answer for each question. AI grades content & pronunciation.')}
            </div>

            {exam.my && exam.my.attempts > 0 && (
              <div className="text-sm text-text-secondary mb-4">
                {isVi ? 'Lần trước' : 'Previous'}: <b className="text-text-primary">{exam.my.lastScore ?? '—'}</b>/{exam.totalPoints}
                {exam.my.bestScore != null && <> · {isVi ? 'Cao nhất' : 'Best'}: <b className="text-text-primary">{exam.my.bestScore}</b></>}
                {exam.my.lastAttemptId && <> · <button className="text-[var(--exam-accent)] underline" onClick={() => router.push(`/exam/attempt/${exam.my!.lastAttemptId}`)}>{isVi ? 'Xem lại' : 'Review'}</button></>}
              </div>
            )}

            {exam.peTaiPea && !exam.my?.inProgressId ? (
              <button onClick={() => void moPhongPe()} disabled={dangMo}
                className="w-full py-3.5 rounded-xl font-semibold text-white transition-transform active:scale-[.99]"
                style={{ background: 'linear-gradient(135deg, var(--exam-accent), var(--exam-accent-2))' }}>
                {dangMo ? (isVi ? 'Đang mở đề…' : 'Opening…') : (isVi ? 'Bắt đầu thi' : 'Start exam')}
              </button>
            ) : (
            <button onClick={() => batDau(false)}
              className="w-full py-3.5 rounded-xl font-semibold text-white transition-transform active:scale-[.99]"
              style={{ background: 'linear-gradient(135deg, var(--exam-accent), var(--exam-accent-2))' }}>
              {exam.my?.inProgressId ? (isVi ? 'Tiếp tục bài thi' : 'Resume attempt') : exam.chiLuyen ? (isVi ? 'Luyện đề này' : 'Practise this paper') : (isVi ? 'Bắt đầu thi' : 'Start exam')}
            </button>
            )}

            <button onClick={() => batDau(true)}
              className="mt-3 w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-semibold text-white transition-transform active:scale-[.99]"
              style={{ background: 'linear-gradient(135deg,#8b5cf6,#6366f1)' }}>
              <BotIcon className="w-4 h-4" />
              {exam.my?.aiInProgressId
                ? (isVi ? 'Tiếp tục ôn tập với CuongMini' : 'Continue with CuongMini')
                : (isVi ? 'Bắt đầu thi với CuongMini' : 'Start Exam with CuongMini')}
            </button>
            <p className="mt-2 text-center text-[11px]" style={{ color: 'var(--text-muted)' }}>
              {isVi ? 'Phòng ôn tập cùng CuongMini — không tính giờ, làm từng câu, hỏi AI và bình luận thoải mái.' : 'Study room with CuongMini — untimed, question by question, ask AI and discuss freely.'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  // ── Taking / submitting ──────────────────────────────────────────────
  const q = dsCau[idx];
  const timerCls = remaining <= 60_000 ? 'exam-timer-danger' : remaining <= 300_000 ? 'exam-timer-warn' : 'exam-timer-normal';

  const totalQ = exam.questions.length;
  const doneCount = exam.kind === 'FE'
    ? answeredCount
    : exam.peType === 'WRITE'
      ? exam.questions.filter((qq) => (essays[qq.id]?.trim().length ?? 0) > 0).length
      : 0;
  const showProgress = exam.kind === 'FE' || exam.peType === 'WRITE';
  const progressPct = totalQ ? Math.round((doneCount / totalQ) * 100) : 0;

  return (
    <div className="exam-root min-h-screen" data-ml={L}>
      {/* Sticky bar */}
      <div className="exam-bar">
        <div className="px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button onClick={() => { if (window.confirm(isVi ? 'Thoát phòng thi? Bài đang làm vẫn được lưu để làm tiếp.' : 'Leave the exam? Your progress is saved so you can resume.')) router.push('/exam'); }}
              className="shrink-0 p-2 rounded-lg border border-[var(--border-color)] hover:border-[var(--exam-accent)]" aria-label={isVi ? 'Thoát' : 'Exit'}>
              <ArrowLeftIcon className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <div className="text-sm font-semibold truncate">{tenHien(exam.title, L)}</div>
              <div className="text-xs text-text-muted">{showProgress ? `${doneCount}/${totalQ} ${isVi ? 'đã làm' : 'done'} · ${progressPct}%` : (exam.peType || '')}
                {exam.kind === 'FE' && thuTuCau && <span className="ml-1.5" title={isVi ? 'Thứ tự câu đã được đảo — đáp án giữ nguyên' : 'Question order shuffled — options unchanged'}>· 🔀 {isVi ? 'Đã đảo câu' : 'Shuffled'}</span>}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {expiresAt && (
              <div className={`exam-timer flex items-center gap-1.5 font-bold text-lg ${timerCls}`}>
                <ClockIcon className="w-5 h-5" /> {fmt(remaining)}
              </div>
            )}
            <button onClick={() => { setL(isVi ? 'en' : 'vi'); }} className="text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-[var(--border-color)] hover:border-[var(--exam-accent)]">
              {isVi ? 'EN' : 'VI'}
            </button>
          </div>
        </div>
        {showProgress && (
          <div className="exam-progress" role="progressbar" aria-valuenow={progressPct} aria-valuemin={0} aria-valuemax={100} title={`${doneCount}/${totalQ}`}>
            <div className="exam-progress-fill" style={{ width: `${progressPct}%` }} />
          </div>
        )}
      </div>

      <div className="max-w-6xl mx-auto px-4 py-5 grid lg:grid-cols-[1fr_280px] gap-5">
        {/* Main content */}
        <div className="min-w-0">
          {exam.kind === 'FE' && q.kind === 'CODE' && (
            <InlineCodeQuestion
              q={q} idx={idx} total={exam.questions.length} L={L} isVi={isVi}
              value={codeAnswers[q.id] ?? q.starterCode ?? ''}
              onChange={(v) => setCodeAnswers((c) => ({ ...c, [q.id]: v }))}
              flagged={flags.has(q.id)}
              onFlag={() => setFlags((s) => { const n = new Set(s); n.has(q.id) ? n.delete(q.id) : n.add(q.id); return n; })}
            />
          )}

          {exam.kind === 'FE' && q.kind !== 'CODE' && (
            <McqQuestion
              q={q} idx={idx} total={exam.questions.length} L={L} isVi={isVi}
              selected={answers[q.id] || []}
              flagged={flags.has(q.id)}
              onFlag={() => setFlags((s) => { const n = new Set(s); n.has(q.id) ? n.delete(q.id) : n.add(q.id); return n; })}
              onSelect={(optIdx) => setAnswers((a) => {
                const cur = new Set(a[q.id] || []);
                if (q.multiSelect) { cur.has(optIdx) ? cur.delete(optIdx) : cur.add(optIdx); }
                else { cur.clear(); cur.add(optIdx); }
                return { ...a, [q.id]: [...cur].sort((x, y) => x - y) };
              })}
            />
          )}

          {/* Bình luận theo câu — chỉ trong chế độ CuongMini (đây là thi thử
              để học, không tính điểm nghiêm ngặt như đề thật). */}
          {exam.kind === 'FE' && aiAssisted && <ExamQuestionComments key={q.id} questionId={q.id} vi={isVi} />}

          {exam.kind === 'PE' && exam.peType === 'CODE' && (
            <CodeRunner exam={exam} L={L} isVi={isVi} zipFile={zipFile} setZipFile={setZipFile} />
          )}

          {exam.kind === 'PE' && exam.peType === 'WRITE' && (
            <WriteRunner
              q={exam.questions[idx]} idx={idx} total={exam.questions.length} L={L} isVi={isVi}
              value={essays[exam.questions[idx].id] || ''}
              onChange={(v) => setEssays((e) => ({ ...e, [exam.questions[idx].id]: v }))}
              imageFile={diagramFiles[exam.questions[idx].id]}
              onImageChange={(f) => setDiagramFiles((d) => {
                const next = { ...d };
                if (f) next[exam.questions[idx].id] = f; else delete next[exam.questions[idx].id];
                return next;
              })}
            />
          )}

          {exam.kind === 'PE' && exam.peType === 'SPEAK' && (
            <SpeakRunner
              exam={exam} L={L} isVi={isVi} recordings={recordings} setRecordings={setRecordings}
              genPrompts={genPrompts} setGenPrompts={setGenPrompts}
            />
          )}
        </div>

        {/* Sidebar */}
        <aside className="lg:sticky lg:top-[76px] self-start space-y-4">
          {exam.kind === 'FE' && (
            <div className="exam-card p-4">
              <div className="text-xs font-semibold text-text-secondary mb-3">{isVi ? 'Danh sách câu' : 'Questions'}</div>
              <div className="exam-nav-grid">
                {dsCau.map((qq, i) => (
                  <button key={qq.id} className="exam-nav-cell"
                    data-answered={isDone(qq)}
                    data-current={i === idx} data-flagged={flags.has(qq.id)}
                    title={qq.kind === 'CODE' ? (isVi ? 'Câu lập trình' : 'Coding question') : undefined}
                    onClick={() => setIdx(i)}>{qq.kind === 'CODE' ? `${i + 1}⌨` : i + 1}</button>
                ))}
              </div>
              <div className="flex items-center gap-4 mt-3 text-[11px] text-text-muted">
                <span className="flex items-center gap-1"><span className="w-3 h-3 rounded" style={{ background: 'rgba(99,102,241,.16)', border: '1px solid var(--exam-accent)' }} />{isVi ? 'Đã trả lời' : 'Answered'}</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full" style={{ background: 'var(--exam-warn)' }} />{isVi ? 'Đánh dấu' : 'Flagged'}</span>
              </div>
            </div>
          )}

          {(exam.kind === 'FE' || exam.peType === 'WRITE') && (
            <div className="exam-card p-4 flex items-center justify-between gap-2">
              <button disabled={idx === 0} onClick={() => setIdx((i) => Math.max(0, i - 1))}
                className="flex-1 py-2 rounded-lg border border-[var(--border-color)] disabled:opacity-40 flex items-center justify-center gap-1 text-sm"><ArrowLeftIcon className="w-4 h-4" />{isVi ? 'Trước' : 'Prev'}</button>
              <button disabled={idx === exam.questions.length - 1} onClick={() => setIdx((i) => Math.min(exam.questions.length - 1, i + 1))}
                className="flex-1 py-2 rounded-lg border border-[var(--border-color)] disabled:opacity-40 flex items-center justify-center gap-1 text-sm">{isVi ? 'Sau' : 'Next'}<ArrowRightIcon className="w-4 h-4" /></button>
            </div>
          )}

          <button onClick={() => {
            // Xác nhận trước khi nộp tay (đề FE): báo số câu chưa làm / đang đánh dấu.
            if (exam.kind === 'FE') {
              const blank = exam.questions.filter((qq) => !isDone(qq)).length;
              const msg = isVi
                ? `Nộp bài?\n• Chưa làm: ${blank}/${exam.questions.length}\n• Đánh dấu xem lại: ${flags.size}`
                : `Submit?\n• Blank: ${blank}/${exam.questions.length}\n• Flagged for review: ${flags.size}`;
              if (!window.confirm(msg)) return;
            }
            void doSubmit(false);
          }} disabled={phase === 'submitting'}
            className="w-full py-3 rounded-xl font-semibold text-white disabled:opacity-60 transition-transform active:scale-[.99]"
            style={{ background: 'linear-gradient(135deg, var(--exam-accent), var(--exam-accent-2))' }}>
            {phase === 'submitting' ? (isVi ? 'Đang chấm…' : 'Grading…') : (isVi ? 'Nộp bài' : 'Submit')}
          </button>
          {exam.kind !== 'FE' && <p className="text-[11px] text-text-muted text-center">{isVi ? 'AI sẽ chấm và trả kết quả ngay.' : 'AI grades and returns your result right away.'}</p>}
        </aside>
      </div>

      {exam.kind === 'FE' && aiAssisted && attemptId && q && (
        <CuongMiniPanel key={q.id} examId={examId} attemptId={attemptId} questionId={q.id}
          questionLabel={`${isVi ? 'Câu' : 'Question'} ${idx + 1}`} isVi={isVi} />
      )}
    </div>
  );
}

// ── Small pieces ───────────────────────────────────────────────────────
// Hộp hỏi "Đảo thứ tự câu hỏi?" khi bắt đầu lượt mới (12/12/2026). Nút được chọn lần trước được
// focus sẵn (Enter là đồng ý luôn). Chỉ đảo CÂU — đáp án A/B/C/D giữ nguyên để khớp ảnh chụp đề.
function HoiDaoCau({ isVi, soCau, onChon, onHuy }: {
  isVi: boolean; soCau: number; onChon: (dao: boolean) => void; onHuy: () => void;
}) {
  const [lanTruoc] = useState(() => { try { return localStorage.getItem('exam.daoThuTu') === '1'; } catch { return false; } });
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onHuy(); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onHuy]);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,.55)' }}
      onClick={onHuy} role="dialog" aria-modal="true" aria-labelledby="hoi-dao-tieu-de">
      <div className="exam-card w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
        <div className="text-3xl mb-2" aria-hidden>🔀</div>
        <h2 id="hoi-dao-tieu-de" className="text-lg font-bold text-text-primary mb-2">
          {isVi ? 'Bạn có muốn đảo thứ tự câu hỏi không?' : 'Shuffle the question order?'}
        </h2>
        <p className="text-sm text-text-secondary mb-5 leading-relaxed">
          {isVi
            ? `${soCau} câu sẽ hiện theo thứ tự ngẫu nhiên — luyện nhớ theo NỘI DUNG câu chứ không theo vị trí. Đáp án A/B/C/D giữ nguyên (khớp ảnh đề), chấm điểm như cũ.`
            : `The ${soCau} questions appear in random order — you recall by content, not position. Options A/B/C/D stay the same (they match the exam images); scoring is unchanged.`}
        </p>
        <div className="flex flex-col sm:flex-row gap-2.5">
          <button autoFocus={lanTruoc} onClick={() => onChon(true)}
            className="flex-1 py-3 rounded-xl font-semibold text-white transition-transform active:scale-[.99]"
            style={{ background: 'linear-gradient(135deg, var(--exam-accent), var(--exam-accent-2))' }}>
            {isVi ? 'Có, đảo câu' : 'Yes, shuffle'}
          </button>
          <button autoFocus={!lanTruoc} onClick={() => onChon(false)}
            className="flex-1 py-3 rounded-xl font-semibold border border-[var(--border-color)] text-text-primary hover:border-[var(--exam-accent)]">
            {isVi ? 'Không, giữ nguyên' : 'No, keep order'}
          </button>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3 text-center">
      <div className="text-lg font-bold text-text-primary exam-timer">{value}</div>
      <div className="text-[11px] text-text-muted mt-0.5">{label}</div>
    </div>
  );
}

// Content may be either a pipe string "EN|||VI" (FE) or HTML with .ml-en/.ml-vi
// blocks (PE). pickLang resolves the pipe form; HTML with no "|||" passes
// through and the data-ml wrapper toggles it. Either way → one language.
function Prompt({ html, L }: { html: string; L: 'en' | 'vi' }) {
  return <ExamRichContent html={html} L={L} />;
}

// Question scan images (the original screenshot) are reference material, not
// the primary reading surface — the prompt text above already has everything
// transcribed. Shown collapsed by default so image + transcribed text don't
// compete for attention; `resetKey` (the question id) re-collapses it when the
// learner moves to a different question, so a leftover "expanded" image never
// bleeds into the next one.
function QuestionImageToggle({ url, isVi, resetKey, className = 'mb-5' }: {
  url: string; isVi: boolean; resetKey?: string | number; className?: string;
}) {
  const [show, setShow] = useState(false);
  useEffect(() => { setShow(false); }, [resetKey]);
  return (
    <div className={className}>
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-[var(--border-color)] hover:border-[var(--exam-accent)] text-text-secondary"
      >
        {show ? <EyeOffIcon className="w-3.5 h-3.5" /> : <EyeIcon className="w-3.5 h-3.5" />}
        {show ? (isVi ? 'Ẩn ảnh đề gốc' : 'Hide original image') : (isVi ? 'Xem ảnh đề gốc' : 'Show original image')}
      </button>
      {/* Luôn nằm trong DOM, chỉ đổi `hidden` — không gắn/gỡ node. Bấm nút này
          từng gãy "Failed to execute 'insertBefore'…" khi có gì đó (tiện ích
          trình duyệt, dịch trang) đụng vào DOM cạnh khối prompt render bằng
          dangerouslySetInnerHTML ngay trước lúc React gắn node ảnh mới vào. */}
      <AnhDePhongTo url={url} hidden={!show} isVi={isVi} className="mt-2.5" />
    </div>
  );
}

function McqQuestion({ q, idx, total, L, isVi, selected, flagged, onSelect, onFlag }: {
  q: ExamTakingQuestion; idx: number; total: number; L: 'en' | 'vi'; isVi: boolean;
  selected: number[]; flagged: boolean; onSelect: (i: number) => void; onFlag: () => void;
}) {
  const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
  return (
    <div className="exam-card p-5 sm:p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="text-sm font-semibold text-text-secondary">{isVi ? 'Câu' : 'Question'} {idx + 1}/{total}
          {q.multiSelect && <span className="ml-2 exam-badge exam-badge-fe">{q.selectCount > 1 ? (isVi ? `Chọn ${q.selectCount} đáp án` : `Choose ${q.selectCount}`) : (isVi ? 'Chọn một hoặc nhiều đáp án' : 'Choose one or more')}</span>}
        </div>
        <button onClick={onFlag} className={`flex items-center gap-1 text-xs px-2 py-1 rounded-lg border ${flagged ? 'border-[var(--exam-warn)] text-[var(--exam-warn)]' : 'border-[var(--border-color)] text-text-muted'}`}>
          <FlagIcon className="w-3.5 h-3.5" /> {isVi ? 'Đánh dấu' : 'Flag'}
        </button>
      </div>
      {q.chiAnh && q.imageUrl ? (
        <>
          <AnhDePhongTo url={q.imageUrl} isVi={isVi} className="mb-5" />
          <div className="exam-chu-cai" role="group" aria-label={isVi ? 'Phương án' : 'Options'}>
            {(q.options || []).map((o, i) => (
              <button key={i} data-selected={selected.includes(i)} aria-pressed={selected.includes(i)} onClick={() => onSelect(i)}>{o.text}</button>
            ))}
          </div>
        </>
      ) : (<>
      <div className="mb-5 text-[15px] leading-relaxed"><Prompt html={q.prompt} L={L} /></div>
      {q.imageUrl && <QuestionImageToggle url={q.imageUrl} isVi={isVi} resetKey={q.id} />}
      <div className="space-y-2.5">
        {(q.options || []).map((o, i) => {
          const sel = selected.includes(i);
          return (
            <button key={i} className="exam-opt" data-selected={sel} data-multi={q.multiSelect} onClick={() => onSelect(i)}>
              <span className="exam-opt-mark">{sel ? <CheckIcon className="w-4 h-4" /> : letters[i]}</span>
              <ExamRichContent html={o.text} L={L} inline className="pt-0.5" />
            </button>
          );
        })}
      </div>
      </>)}
    </div>
  );
}

function CodeRunner({ exam, L, isVi, zipFile, setZipFile }: {
  exam: FullExam; L: 'en' | 'vi'; isVi: boolean; zipFile: File | null; setZipFile: (f: File | null) => void;
}) {
  return (
    <div className="space-y-4">
      {exam.attachmentUrl && (
        <a href={exam.attachmentUrl} download
          className="flex items-center gap-2 exam-card p-4 border-dashed hover:border-[var(--exam-accent)]">
          <ArrowDownTrayIcon className="w-5 h-5 text-[var(--exam-accent)]" />
          <span className="text-sm font-semibold text-[var(--exam-accent)]">{pickLang(exam.attachmentName || 'Download exam files (Given)|||Tải file đề (Given)', L)}</span>
          <span className="text-xs text-text-muted ml-auto">{isVi ? 'giải nén rồi làm' : 'extract & work on it'}</span>
        </a>
      )}
      {exam.questions.filter((q) => q.kind === 'CODE').map((q, i) => (
        <div key={q.id} className="exam-card p-5">
          <div className="text-sm font-semibold text-text-secondary mb-2">{isVi ? 'Câu' : 'Question'} {i + 1} · {q.points}{isVi ? 'đ' : ' pt'}{q.language ? ` · ${q.language}` : ''}</div>
          <div className="text-[15px] leading-relaxed"><Prompt html={q.prompt} L={L} /></div>
          {q.imageUrl && <QuestionImageToggle url={q.imageUrl} isVi={isVi} resetKey={q.id} className="my-3" />}
          {q.starterCode && (<div className="mt-3"><div className="text-xs text-text-muted mb-1">{isVi ? 'Mã cho sẵn' : 'Starter'}</div><pre className="exam-terminal">{q.starterCode}</pre></div>)}
          {q.expectedOutput && (<div className="mt-3"><div className="text-xs text-text-muted mb-1">{isVi ? 'Ví dụ / kết quả mong đợi' : 'Example / expected output'}</div><pre className="exam-terminal">{q.expectedOutput}</pre></div>)}
        </div>
      ))}
      <div className="exam-card p-5 border-dashed">
        <div className="flex items-center gap-2 font-semibold mb-2"><ArrowUpTrayIcon className="w-5 h-5 text-[var(--exam-accent)]" />{isVi ? 'Nộp bài (.zip)' : 'Submit (.zip)'}</div>
        <p className="text-sm text-text-secondary mb-3">{isVi ? 'Nén tất cả file mã nguồn (Q1.c, Q2.c…) thành 1 file .zip rồi tải lên. AI sẽ chấm từng câu theo đề + đáp án mẫu.' : 'Zip all your source files (Q1.c, Q2.c…) into one .zip and upload. AI grades each question against the spec + reference solution.'}</p>
        <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[var(--border-color)] cursor-pointer hover:border-[var(--exam-accent)] text-sm">
          <input type="file" accept=".zip" className="hidden" onChange={(e) => setZipFile(e.target.files?.[0] || null)} />
          {zipFile ? zipFile.name : (isVi ? 'Chọn file .zip' : 'Choose .zip file')}
        </label>
      </div>
    </div>
  );
}

/**
 * A CODE question living inside a multiple-choice paper (Progress Test).
 * The student types the answer right here — no zip upload — and the server
 * grades it with the same AI grader the PE papers use.
 */
function InlineCodeQuestion({ q, idx, total, L, isVi, value, onChange, flagged, onFlag }: {
  q: ExamTakingQuestion; idx: number; total: number; L: 'en' | 'vi'; isVi: boolean;
  value: string; onChange: (v: string) => void; flagged: boolean; onFlag: () => void;
}) {
  const lines = value ? value.split('\n').length : 0;
  return (
    <div className="exam-card p-5 sm:p-6">
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="text-sm font-semibold text-text-secondary flex items-center gap-2">
          <span>{isVi ? 'Câu' : 'Question'} {idx + 1}/{total} · {q.points}{isVi ? 'đ' : ' pt'}</span>
          <span className="exam-badge exam-badge-pe">{isVi ? 'Lập trình' : 'Coding'}{q.language ? ` · ${q.language}` : ''}</span>
        </div>
        <button onClick={onFlag} className={`flex items-center gap-1 text-xs px-2 py-1 rounded-lg border ${flagged ? 'border-[var(--exam-warn)] text-[var(--exam-warn)]' : 'border-[var(--border-color)] text-text-muted'}`}>
          <FlagIcon className="w-3.5 h-3.5" /> {isVi ? 'Đánh dấu' : 'Flag'}
        </button>
      </div>
      <div className="mb-4 text-[15px] leading-relaxed"><Prompt html={q.prompt} L={L} /></div>
      {q.imageUrl && <QuestionImageToggle url={q.imageUrl} isVi={isVi} resetKey={q.id} />}
      {q.expectedOutput && (
        <div className="mb-4">
          <div className="text-xs text-text-muted mb-1">{isVi ? 'Kết quả mong đợi' : 'Expected output'}</div>
          <pre className="exam-terminal">{q.expectedOutput}</pre>
        </div>
      )}
      <textarea value={value} onChange={(e) => onChange(e.target.value)} spellCheck={false}
        placeholder={isVi ? '// Viết code của bạn ở đây…' : '// Write your code here…'}
        className="w-full min-h-[300px] rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 font-mono text-[13.5px] leading-relaxed outline-none focus:border-[var(--exam-accent)] resize-y exam-scroll"
        onKeyDown={(e) => {
          // Tab inserts two spaces instead of leaving the editor.
          if (e.key !== 'Tab') return;
          e.preventDefault();
          const el = e.currentTarget;
          const s = el.selectionStart, t = el.selectionEnd;
          const next = value.slice(0, s) + '  ' + value.slice(t);
          onChange(next);
          requestAnimationFrame(() => { el.selectionStart = el.selectionEnd = s + 2; });
        }} />
      <div className="text-xs text-text-muted mt-2">
        {lines} {isVi ? 'dòng' : 'lines'} · {isVi ? 'Bài này do AI chấm theo tiêu chí' : 'Graded by AI against a rubric'}
      </div>
    </div>
  );
}

// Draw-a-diagram questions ("Draw a Context Diagram…", "…Use Case Diagram…",
// "…Conceptual ERD…") appear in SRS PE papers — a text box alone can't
// answer those, so these get an extra image-upload slot. Detected from the
// prompt text itself rather than a schema field: cheap, and every sampled
// diagram question does contain one of these words (verified against all 22
// SWR302 PE decks), while non-diagram questions (SRS template fill-in) don't.
const DIAGRAM_QUESTION_RE = /\b(diagram|erd)\b/i;

function WriteRunner({ q, idx, total, L, isVi, value, onChange, imageFile, onImageChange }: {
  q: ExamTakingQuestion; idx: number; total: number; L: 'en' | 'vi'; isVi: boolean; value: string; onChange: (v: string) => void;
  imageFile?: File; onImageChange: (f: File | null) => void;
}) {
  const words = value.trim() ? value.trim().split(/\s+/).length : 0;
  const isDiagram = DIAGRAM_QUESTION_RE.test(q.prompt);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!imageFile) { setPreviewUrl(null); return; }
    const u = URL.createObjectURL(imageFile);
    setPreviewUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [imageFile]);

  return (
    <div className="exam-card p-5 sm:p-6">
      <div className="flex items-center gap-2 mb-3">
        <DocumentTextIcon className="w-5 h-5 text-[var(--exam-accent)]" />
        <span className="text-sm font-semibold text-text-secondary">{isVi ? 'Câu' : 'Question'} {idx + 1}/{total} · {q.points}{isVi ? 'đ' : ' pt'}</span>
      </div>
      <div className="mb-4 text-[15px] leading-relaxed"><Prompt html={q.prompt} L={L} /></div>
      {q.imageUrl && <QuestionImageToggle url={q.imageUrl} isVi={isVi} resetKey={q.id} className="mb-4" />}
      {isDiagram && (
        <div className="mb-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4">
          <div className="text-sm font-semibold text-text-secondary mb-2">
            {isVi ? 'Tải ảnh sơ đồ đã vẽ (AI sẽ chấm theo ảnh này)' : 'Upload your drawn diagram (AI grades from this image)'}
          </div>
          {previewUrl ? (
            <div className="space-y-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={previewUrl} alt="diagram preview" className="max-h-72 rounded-lg border border-[var(--border-color)]" />
              <button onClick={() => onImageChange(null)} className="text-xs text-red-500 hover:underline">
                {isVi ? 'Xoá ảnh' : 'Remove image'}
              </button>
            </div>
          ) : (
            <label className="flex items-center gap-2 px-4 py-2 rounded-lg border border-dashed border-[var(--border-color)] cursor-pointer text-sm text-text-secondary hover:border-[var(--exam-accent)] w-fit">
              <ArrowUpTrayIcon className="w-4 h-4" />
              {isVi ? 'Chọn ảnh sơ đồ (PNG/JPG)' : 'Choose diagram image (PNG/JPG)'}
              <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden"
                onChange={(e) => onImageChange(e.target.files?.[0] ?? null)} />
            </label>
          )}
        </div>
      )}
      <textarea value={value} onChange={(e) => onChange(e.target.value)}
        placeholder={isVi
          ? (isDiagram ? 'Mô tả thêm sơ đồ (không bắt buộc)…' : 'Viết bài của bạn bằng tiếng Anh tại đây…')
          : (isDiagram ? 'Optionally describe the diagram in words…' : 'Write your answer in English here…')}
        className="w-full min-h-[320px] rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 text-[15px] leading-relaxed outline-none focus:border-[var(--exam-accent)] resize-y exam-scroll" />
      <div className="text-xs text-text-muted mt-2">{words} {isVi ? 'từ' : 'words'} · {isVi ? 'Viết bằng tiếng Anh' : 'Write in English'}</div>
    </div>
  );
}

function SpeakRunner({ exam, L, isVi, recordings, setRecordings, genPrompts, setGenPrompts }: {
  exam: FullExam; L: 'en' | 'vi';
  isVi: boolean; recordings: Record<string, Blob>; setRecordings: (fn: (r: Record<string, Blob>) => Record<string, Blob>) => void;
  genPrompts: Record<number, { text: string; imageUrl?: string }[]>; setGenPrompts: (fn: (g: Record<number, { text: string; imageUrl?: string }[]>) => Record<number, { text: string; imageUrl?: string }[]>) => void;
}) {
  const q = exam.questions.find((x) => x.kind === 'SPEAK')!;
  const [genLoading, setGenLoading] = useState(false);
  const prompts = (q.speakingPrompts?.length ? q.speakingPrompts : genPrompts[q.id]) || [];

  const genQuestions = async () => {
    setGenLoading(true);
    try {
      const r = await examApi.genSpeakingQuestions(q.id, 4);
      setGenPrompts((g) => ({ ...g, [q.id]: r.data.data }));
    } catch { toast.error(isVi ? 'Không tạo được câu hỏi' : 'Could not generate questions'); }
    finally { setGenLoading(false); }
  };

  return (
    <div className="space-y-4">
      <div className="exam-card p-5">
        <div className="text-sm font-semibold text-text-secondary mb-2">{isVi ? 'Đề nói' : 'Speaking task'} · {q.points}{isVi ? 'đ' : ' pt'}</div>
        <div className="text-[15px] leading-relaxed"><Prompt html={q.prompt} L={L} /></div>
      </div>
      {prompts.length === 0 && (
        <div className="exam-card p-5 text-center">
          <p className="text-sm text-text-secondary mb-3">{isVi ? 'Đề chưa có câu hỏi nói. Tạo câu hỏi từ đề để luyện thi:' : 'This paper has no speaking questions yet. Generate questions from the topic:'}</p>
          <button onClick={genQuestions} disabled={genLoading} className="px-4 py-2 rounded-lg text-white text-sm font-semibold disabled:opacity-60" style={{ background: 'linear-gradient(135deg, var(--exam-accent), var(--exam-accent-2))' }}>
            {genLoading ? (isVi ? 'Đang tạo…' : 'Generating…') : (isVi ? 'Tạo câu hỏi' : 'Generate questions')}
          </button>
        </div>
      )}
      {prompts.map((p, i) => (
        <Recorder key={i} index={i} text={giaiMaThucThe(pickLang(p.text, L))} imageUrl={p.imageUrl} isVi={isVi}
          blob={recordings[`${q.id}:${i}`]}
          onRecorded={(b) => setRecordings((r) => ({ ...r, [`${q.id}:${i}`]: b }))} />
      ))}
    </div>
  );
}

function Recorder({ index, text, imageUrl, isVi, blob, onRecorded }: {
  index: number; text: string; imageUrl?: string; isVi: boolean; blob?: Blob; onRecorded: (b: Blob) => void;
}) {
  const [recording, setRecording] = useState(false);
  const mediaRef = useRef<MediaRecorder | null>(null);
  const chunks = useRef<BlobPart[]>([]);
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    if (blob) { const u = URL.createObjectURL(blob); setUrl(u); return () => URL.revokeObjectURL(u); }
  }, [blob]);

  const startRec = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      chunks.current = [];
      mr.ondataavailable = (e) => { if (e.data.size) chunks.current.push(e.data); };
      mr.onstop = () => { onRecorded(new Blob(chunks.current, { type: 'audio/webm' })); stream.getTracks().forEach((t) => t.stop()); };
      mr.start();
      mediaRef.current = mr;
      setRecording(true);
    } catch { toast.error(isVi ? 'Không truy cập được micro' : 'Microphone access denied'); }
  };
  const stopRec = () => { mediaRef.current?.stop(); setRecording(false); };

  return (
    <div className="exam-card p-4">
      {imageUrl && (
        <AnhDePhongTo url={imageUrl} isVi={isVi} className="mb-3 w-full max-w-xs" imgClassName="w-full" />
      )}
      <div className="text-sm font-medium mb-3">{index + 1}. {text}</div>
      <div className="flex items-center gap-3">
        {!recording ? (
          <button onClick={startRec} className="flex items-center gap-2 px-4 py-2 rounded-lg border border-[var(--border-color)] hover:border-[var(--exam-accent)] text-sm"><MicrophoneIcon className="w-4 h-4 text-[var(--exam-danger)]" />{blob ? (isVi ? 'Thu lại' : 'Re-record') : (isVi ? 'Thu âm' : 'Record')}</button>
        ) : (
          <button onClick={stopRec} className="flex items-center gap-2 px-4 py-2 rounded-lg text-white text-sm" style={{ background: 'var(--exam-danger)' }}><StopIcon className="w-4 h-4" />{isVi ? 'Dừng' : 'Stop'}</button>
        )}
        {url && <audio src={url} controls className="h-9" />}
        {blob && <span className="exam-badge exam-badge-pass"><CheckIcon className="w-3.5 h-3.5" />{isVi ? 'Đã thu' : 'Recorded'}</span>}
      </div>
    </div>
  );
}
