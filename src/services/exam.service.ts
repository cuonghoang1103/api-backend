/**
 * Exam Room (Phòng thi) — core service.
 *
 * Covers the FE (multiple-choice, auto-graded) lifecycle end-to-end plus the
 * shared attempt plumbing that PE grading (exam.grading.service.ts) builds on:
 *   list exams for a course · start/resume an attempt · submit & auto-grade FE ·
 *   fetch an attempt for review · attempt history · admin CRUD of exams+questions.
 *
 * Bilingual content ("EN|||VI") is stored verbatim and rendered on the client
 * (pickLang) — the backend never splits it. Answer keys (correctIndexes,
 * explanation, sampleSolution, rubric) are STRIPPED from the taking payload and
 * only returned once an attempt is submitted.
 */
import { randomInt } from 'node:crypto';
import { prisma } from '../config/database.js';
import { AppError } from '../middleware/errorHandler.js';
import { gradeCode, type PeGradeResult } from './exam.grading.service.js';
import { baiDaLuu, thongKeDeThat, xemLaiMoPhong, MODE_STANDARD } from './exam/moPhong.service.js';
import { cauHinhMon, MO_PHONG_MON } from './exam/moPhongConfig.js';
import { thoiGianLamGiay } from './exam/thoiGianLam.js';
import { chupDe, dungAnhChup, ghepLuotCu, lichSuDe, type KetQuaCau } from './exam/ghepLuotCu.js';
import './exam/anhDe.js';
import { chuanCauAnh, chuanDeAnh, duDeCham, kieuDe, laCauAnh, soPhaiChon, tinhDapAn } from './exam/deAnh.js';
import { biAn, deHien, NGUON_KHO } from './exam/deAn.js';
import { chanDeDangThi, deDangThi } from './exam/khoaDeDangThi.js';
import { diemDat, diemDatCuaLuot, hocKyDe, loaiDe, ngonMon, nhanDe } from './exam/loaiDe.js';
import { themTraiDapAn, type CauCoLoiGiai } from './exam/traiDapAn.js';

// ── Shapes ────────────────────────────────────────────────────────────
export type ExamKind = 'FE' | 'PE';
export type PeType = 'CODE' | 'WRITE' | 'SPEAK';
export type QuestionKind = 'MCQ' | 'CODE' | 'WRITE' | 'SPEAK';

const num = (v: unknown): number => (v == null ? 0 : Number(v));

/** Public exam header (no questions). */
function examHeader(e: {
  id: number; courseId: number; kind: string; peType: string | null;
  title: string; description: string | null; code: string | null;
  durationMinutes: number; totalPoints: unknown; passMark: unknown;
  source: string; instructions: string | null;
  attachmentUrl?: string | null; attachmentName?: string | null;
  isPublished: boolean; sortOrder: number;
  _count?: { questions: number };
}, courseCode?: string | null, soCau?: number) {
  const k = kieuDe(e, courseCode, soCau ?? e._count?.questions ?? 0);
  return {
    id: e.id, courseId: e.courseId, kind: k.kind as ExamKind,
    peType: k.peType as PeType | null,
    // Loại đề và học kỳ suy từ mã đề (EX-01, EX-21); `nhan` là tên ngắn hai ngôn ngữ, không lẫn "Đề" ở bản Anh.
    loai: loaiDe(e), ky: hocKyDe(e)?.ky ?? null, nhan: nhanDe(e),
    title: e.title, description: e.description, code: e.code,
    durationMinutes: e.durationMinutes,
    totalPoints: num(e.totalPoints), passMark: diemDat(num(e.totalPoints)),
    source: e.source, instructions: e.instructions,
    attachmentUrl: e.attachmentUrl ?? null, attachmentName: e.attachmentName ?? null,
    isPublished: e.isPublished, sortOrder: e.sortOrder,
    questionCount: e._count?.questions ?? undefined,
  };
}

/** Strip answer keys — this is what a candidate is allowed to see mid-exam. */
function questionForTaking(q: {
  id: number; kind: string; sortOrder: number; points: unknown; prompt: string;
  imageUrl: string | null; options: unknown; correctIndexes: number[]; language: string | null;
  starterCode: string | null; expectedOutput: string | null; speakingPrompts: unknown; anhChe?: string | null;
}, phaiChon = 0) {
  const options = Array.isArray(q.options)
    ? (q.options as Array<{ text?: string }>).map((o) => ({ text: String(o?.text ?? '') }))
    : null;
  // Expose only HOW MANY options are correct (the prompt already says "choose
  // two…"), never WHICH ones — so the UI can render checkboxes vs radios.
  // Câu ảnh chưa có đáp án: theo dòng "Choose N answers" đọc từ ảnh; không đọc được (0) thì cho chọn nhiều.
  const dapAn = Array.isArray(q.correctIndexes) ? q.correctIndexes.length : 0;
  const chiAnh = q.kind === 'MCQ' && laCauAnh(q);
  const selectCount = dapAn || phaiChon || 1;
  return {
    id: q.id, kind: q.kind as QuestionKind, sortOrder: q.sortOrder,
    points: num(q.points), prompt: q.prompt, imageUrl: q.anhChe ?? q.imageUrl,
    options, selectCount, multiSelect: selectCount > 1 || (chiAnh && !dapAn && !phaiChon),
    chiAnh, coDapAn: q.kind !== 'MCQ' || dapAn > 0,
    language: q.language, starterCode: q.starterCode,
    expectedOutput: q.expectedOutput,
    speakingPrompts: Array.isArray(q.speakingPrompts) ? q.speakingPrompts : null,
  };
}

// ── Course resolution ─────────────────────────────────────────────────
async function resolveCourseId(courseIdOrSlug: string | number): Promise<number> {
  if (typeof courseIdOrSlug === 'number' || /^\d+$/.test(String(courseIdOrSlug))) {
    return Number(courseIdOrSlug);
  }
  const course = await prisma.course.findUnique({
    where: { slug: String(courseIdOrSlug) },
    select: { id: true },
  });
  if (!course) throw new AppError('Không tìm thấy khoá học', 404);
  return course.id;
}

// ── Public: list exams for a course (+ the caller's attempt summary) ───
export async function listExamsForCourse(courseIdOrSlug: string | number, userId?: number) {
  const courseId = await resolveCourseId(courseIdOrSlug);
  const exams = await prisma.exam.findMany({
    where: { courseId, ...(await deHien()) },
    include: { _count: { select: { questions: true } }, course: { select: { courseCode: true } } },
    orderBy: [{ kind: 'asc' }, { sortOrder: 'asc' }, { id: 'asc' }],
  });

  let attemptsByExam: Record<number, { attempts: number; bestScore: number | null; lastScore: number | null; passed: boolean; lastAttemptId: number | null; inProgressId: number | null; aiInProgressId: number | null }> = {};
  if (userId && exams.length) {
    const rows = await prisma.examAttempt.findMany({
      // Chỉ lượt STANDARD — lượt "Phòng thi mô phỏng" có lịch sử riêng (xem exam/moPhong.service.ts).
      where: { userId, examId: { in: exams.map((e) => e.id) }, mode: MODE_STANDARD },
      orderBy: { id: 'desc' },
      select: { id: true, examId: true, status: true, score: true, passed: true, aiAssisted: true },
    });
    for (const e of exams) {
      const mine = rows.filter((r) => r.examId === e.id);
      // CuongMini (untimed practice) never counts toward score history —
      // it's explicitly not a real, timed attempt (see startAttempt).
      const graded = mine.filter((r) => (r.status === 'SUBMITTED' || r.status === 'GRADED') && !r.aiAssisted);
      const scores = graded.map((r) => num(r.score));
      attemptsByExam[e.id] = {
        attempts: graded.length,
        bestScore: scores.length ? Math.max(...scores) : null,
        lastScore: graded.length ? num(graded[0].score) : null,
        passed: graded.some((r) => r.passed === true),
        lastAttemptId: graded.length ? graded[0].id : null,
        inProgressId: mine.find((r) => r.status === 'IN_PROGRESS' && !r.aiAssisted)?.id ?? null,
        aiInProgressId: mine.find((r) => r.status === 'IN_PROGRESS' && r.aiAssisted)?.id ?? null,
      };
    }
  }

  return exams.map((e) => ({ ...examHeader(e, e.course?.courseCode), my: attemptsByExam[e.id] ?? null }));
}

// ── Public: one exam ready to take (questions with keys stripped) ──────
export async function getExamForTaking(examId: number, userId?: number) {
  const tho = await prisma.exam.findUnique({
    where: { id: examId },
    include: {
      questions: { orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }] },
      course: { select: { courseCode: true, academyType: true, title: true, slug: true } },
    },
  });
  if (!tho || !tho.isPublished || await biAn(tho)) throw new AppError('Không tìm thấy đề thi', 404);
  const exam = chuanDeAnh(tho, tho.course?.courseCode);

  // 23/11/2026 (user duyệt): đề PE của môn có cấu hình PEA + EOS riêng (FER202) chỉ làm bài tính giờ ở
  // /exam/mo-phong — Phòng thi thường giữ phòng ôn CuongMini, nút "Bắt đầu thi" đổi thành lối sang PEA.
  const ma = exam.course?.academyType === 'FPT' ? (exam.course.courseCode || '').toUpperCase() : '';
  const peTaiPea = exam.kind === 'PE' && !!MO_PHONG_MON[ma]?.rieng ? ma : null; // đề FER202 lưu peType WRITE (gõ code trên trình duyệt)

  // Timed real attempts and untimed CuongMini attempts are separate, parallel
  // attempts on the same exam (see startAttempt) — report BOTH in-progress
  // ids separately so the intro screen shows the right button as "resume".
  let my: {
    attempts: number; bestScore: number | null; lastScore: number | null; passed: boolean;
    lastAttemptId: number | null; inProgressId: number | null; aiInProgressId: number | null;
  } | null = null;
  if (userId) {
    const rows = await prisma.examAttempt.findMany({
      where: { userId, examId, mode: MODE_STANDARD },
      orderBy: { id: 'desc' },
      select: { id: true, status: true, score: true, passed: true, aiAssisted: true },
    });
    const graded = rows.filter((r) => (r.status === 'SUBMITTED' || r.status === 'GRADED') && !r.aiAssisted);
    const scores = graded.map((r) => num(r.score));
    my = {
      attempts: graded.length,
      bestScore: scores.length ? Math.max(...scores) : null,
      lastScore: graded.length ? num(graded[0].score) : null,
      passed: graded.some((r) => r.passed === true),
      lastAttemptId: graded.length ? graded[0].id : null,
      inProgressId: rows.find((r) => r.status === 'IN_PROGRESS' && !r.aiAssisted)?.id ?? null,
      aiInProgressId: rows.find((r) => r.status === 'IN_PROGRESS' && r.aiAssisted)?.id ?? null,
    };
  }

  return {
    ...examHeader(tho, exam.course?.courseCode, exam.questions.length),
    instructions: exam.instructions,
    course: exam.course ? { courseCode: exam.course.courseCode, title: exam.course.title, slug: exam.course.slug } : null,
    my,
    peTaiPea,
    // Làm trên máy (hoặc gõ mã tại phòng) rồi nộp .zip, thay vì gõ bài viết.
    peZip: exam.kind === 'PE' && loaiDe(tho) === 'PE' && (exam.peType === 'CODE' || !!peTaiPea || !!ngonMon(exam.course?.courseCode)),
    ...dapAnDe(exam),
    questions: traDeChoNguoiLam(exam, exam.course?.courseCode),
  };
}

/** Câu cho người đang làm bài: không bao giờ kèm đáp án. `exam` đã qua chuanDeAnh. */
export function traDeChoNguoiLam(exam: { code: string | null; questions: Parameters<typeof questionForTaking>[0][] }, courseCode: string | null | undefined) {
  return exam.questions.map((q, i) => questionForTaking(q, laCauAnh(q) ? soPhaiChon(courseCode, exam.code, i, exam.questions.length) : 0));
}

/**
 * Lượt thi thật quá giờ mà chưa nộp: máy chủ thu bài bằng bản đã tự lưu và chấm, như phòng thi thật. Chưa chọn gì thì chỉ
 * đánh dấu hết giờ (không ghi 0 điểm cho một lượt chưa làm).
 */
export async function chotLuotHetGio(attemptId: number, userId: number): Promise<void> {
  const a = await loadOwnedAttempt(attemptId, userId);
  if (a.status !== 'IN_PROGRESS') return;
  const luu = (a.answers ?? {}) as Record<string, unknown>;
  const coLam = Object.values(luu).some((v) => (Array.isArray(v) ? v.length > 0 : typeof v === 'string' && v.trim().length > 0));
  // Đề đã đổi từ lần lưu cuối thì bài lưu có thể trỏ sang câu khác: không chấm, và không chụp đề mới gắn vào bài cũ.
  const nguyen = ghepLuotCu({ cau: a.exam.questions, perQuestion: [], answers: luu, luc: lucLamBai(a), lichSu: lichSuDe(a.exam.course, a.exam.kind, a.exam.code) })
    .every((x) => x.tinhTrang === 'DUNG');
  if (a.exam.kind === 'FE' && coLam && nguyen) {
    const chon: Record<string, number[]> = {}; const code: Record<string, string> = {};
    for (const [k, v] of Object.entries(luu)) if (Array.isArray(v)) chon[k] = v.map(Number); else if (typeof v === 'string') code[k] = v;
    await submitFinalExam(attemptId, userId, chon, code, { tuNop: 'may-chu' });
    return;
  }
  await prisma.examAttempt.update({
    where: { id: attemptId },
    data: { status: 'EXPIRED', submittedAt: new Date(), timeSpentSeconds: thoiGianLamGiay(a), ...(nguyen ? { deChup: chupDe(a.exam.questions) as unknown as object } : {}) },
  });
}

/** Đề trắc nghiệm chưa có đáp án nào thì chỉ cho luyện (không đồng hồ, không điểm). */
export function dapAnDe(exam: { kind: string; questions: Array<{ kind: string; prompt: string; correctIndexes: number[] }> }) {
  const mcq = exam.kind === 'FE' ? exam.questions.filter((q) => q.kind === 'MCQ') : [];
  const co = mcq.filter((q) => q.correctIndexes?.length);
  const coDapAn = mcq.length ? tinhDapAn(co.length, mcq.length) : 'DU';
  // thamKhao: đáp án đọc tự động từ trang đề gốc, chưa có người soát ⇒ điểm không được dùng để cấp chứng nhận.
  return { coDapAn, soDapAn: exam.questions.length - mcq.length + co.length, thamKhao: co.some(laCauAnh), chiLuyen: mcq.length > 0 && mcq.length === exam.questions.length && coDapAn === 'KHONG' };
}

// ── Attempts ──────────────────────────────────────────────────────────
/** Lúc bài làm được chốt (giây): lượt hết giờ thì là lần tự lưu cuối, không phải lúc hệ thống đánh dấu hết giờ. */
function lucLamBai(a: { status: string; startedAt: Date; submittedAt: Date | null; expiresAt: Date | null; progress: unknown }): number {
  const chuaNop = a.status === 'IN_PROGRESS' || a.status === 'EXPIRED';
  const luu = Date.parse(String((a.progress as { savedAt?: string } | null)?.savedAt ?? ''));
  return (chuaNop ? (luu || (a.expiresAt ?? a.startedAt).getTime()) : (a.submittedAt ?? a.startedAt).getTime()) / 1000;
}

export async function startAttempt(examId: number, userId: number, aiAssisted = false, daoThuTu = false) {
  const tho = await prisma.exam.findUnique({
    where: { id: examId },
    include: { questions: { orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }] }, course: { select: { courseCode: true, slug: true } } },
  });
  if (!tho || !tho.isPublished || await biAn(tho)) throw new AppError('Không tìm thấy đề thi', 404);
  const exam = chuanDeAnh(tho, tho.course?.courseCode);
  if (!exam.questions.length) throw new AppError('Đề này chưa có câu hỏi.', 400);
  const { chiLuyen } = dapAnDe(exam);
  // Phòng CuongMini cho xem đáp án ngay ⇒ không mở được khi đang thi tính giờ chính đề này.
  if (aiAssisted) await chanDeDangThi(userId, examId);

  // "Start Exam with CuongMini" is open to every account (20/09/2026 —
  // người dùng đổi ý: mọi tài khoản vào phòng CuongMini được, chỉ CHAT/hỏi
  // AI mới cần Pro — xem requireProForAi() ở exam.routes.ts, chỉ chặn
  // /ai/ask và /ai/ask-stream). Không kiểm Pro ở đây nữa.

  // Resume an unexpired in-progress attempt instead of spawning duplicates.
  // Filtered by aiAssisted too — a timed real attempt and an untimed
  // CuongMini attempt on the SAME exam are separate, parallel attempts;
  // resuming must never hand back the wrong one (a CuongMini click should
  // never silently resume a real ticking-clock attempt, or vice versa).
  const existing = await prisma.examAttempt.findFirst({
    where: { userId, examId, status: 'IN_PROGRESS', aiAssisted, mode: MODE_STANDARD },
    orderBy: { id: 'desc' },
  });
  const now = Date.now();
  if (existing && (!existing.expiresAt || existing.expiresAt.getTime() > now)) {
    // `saved`: bài đã tự lưu (PUT /attempts/:id/progress) — "Tiếp tục bài thi" không còn mất đáp án.
    return { attemptId: existing.id, startedAt: existing.startedAt, expiresAt: existing.expiresAt, serverNow: new Date(now), resumed: true, aiAssisted: existing.aiAssisted, saved: await baiDaLuu(existing.id) };
  }
  // Lượt cũ quá giờ mà chưa nộp: chốt bằng bài đã tự lưu rồi mới mở lượt mới.
  if (existing) await chotLuotHetGio(existing.id, userId);

  // CuongMini là phòng ôn tập, KHÔNG tính giờ — expiresAt=null tắt luôn đồng
  // hồ + tự nộp khi hết giờ ở frontend (cả hai đều gate trên `expiresAt &&`).
  const expiresAt = aiAssisted || chiLuyen ? null : new Date(now + exam.durationMinutes * 60_000);
  // Đảo thứ tự CÂU (12/12/2026, người dùng chọn ở hộp hỏi lúc bắt đầu): chỉ đề FE, chỉ thứ tự câu —
  // đáp án GIỮ NGUYÊN vì nhiều câu có ảnh chụp đề ghi sẵn A/B/C/D. Thứ tự lưu trong `progress.thuTuCau`
  // nên "Tiếp tục bài thi" ra đúng thứ tự cũ; đáp án vẫn lưu theo questionId nên chấm điểm không đổi.
  let thuTuCau: number[] | null = null;
  if (daoThuTu && exam.kind === 'FE') {
    thuTuCau = exam.questions.map((x) => x.id);
    for (let i = thuTuCau.length - 1; i > 0; i--) { // Fisher–Yates
      const j = randomInt(i + 1);
      [thuTuCau[i], thuTuCau[j]] = [thuTuCau[j], thuTuCau[i]];
    }
  }
  const created = await prisma.examAttempt.create({
    data: {
      userId, examId, status: 'IN_PROGRESS',
      startedAt: new Date(now), expiresAt,
      answers: {},
      gradingMode: exam.kind === 'FE' ? 'AUTO' : 'AI',
      aiAssisted,
      ...(thuTuCau ? { progress: { flags: [], idx: 0, thuTuCau } as object } : {}),
    },
  });
  return { attemptId: created.id, startedAt: created.startedAt, expiresAt: created.expiresAt, serverNow: new Date(now), resumed: false, aiAssisted: created.aiAssisted, thuTuCau };
}

/** Lượt làm theo lối cũ (gõ bài viết cho từng trang ảnh): giữ đề nguyên dạng để xem lại và nộp nốt được. */
const laLuotVietCu = (a: { answers: unknown; feedback: unknown }) => {
  const per = (a.feedback as { perQuestion?: Array<{ grade?: unknown }> } | null)?.perQuestion;
  return !!(a.answers as { essays?: unknown } | null)?.essays || (Array.isArray(per) && per.some((x) => x?.grade));
};

/** Load an attempt owned by the user (throws on mismatch). `tho` = không chuyển đề ảnh thành trắc nghiệm. */
export async function loadOwnedAttempt(attemptId: number, userId: number, tho = false) {
  const attempt = await prisma.examAttempt.findUnique({
    where: { id: attemptId },
    include: {
      exam: {
        include: {
          questions: { orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }] },
          course: { select: { courseCode: true, slug: true } },
        },
      },
    },
  });
  if (!attempt || attempt.userId !== userId) throw new AppError('Không tìm thấy bài thi', 404);
  if (tho || laLuotVietCu(attempt)) return attempt;
  return { ...attempt, exam: chuanDeAnh(attempt.exam, attempt.exam.course?.courseCode) };
}

// ── FE auto-grading ───────────────────────────────────────────────────
function sameSet(a: number[], b: number[]): boolean {
  if (a.length !== b.length) return false;
  const sa = [...a].sort((x, y) => x - y);
  const sb = [...b].sort((x, y) => x - y);
  return sa.every((v, i) => v === sb[i]);
}

/**
 * Submit a Final Exam / Progress Test. `answers` maps questionId -> selected
 * option indexes; MCQ scoring is all-or-nothing per question (standard FPTU
 * multiple-choice scoring).
 *
 * A paper may ALSO carry CODE questions (Progress Tests are 30 MCQ + 1–2 coding
 * questions in one sitting). Those come in through `codeAnswers`
 * (questionId -> source the student typed in the exam room) and are graded by
 * the same AI grader the PE papers use. If the AI is unavailable, the code
 * question is dropped from BOTH numerator and denominator rather than scored 0,
 * so an outage can never fail a student who answered the multiple-choice part.
 */
export async function submitFinalExam(
  attemptId: number,
  userId: number,
  answers: Record<string, number[]>,
  codeAnswers: Record<string, string> = {},
  integritySignals?: unknown,
) {
  const nopLuc = Date.now(); // trước khi AI chấm câu code
  const attempt = await loadOwnedAttempt(attemptId, userId);
  if (attempt.status !== 'IN_PROGRESS') throw new AppError('Bài thi đã nộp rồi', 409);
  if (attempt.exam.kind !== 'FE') throw new AppError('Đề này không phải trắc nghiệm', 400);

  const questions = attempt.exam.questions;
  let maxRaw = 0;
  let raw = 0;
  const perQuestion: Array<{
    questionId: number; points: number;
    correct?: boolean; selected?: number[];
    kind?: string; grade?: PeGradeResult; ungraded?: boolean;
  }> = [];

  for (const q of questions) {
    const points = num(q.points);

    if (q.kind === 'CODE') {
      const submitted = String(codeAnswers[String(q.id)] ?? '').trim();
      if (!submitted) {
        maxRaw += points;
        perQuestion.push({
          questionId: q.id, points, kind: 'CODE',
          grade: {
            score: 0, maxScore: points, percent: 0, verdict: 'fail',
            summary: 'No answer submitted for this question.|||Bạn chưa nộp bài cho câu này.',
            criteria: [], suggestions: [],
          },
        });
        continue;
      }
      try {
        const grade = await gradeCode({
          userId, points,
          prompt: q.prompt,
          language: q.language,
          expectedOutput: q.expectedOutput,
          sampleSolution: q.sampleSolution,
          rubric: q.rubric,
          submittedCode: submitted,
        });
        maxRaw += points;
        raw += grade.score;
        perQuestion.push({ questionId: q.id, points, kind: 'CODE', grade });
      } catch {
        // AI down / quota hit — don't punish the candidate: this question is
        // simply not part of the score. Flagged so the review page says so.
        perQuestion.push({ questionId: q.id, points, kind: 'CODE', ungraded: true });
      }
      continue;
    }

    const selected = Array.isArray(answers[String(q.id)]) ? answers[String(q.id)].map(Number) : [];
    const key = Array.isArray(q.correctIndexes) ? q.correctIndexes : [];
    // Câu chưa có đáp án (đề ảnh): giữ lựa chọn, không tính vào điểm, không ghi là sai.
    if (!key.length) { perQuestion.push({ questionId: q.id, points, selected, ungraded: true }); continue; }
    const correct = sameSet(selected, key);
    maxRaw += points;
    if (correct) raw += points;
    perQuestion.push({ questionId: q.id, points, correct, selected });
  }

  const mcqResults = perQuestion.filter((p) => p.kind !== 'CODE' && !p.ungraded);
  const chuaCoDapAn = perQuestion.filter((p) => p.kind !== 'CODE' && p.ungraded).length;
  const totalPoints = num(attempt.exam.totalPoints) || 10;
  // Không câu nào chấm được, hoặc chưa tới một nửa ⇒ không có điểm (null), không phải 0 điểm.
  const score = maxRaw && duDeCham(perQuestion.length - chuaCoDapAn, perQuestion.length) ? Math.round((raw / maxRaw) * totalPoints * 100) / 100 : null;
  const passed = score == null ? null : score >= diemDat(totalPoints);

  const updated = await prisma.examAttempt.update({
    where: { id: attemptId },
    data: {
      status: score == null ? 'SUBMITTED' : 'GRADED',
      submittedAt: new Date(),
      timeSpentSeconds: thoiGianLamGiay(attempt, nopLuc),
      score, maxScore: totalPoints, passed,
      answers: { ...answers, ...codeAnswers } as object,
      feedback: {
        perQuestion,
        correctCount: mcqResults.filter((p) => p.correct).length,
        total: mcqResults.length,
        ...(chuaCoDapAn ? { chuaCoDapAn } : {}),
      } as object,
      deChup: chupDe(questions) as unknown as object,
      integritySignals: (integritySignals ?? undefined) as object | undefined,
    },
  });
  return buildReview(updated.id, userId);
}

// ── Review (post-submit): answers + keys + explanations ───────────────
/**
 * Lượt CHƯA NỘP thì `GET /attempts/:id` không được mang đáp án (22/12/2026: trước đó gọi thẳng API giữa giờ thi là thấy
 * hết đáp án đúng, lời giải, bài mẫu, tiêu chí chấm). Giữ nguyên kiểu dữ liệu (mảng rỗng / null) để app cũ đọc được.
 * Phòng CuongMini xem đáp án từng câu qua `/ai/reveal`, luyện mô phỏng qua `/fe/check` — hai lối đó có chủ ý, giữ nguyên.
 */
export async function buildReview(attemptId: number, userId: number) {
  const attempt = await loadOwnedAttempt(attemptId, userId);
  // Lượt "Phòng thi mô phỏng": đề nằm trong ảnh chụp `paper`, không phải exam.questions.
  if (attempt.paper) {
    const xem = xemLaiMoPhong(attempt, examHeader(attempt.exam, attempt.exam.course?.courseCode, 0));
    // Chưa nộp thì đáp án đã bị bỏ trống ⇒ hàm này không nối gì.
    return { ...xem, questions: await themTraiDapAn(attempt.exam.courseId, userId, xem.questions as CauCoLoiGiai[]) as typeof xem.questions };
  }
  const answers = (attempt.answers ?? {}) as Record<string, unknown>;
  const feedback = (attempt.feedback ?? {}) as Record<string, unknown>;

  // The viewer's saved-question state for this exam (bookmark toggle + note).
  const bm = await prisma.examQuestionBookmark.findMany({
    where: { userId, examId: attempt.examId }, select: { questionId: true, note: true },
  });
  const bmByQ = new Map(bm.map((b) => [b.questionId, b.note]));

  // Đề có thể đã đổi sau lượt thi này (WEB-47): lượt mới đọc ảnh chụp, lượt cũ ghép lại và nói rõ câu nào không chắc.
  const daNop = attempt.status !== 'IN_PROGRESS';
  const chup = dungAnhChup(attempt.deChup, attempt.exam.questions);
  const per = (Array.isArray(feedback.perQuestion) ? feedback.perQuestion : []) as KetQuaCau[];
  const theoMa = new Map(per.map((x) => [x.questionId, x]));
  const cu = chup || !daNop ? null : ghepLuotCu({
    cau: attempt.exam.questions, perQuestion: per, answers,
    correctCount: typeof feedback.correctCount === 'number' ? feedback.correctCount : undefined,
    luc: lucLamBai(attempt),
    lichSu: lichSuDe(attempt.exam.course, attempt.exam.kind, attempt.exam.code),
  });
  const ds = chup ?? attempt.exam.questions.map((q) => ({ q, banCu: false, conCau: true }));

  const questions = ds.map(({ q, banCu, conCau }, i) => ({
    id: q.id, kind: q.kind as QuestionKind, sortOrder: q.sortOrder,
    points: num(q.points), prompt: q.prompt, imageUrl: daNop ? q.imageUrl : (q as { anhChe?: string | null }).anhChe ?? q.imageUrl,
    options: Array.isArray(q.options) ? q.options : null,
    correctIndexes: daNop && Array.isArray(q.correctIndexes) ? q.correctIndexes : [],
    explanation: daNop ? q.explanation : null,
    language: q.language, starterCode: q.starterCode,
    sampleSolution: daNop ? q.sampleSolution : null, expectedOutput: q.expectedOutput,
    rubric: daNop ? q.rubric ?? null : null,
    speakingPrompts: Array.isArray(q.speakingPrompts) ? q.speakingPrompts : null,
    // the candidate's own answer for this question
    myAnswer: cu ? cu[i].traLoi : (answers[String(q.id)] ?? theoMa.get(q.id)?.selected ?? null),
    // true ⇒ đề đã đổi sau lượt thi, không xác định được bạn đã chọn gì: trang phải nói rõ, không để như "bỏ trống".
    khongKhoiPhuc: cu ? cu[i].tinhTrang === 'KHONG_CHAC' : false,
    // Đang hiện bản đề lúc thi (đề nay đã khác) / đáp án của đề được sửa sau lượt thi.
    banCu, suaDapAn: cu ? cu[i].suaDapAn : false,
    bookmarked: bmByQ.has(q.id),
    bookmarkNote: bmByQ.get(q.id) ?? null,
    canSave: conCau,
    chiAnh: q.kind === 'MCQ' && laCauAnh(q),
  }));
  const soKhongKhoiPhuc = questions.filter((q) => q.khongKhoiPhuc).length;
  const perMoi = cu ? cu.flatMap((x) => (x.per ? [x.per] : [])) : per;

  // Thống kê theo chương/CLO cho đề FE thật đã nộp (câu đã được phân chương — sectionId). Có câu không ghép được thì
  // bỏ hẳn bảng: thiếu câu là số "đúng theo chương" sai.
  let chapterStats: ReturnType<typeof thongKeDeThat> = null;
  if (attempt.exam.kind === 'FE' && daNop && perMoi.length && !soKhongKhoiPhuc) {
    const sections = await prisma.courseSection.findMany({ where: { courseId: attempt.exam.courseId }, select: { id: true, title: true, sortOrder: true } });
    chapterStats = thongKeDeThat(ds.map((x) => x.q), perMoi as Array<{ questionId: number; correct?: boolean }>, sections, attempt.exam.course?.courseCode ?? null);
  }

  return {
    attempt: {
      id: attempt.id, examId: attempt.examId, status: attempt.status,
      startedAt: attempt.startedAt, submittedAt: attempt.submittedAt,
      timeSpentSeconds: attempt.timeSpentSeconds,
      score: attempt.score == null ? null : num(attempt.score),
      maxScore: attempt.maxScore == null ? null : num(attempt.maxScore),
      passed: attempt.passed, gradingMode: attempt.gradingMode,
      feedback: !daNop ? {} : cu && per.length ? { ...feedback, perQuestion: perMoi } : feedback,
    },
    mock: null,
    soKhongKhoiPhuc,
    chapterStats,
    cloTen: chapterStats ? cauHinhMon(attempt.exam.course?.courseCode)?.cloTen ?? {} : {},
    course: attempt.exam.course ? { courseCode: attempt.exam.course.courseCode, slug: attempt.exam.course.slug } : null,
    exam: {
      ...examHeader(attempt.exam, attempt.exam.course?.courseCode, attempt.exam.questions.length),
      thamKhao: dapAnDe(attempt.exam).thamKhao,
      kind: attempt.exam.kind as ExamKind, peType: (attempt.exam.peType || null) as PeType | null,
      passMark: diemDatCuaLuot(num(attempt.exam.totalPoints), attempt.score == null ? null : num(attempt.score), attempt.passed),
    },
    examBookmarked: !!(await prisma.examBookmark.findUnique({ where: { uk_exam_bookmark: { userId, examId: attempt.examId } }, select: { id: true } })),
    questions: daNop ? await themTraiDapAn(attempt.exam.courseId, userId, questions) : questions,
  };
}

// ── Attempt history ───────────────────────────────────────────────────
export async function listMyAttempts(userId: number, examId?: number, dangLam = false) {
  const rows = await prisma.examAttempt.findMany({
    // Bài đang dở: chỉ lượt STANDARD (app iOS/desktop "làm tiếp" bằng /exams/:id — lượt mô phỏng mở ở web /exam/mo-phong).
    where: { userId, ...(examId ? { examId } : {}), status: dangLam ? 'IN_PROGRESS' : { in: ['SUBMITTED', 'GRADED', 'EXPIRED'] }, ...(dangLam ? { mode: MODE_STANDARD } : {}) },
    orderBy: [{ submittedAt: { sort: 'desc', nulls: 'last' } }, { id: 'desc' }],
    // Chọn đúng cột cần: `de_chup`/`paper`/`feedback` nặng hàng chục KB mỗi lượt.
    select: {
      id: true, examId: true, status: true, submittedAt: true, timeSpentSeconds: true, score: true, maxScore: true, passed: true,
      gradingMode: true, aiAssisted: true, startedAt: true, expiresAt: true, mode: true,
      exam: {
        select: {
          id: true, title: true, kind: true, peType: true, code: true, courseId: true, totalPoints: true, _count: { select: { questions: true } },
          course: { select: { title: true, slug: true, courseCode: true, semester: { select: { name: true, ordinal: true, code: true } } } },
        },
      },
    },
    take: 200,
  });
  // Which of these exams the user has bookmarked (single query).
  const examIds = [...new Set(rows.map((r) => r.examId))];
  const marks = examIds.length
    ? await prisma.examBookmark.findMany({ where: { userId, examId: { in: examIds } }, select: { examId: true } })
    : [];
  const marked = new Set(marks.map((m) => m.examId));
  return rows.map((r) => ({
    id: r.id, examId: r.examId, status: r.status,
    submittedAt: r.submittedAt, timeSpentSeconds: r.timeSpentSeconds,
    score: r.score == null ? null : num(r.score),
    maxScore: r.maxScore == null ? null : num(r.maxScore),
    passed: r.passed, gradingMode: r.gradingMode,
    // aiAssisted: lượt luyện cùng CuongMini — app tách khỏi lịch sử thi thật. startedAt/expiresAt: để "làm tiếp".
    aiAssisted: r.aiAssisted, startedAt: r.startedAt, expiresAt: r.expiresAt,
    // STANDARD | MOCK_EXAM | MOCK_PRACTICE — lượt mô phỏng mở bằng /exam/mo-phong/… khi còn dở.
    mode: r.mode,
    bookmarked: marked.has(r.examId),
    exam: {
      id: r.exam.id, title: r.exam.title, ...kieuDe(r.exam, r.exam.course?.courseCode, r.exam._count.questions), nhan: nhanDe(r.exam),
      code: r.exam.code, courseId: r.exam.courseId,
      passMark: diemDatCuaLuot(num(r.exam.totalPoints), r.score == null ? null : num(r.score), r.passed), totalPoints: num(r.exam.totalPoints),
      course: r.exam.course ? { title: r.exam.course.title, slug: r.exam.course.slug, courseCode: r.exam.course.courseCode } : null,
      semester: r.exam.course?.semester ? { name: r.exam.course.semester.name, ordinal: r.exam.course.semester.ordinal, code: r.exam.course.semester.code } : null,
    },
  }));
}

/** Delete one of the caller's own attempts (history cleanup). */
export async function deleteMyAttempt(attemptId: number, userId: number) {
  const attempt = await prisma.examAttempt.findUnique({ where: { id: attemptId }, select: { id: true, userId: true } });
  if (!attempt || attempt.userId !== userId) throw new AppError('Không tìm thấy bài thi', 404);
  await prisma.examAttempt.delete({ where: { id: attemptId } });
  return { deleted: true };
}

// ── Bookmarks: whole exam ("Đề đã lưu") ───────────────────────────────
export async function toggleExamBookmark(examId: number, userId: number) {
  const exam = await prisma.exam.findUnique({ where: { id: examId }, select: { id: true } });
  if (!exam) throw new AppError('Không tìm thấy đề thi', 404);
  const existing = await prisma.examBookmark.findUnique({ where: { uk_exam_bookmark: { userId, examId } } });
  if (existing) {
    await prisma.examBookmark.delete({ where: { id: existing.id } });
    return { bookmarked: false };
  }
  await prisma.examBookmark.create({ data: { userId, examId } });
  return { bookmarked: true };
}

export async function listMyExamBookmarks(userId: number) {
  const rows = await prisma.examBookmark.findMany({
    where: { userId },
    orderBy: { id: 'desc' },
    include: {
      exam: {
        select: {
          id: true, kind: true, peType: true, title: true, code: true, durationMinutes: true,
          totalPoints: true, passMark: true, courseId: true,
          _count: { select: { questions: true } },
          course: { select: { title: true, slug: true, courseCode: true, semester: { select: { name: true, ordinal: true, code: true } } } },
        },
      },
    },
  });
  return rows.map((b) => ({
    id: b.id, createdAt: b.createdAt, examId: b.exam.id,
    exam: {
      id: b.exam.id, ...kieuDe(b.exam, b.exam.course?.courseCode, b.exam._count.questions), title: b.exam.title, code: b.exam.code,
      loai: loaiDe(b.exam), ky: hocKyDe(b.exam)?.ky ?? null, nhan: nhanDe(b.exam),
      durationMinutes: b.exam.durationMinutes, totalPoints: num(b.exam.totalPoints), passMark: diemDat(num(b.exam.totalPoints)),
      questionCount: b.exam._count.questions, courseId: b.exam.courseId,
    },
    course: b.exam.course ? { title: b.exam.course.title, slug: b.exam.course.slug, courseCode: b.exam.course.courseCode } : null,
    semester: b.exam.course?.semester ? { name: b.exam.course.semester.name, ordinal: b.exam.course.semester.ordinal, code: b.exam.course.semester.code } : null,
  }));
}

// ── Bookmarks: single question ("Sổ tay ôn tập" — câu đã lưu) ──────────
export async function toggleQuestionBookmark(questionId: number, userId: number, note?: string) {
  const q = await prisma.examQuestion.findUnique({ where: { id: questionId }, select: { id: true, examId: true } });
  if (!q) throw new AppError('Không tìm thấy câu hỏi', 404);
  const existing = await prisma.examQuestionBookmark.findUnique({ where: { uk_exam_question_bookmark: { userId, questionId } } });
  if (existing) {
    await prisma.examQuestionBookmark.delete({ where: { id: existing.id } });
    return { bookmarked: false };
  }
  await prisma.examQuestionBookmark.create({ data: { userId, questionId, examId: q.examId, note: note?.trim() || null } });
  return { bookmarked: true };
}

/** Đưa mọi câu làm sai (kể cả bỏ trống) của một lượt đã nộp vào sổ tay; câu đã có sẵn thì giữ nguyên ghi chú. */
export async function luuCauSai(attemptId: number, userId: number) {
  const a = await prisma.examAttempt.findUnique({ where: { id: attemptId }, select: { userId: true, status: true, feedback: true } });
  if (!a || a.userId !== userId) throw new AppError('Không tìm thấy bài thi', 404);
  if (a.status === 'IN_PROGRESS') throw new AppError('Nộp bài trước đã', 409);
  const per = ((a.feedback as { perQuestion?: KetQuaCau[] } | null)?.perQuestion ?? []).filter((x) => x.correct === false).map((x) => Number(x.questionId));
  // Câu quiz Academy trong đề trộn có mã âm, không có dòng ExamQuestion.
  const co = await prisma.examQuestion.findMany({ where: { id: { in: per.filter((x) => x > 0) }, exam: { source: { not: NGUON_KHO } } }, select: { id: true, examId: true } });
  const r = await prisma.examQuestionBookmark.createMany({ data: co.map((q) => ({ userId, questionId: q.id, examId: q.examId })), skipDuplicates: true });
  return { them: r.count, tong: co.length, cauIds: co.map((q) => q.id) };
}

/** Update just the personal note on an existing question bookmark. */
export async function updateQuestionBookmarkNote(questionId: number, userId: number, note: string) {
  const existing = await prisma.examQuestionBookmark.findUnique({ where: { uk_exam_question_bookmark: { userId, questionId } } });
  if (!existing) throw new AppError('Câu này chưa được lưu', 404);
  await prisma.examQuestionBookmark.update({ where: { id: existing.id }, data: { note: note?.trim() || null } });
  return { updated: true };
}

/** All the caller's saved questions, enriched for foldering by semester → subject. */
export async function listMyQuestionBookmarks(userId: number) {
  const rows = await prisma.examQuestionBookmark.findMany({
    where: { userId, exam: { source: { not: NGUON_KHO } } }, // câu đã ẩn: dấu trang vẫn còn, chỉ không hiện
    orderBy: { id: 'desc' },
    include: {
      question: {
        select: {
          id: true, kind: true, sortOrder: true, points: true, prompt: true, imageUrl: true, options: true,
          correctIndexes: true, explanation: true, language: true, sampleSolution: true, expectedOutput: true,
        },
      },
      exam: {
        select: {
          id: true, kind: true, peType: true, title: true, code: true, courseId: true,
          course: { select: { title: true, slug: true, courseCode: true, semester: { select: { name: true, ordinal: true, code: true } } } },
        },
      },
    },
  });
  // Câu của đề đang thi tính giờ chưa nộp: vẫn thấy đề, chưa thấy đáp án.
  const dangThi = rows.length ? await deDangThi(userId) : null;
  const ra = rows.map((b0) => ({ ...b0, khoa: !!dangThi?.coCau({ ...b0.question, examId: b0.examId }), question: chuanCauAnh(b0.question, b0.exam, b0.exam.course?.courseCode) })).map((b) => ({
    khoa: b.khoa,
    id: b.id, note: b.note, createdAt: b.createdAt, questionId: b.questionId, examId: b.examId,
    question: {
      chiAnh: b.question.chiAnh, so: b.question.sortOrder + 1,
      id: b.question.id, kind: b.question.kind, points: num(b.question.points),
      prompt: b.question.prompt, imageUrl: b.question.imageUrl,
      options: Array.isArray(b.question.options) ? b.question.options : null,
      correctIndexes: !b.khoa && Array.isArray(b.question.correctIndexes) ? b.question.correctIndexes : [],
      explanation: b.khoa ? null : b.question.explanation, language: b.question.language,
      sampleSolution: b.khoa ? null : b.question.sampleSolution, expectedOutput: b.question.expectedOutput,
    },
    exam: { id: b.exam.id, kind: b.exam.kind, peType: b.exam.peType, title: b.exam.title, code: b.exam.code, courseId: b.exam.courseId, loai: loaiDe(b.exam), ky: hocKyDe(b.exam)?.ky ?? null, nhan: nhanDe(b.exam) },
    course: b.exam.course ? { title: b.exam.course.title, slug: b.exam.course.slug, courseCode: b.exam.course.courseCode } : null,
    semester: b.exam.course?.semester ? { name: b.exam.course.semester.name, ordinal: b.exam.course.semester.ordinal, code: b.exam.course.semester.code } : null,
  }));
  // Câu đang khoá không có đáp án nên không có lời chú.
  const theoMon = new Map<number, typeof ra>();
  for (const x of ra) if (x.exam.courseId) theoMon.set(x.exam.courseId, [...(theoMon.get(x.exam.courseId) ?? []), x]);
  for (const [courseId, ds] of theoMon) (await themTraiDapAn(courseId, userId, ds.map((x) => x.question))).forEach((q, i) => { ds[i].question = q; });
  return ra;
}

// ─────────────────────────────────────────────────────────────────────
// Admin CRUD
// ─────────────────────────────────────────────────────────────────────
export async function adminListExams(courseId?: number) {
  const exams = await prisma.exam.findMany({
    where: courseId ? { courseId } : {},
    include: { _count: { select: { questions: true, attempts: true } }, course: { select: { id: true, title: true, courseCode: true, slug: true } } },
    orderBy: [{ courseId: 'asc' }, { kind: 'asc' }, { sortOrder: 'asc' }],
  });
  return exams.map((e) => ({
    ...examHeader(e),
    attemptCount: e._count.attempts,
    course: e.course,
  }));
}

export async function adminGetExam(examId: number) {
  const exam = await prisma.exam.findUnique({
    where: { id: examId },
    include: { questions: { orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }] } },
  });
  if (!exam) throw new AppError('Không tìm thấy đề thi', 404);
  return exam;
}

type ExamInput = Partial<{
  courseId: number; kind: string; peType: string | null; title: string;
  description: string | null; code: string | null; durationMinutes: number;
  totalPoints: number; passMark: number; shuffleQuestions: boolean;
  shuffleOptions: boolean; source: string; instructions: string | null;
  attachmentUrl: string | null; attachmentName: string | null;
  isPublished: boolean; sortOrder: number;
}>;

export async function adminCreateExam(input: ExamInput) {
  if (!input.courseId) throw new AppError('courseId là bắt buộc', 400);
  if (!input.title) throw new AppError('title là bắt buộc', 400);
  return prisma.exam.create({
    data: {
      courseId: input.courseId,
      kind: input.kind ?? 'FE',
      peType: input.peType ?? null,
      title: input.title,
      description: input.description ?? null,
      code: input.code ?? null,
      durationMinutes: input.durationMinutes ?? 60,
      totalPoints: input.totalPoints ?? 10,
      passMark: input.passMark ?? 4,
      shuffleQuestions: input.shuffleQuestions ?? false,
      shuffleOptions: input.shuffleOptions ?? false,
      source: input.source ?? 'SAMPLE',
      instructions: input.instructions ?? null,
      attachmentUrl: input.attachmentUrl ?? null,
      attachmentName: input.attachmentName ?? null,
      isPublished: input.isPublished ?? false,
      sortOrder: input.sortOrder ?? 0,
    },
  });
}

export async function adminUpdateExam(examId: number, input: ExamInput) {
  await adminGetExam(examId);
  return prisma.exam.update({ where: { id: examId }, data: { ...input } as object });
}

export async function adminDeleteExam(examId: number) {
  await adminGetExam(examId);
  await prisma.exam.delete({ where: { id: examId } }); // cascades questions + attempts
  return { deleted: true };
}

type QuestionInput = Partial<{
  kind: string; sortOrder: number; points: number; prompt: string;
  imageUrl: string | null; options: unknown; correctIndexes: number[];
  explanation: string | null; language: string | null; starterCode: string | null;
  sampleSolution: string | null; expectedOutput: string | null; rubric: unknown;
  speakingPrompts: unknown;
}>;

export async function adminUpsertQuestion(examId: number, questionId: number | null, input: QuestionInput) {
  await adminGetExam(examId);
  const data = {
    kind: input.kind ?? 'MCQ',
    sortOrder: input.sortOrder ?? 0,
    points: input.points ?? 1,
    prompt: input.prompt ?? '',
    imageUrl: input.imageUrl ?? null,
    options: (input.options ?? undefined) as object | undefined,
    correctIndexes: Array.isArray(input.correctIndexes) ? input.correctIndexes : [],
    explanation: input.explanation ?? null,
    language: input.language ?? null,
    starterCode: input.starterCode ?? null,
    sampleSolution: input.sampleSolution ?? null,
    expectedOutput: input.expectedOutput ?? null,
    rubric: (input.rubric ?? undefined) as object | undefined,
    speakingPrompts: (input.speakingPrompts ?? undefined) as object | undefined,
  };
  if (questionId) {
    const existing = await prisma.examQuestion.findFirst({ where: { id: questionId, examId } });
    if (!existing) throw new AppError('Không tìm thấy câu hỏi', 404);
    return prisma.examQuestion.update({ where: { id: questionId }, data });
  }
  return prisma.examQuestion.create({ data: { examId, ...data } });
}

export async function adminDeleteQuestion(examId: number, questionId: number) {
  const existing = await prisma.examQuestion.findFirst({ where: { id: questionId, examId } });
  if (!existing) throw new AppError('Không tìm thấy câu hỏi', 404);
  await prisma.examQuestion.delete({ where: { id: questionId } });
  return { deleted: true };
}
