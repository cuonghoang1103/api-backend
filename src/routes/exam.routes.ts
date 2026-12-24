/**
 * Exam Room (Phòng thi) API — /api/v1/exams
 *
 * Public:   list published exams (smoke-testable), list per course.
 * Auth:     take an exam, start/resume an attempt, submit FE (auto) or PE
 *           (code .zip / English essay / speaking audio → AI graded), history,
 *           review a finished attempt.
 * Admin:    full CRUD of exams + questions (answer keys live only here).
 */
import { khungAiBan } from '../services/llm/loiCongAi.js';
import { docCauHoi, docLichSu } from '../utils/cauHoiAi.js';
import { Router, Response } from 'express';
import multer from 'multer';
import { authenticate, optionalAuth, requireAdmin } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { prisma } from '../config/database.js';
import { putObject } from '../config/r2.js';
import type { ApiResponse } from '../types/index.js';
import * as examSvc from '../services/exam.service.js';
import {
  gradeCode, gradeWrite, gradeSpeaking, extractCodeFromZip,
  transcribeExamAudio, generateSpeakingQuestions, type PeGradeResult,
} from '../services/exam.grading.service.js';
import { tinHieuKhachDong } from '../utils/khachDong.js';
import { askExamTutor, askExamTutorStream, revealAnswer, getRelatedLesson, docTutorMode, type TutorProvider } from '../services/examTutor.service.js';
import { isProEffective, laAdmin } from '../services/pro.service.js';
import { docBinhLuan, createComment, updateComment, deleteComment } from '../services/examComment.service.js';
import { lamLaiCau, luuTienDo } from '../services/exam/moPhong.service.js';
import { chupDe } from '../services/exam/ghepLuotCu.js';
import { thoiGianLamGiay } from '../services/exam/thoiGianLam.js';
import { deHien, docDeAn, doiAn } from '../services/exam/deAn.js';
import { deDangThi } from '../services/exam/khoaDeDangThi.js';
import { hoiCuaLuot, lichSuHoi, xoaLuotHoi } from '../services/exam/lichSuHoi.js';
import { kieuDe } from '../services/exam/deAnh.js';
import { datNgayThi, deCuaMon, dsMon, monCuaToi, quenDsMon } from '../services/exam/dsMon.service.js';
import { lichSuThi } from '../services/exam/lichSu.js';
import { anhDangThi } from '../services/exam/anhDe.js';
import { timMon } from '../services/exam/moPhong.service.js';
import { ghiTuThuoc, tuCuaMon, tuThuoc } from '../services/exam/tuKhoa.js';
import { dichPhong, kiemPhong, layPhong, nopPhong, themBanChu } from '../services/exam/phong.service.js';
import { diemDat, hocKyDe, loaiDe, nhanDe } from '../services/exam/loaiDe.js';
import { themTraiDapAn } from '../services/exam/traiDapAn.js';

const router = Router();
const zipUpload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 30 * 1024 * 1024 } });
const audioUpload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 20 * 1024 * 1024, files: 12 } });
// One optional diagram image per WRITE question (field name `image_<questionId>`,
// see WriteRunner in ExamRoomClient.tsx) — SRS PE papers ask students to draw a
// Context/Use-Case/ERD diagram, which isn't something a text box can capture.
const diagramUpload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 8 * 1024 * 1024, files: 10 } });
const IMAGE_MIME = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif']);

const num = (v: unknown): number => (v == null ? 0 : Number(v));

// ─────────────────────────────────────────────────────────────────────
// Public
// ─────────────────────────────────────────────────────────────────────

// Smoke-testable list of published exams, enriched with course + semester so
// the /exam portal can group them without extra round-trips.
router.get('/', async (_req, res: Response<ApiResponse>, next) => {
  try {
    const exams = await prisma.exam.findMany({
      where: await deHien(),
      select: {
        id: true, courseId: true, kind: true, peType: true, title: true, code: true,
        durationMinutes: true, totalPoints: true, passMark: true, sortOrder: true, source: true,
        course: {
          select: {
            title: true, slug: true, courseCode: true,
            semester: { select: { name: true, ordinal: true, code: true } },
          },
        },
        _count: { select: { questions: true } },
      },
      orderBy: [{ courseId: 'asc' }, { kind: 'asc' }, { sortOrder: 'asc' }],
      // Trần cứng 800 từng có ở đây — nội dung đã vượt qua nó (844 đề published
      // lúc phát hiện, 05/09/2026): mọi đề rơi SAU vị trí 800 theo thứ tự
      // courseId ASC (tức các course tạo GẦN ĐÂY, courseId lớn — MMA301 vừa
      // thêm hôm nay là nạn nhân đầu tiên bị người dùng phát hiện) biến mất
      // KHỎI DANH SÁCH môn trong Phòng thi mà không có lỗi/cảnh báo nào. Đây
      // là metadata nhẹ (không phải nội dung câu hỏi), response ~330KB cho
      // ~840 dòng — bỏ trần thay vì nâng con số, vì nội dung Exam Room còn
      // tiếp tục lớn (đang làm Kỳ 7-8-9).
    });
    const data = exams.map((e) => ({
      id: e.id, courseId: e.courseId, ...kieuDe(e, e.course?.courseCode, e._count.questions),
      loai: loaiDe(e), ky: hocKyDe(e)?.ky ?? null, nhan: nhanDe(e),
      title: e.title, code: e.code, durationMinutes: e.durationMinutes,
      totalPoints: Number(e.totalPoints), passMark: diemDat(Number(e.totalPoints)),
      source: e.source, // REAL | SAMPLE — app iOS lọc "đề thật / đề mẫu" (22/10/2026)
      questionCount: e._count.questions,
      course: e.course ? { title: e.course.title, slug: e.course.slug, courseCode: e.course.courseCode } : null,
      semester: e.course?.semester ? { name: e.course.semester.name, ordinal: e.course.semester.ordinal, code: e.course.semester.code } : null,
    }));
    res.set('Cache-Control', 'public, max-age=120, stale-while-revalidate=300');
    res.json({ success: true, data });
  } catch (e) { next(e); }
});

// Trang chọn môn: một dòng tổng hợp mỗi môn (EX-12). Phần riêng của người học tách ra để danh sách chung cache được.
// Ảnh trang đề đã xoá đáp án, cho lúc đang thi. Công khai vì thẻ <img> không gửi token; mã trong đường dẫn có chữ ký.
router.get('/anh/:ma', async (req, res, next) => {
  try {
    const b = await anhDangThi(req.params.ma);
    res.set({ 'Content-Type': 'image/webp', 'Cache-Control': 'public, max-age=604800', 'Cross-Origin-Resource-Policy': 'cross-origin' }).send(b);
  } catch (e) { next(e); }
});

router.get('/subjects', async (_req, res: Response<ApiResponse>, next) => {
  try {
    const data = await dsMon();
    res.set('Cache-Control', 'public, max-age=120, stale-while-revalidate=300');
    res.json({ success: true, data });
  } catch (e) { next(e); }
});
router.get('/subjects/mine', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try { res.json({ success: true, data: await monCuaToi(req.userId!) }); } catch (e) { next(e); }
});
// Ngày thi người học tự đặt cho một môn: { ma, ngay: 'YYYY-MM-DD' | null, loai }.
router.put('/ngay-thi', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try { res.json({ success: true, data: await datNgayThi(req.userId!, req.body ?? {}) }); } catch (e) { next(e); }
});
// Từ khoá của cả môn (ôn thẻ) và danh sách từ đã đánh dấu thuộc: { them: ['en:matrix'], bo: [] }.
router.get('/subjects/:ma/tu', optionalAuth, async (req, res: Response<ApiResponse>, next) => {
  try { const m = await timMon(req.params.ma); res.json({ success: true, data: await tuCuaMon(m.id, m.ma, m.ma === m.slug ? null : m.ma) }); } catch (e) { next(e); }
});
router.get('/tu-thuoc', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try { res.json({ success: true, data: await tuThuoc(req.userId!) }); } catch (e) { next(e); }
});
router.put('/tu-thuoc', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try { res.json({ success: true, data: await ghiTuThuoc(req.userId!, req.body ?? {}) }); } catch (e) { next(e); }
});
router.get('/subjects/:ma/papers', optionalAuth, async (req, res: Response<ApiResponse>, next) => {
  try { res.json({ success: true, data: await deCuaMon(req.params.ma, req.userId ?? undefined) }); } catch (e) { next(e); }
});

// ── Luyện theo CHƯƠNG (Academy) ──────────────────────────────────────────
// Câu hỏi Exam Room được gán về CourseSection (ExamQuestion.sectionId, điền dần
// bằng scripts/exam-classify-chapters.mjs). Hai route dưới để trang học bài
// "học chương nào luyện câu chương đó".

// Số câu ĐÃ GÁN theo từng chương của một khoá → { [sectionId]: count }.
// Roadmap gọi 1 lần/khoá để hiện "N câu" và ẩn link khi 0.
router.get('/practice/section-counts/:courseId', async (req, res: Response<ApiResponse>, next) => {
  try {
    const courseId = Number(req.params.courseId);
    if (!Number.isInteger(courseId)) return next(new AppError('courseId không hợp lệ', 400));
    const rows = await prisma.examQuestion.groupBy({
      by: ['sectionId'],
      where: { sectionId: { not: null }, exam: { courseId, ...(await deHien()) } },
      _count: { _all: true },
    });
    const data: Record<number, number> = {};
    for (const r of rows) if (r.sectionId != null) data[r.sectionId] = r._count._all;
    res.set('Cache-Control', 'public, max-age=120, stale-while-revalidate=300');
    res.json({ success: true, data });
  } catch (e) { next(e); }
});

// Khử trùng câu hỏi theo đề bài chuẩn hoá — nhiều đề thật lặp lại cùng một câu.
// Dùng chung cho ba route luyện chương bên dưới: đếm và phục vụ phải khử trùng
// Y HỆT nhau, không thì khối đầu trang hứa "210 câu" mà bấm vào chỉ có 164.
const normPrompt = (s: string | null) => String(s || '').replace(/\s+/g, ' ').trim().toLowerCase().slice(0, 300);

// Tóm tắt MỘT chương cho khối "Quiz & thực hành chương" ở đầu trang quiz:
// số câu trắc nghiệm (MCQ) và số bài thực hành (WRITE/CODE) SAU khi khử trùng —
// đúng con số người học sẽ nhận khi bấm vào. `section-counts` ở trên đếm thô
// (gộp cả PE lẫn câu trùng) nên không dùng được cho nhãn "Làm tất cả N câu".
// Không cần đăng nhập: chỉ là hai con số, không lộ đề.
router.get('/practice/by-section/:sectionId(\\d+)/summary', async (req, res: Response<ApiResponse>, next) => {
  try {
    const sectionId = Number(req.params.sectionId);
    const qs = await prisma.examQuestion.findMany({
      where: { sectionId, exam: await deHien() },
      select: { kind: true, prompt: true },
    });
    const mcq = new Set<string>();
    const pe = new Set<string>();
    for (const q of qs) {
      const k = normPrompt(q.prompt);
      if (!k) continue;
      (q.kind === 'MCQ' ? mcq : pe).add(k);
    }
    res.set('Cache-Control', 'public, max-age=120, stale-while-revalidate=300');
    res.json({ success: true, data: { mcq: mcq.size, pe: pe.size } });
  } catch (e) { next(e); }
});

// Bài THỰC HÀNH của MỘT chương: các câu KHÔNG phải trắc nghiệm (WRITE/CODE) của
// đề PE thật đã được gán về chương này. Bộ phân loại (exam-classify-chapters.mjs)
// vốn KHÔNG lọc theo kind nên câu PE đã có sectionId sẵn — trước đây chỉ thiếu
// đường phục vụ, vì route MCQ bên dưới lọc cứng kind:'MCQ'.
//
// Khác quiz trắc nghiệm: không tự chấm được, nên trả kèm sampleSolution + rubric
// để người học tự đối chiếu, và gia sư AI trên trang đã biết ngữ cảnh này.
//   ?limit=N   lấy tối đa N câu (mặc định 20, trần cứng 50)
router.get('/practice/by-section/:sectionId/practical', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try {
    const sectionId = Number(req.params.sectionId);
    if (!Number.isInteger(sectionId)) return next(new AppError('sectionId không hợp lệ', 400));
    const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 50);

    const qs = await prisma.examQuestion.findMany({
      where: { sectionId, kind: { not: 'MCQ' }, exam: await deHien() },
      select: {
        id: true, examId: true, kind: true, points: true, prompt: true, imageUrl: true,
        language: true, starterCode: true, sampleSolution: true, expectedOutput: true,
        rubric: true, explanation: true,
        exam: { select: { kind: true, code: true, title: true } },
      },
      orderBy: [{ examId: 'asc' }, { sortOrder: 'asc' }],
    });

    // Khử trùng theo đề bài chuẩn hoá — nhiều đề PE dùng lại cùng một câu.
    const seen = new Set<string>();
    const dangThi = await deDangThi(req.userId!); let biKhoa = 0;
    const data = [] as Array<Record<string, unknown>>;
    for (const q of qs) {
      const k = normPrompt(q.prompt);
      if (!k || seen.has(k)) continue;
      seen.add(k);
      if (dangThi?.coCau(q)) { biKhoa += 1; continue; }
      data.push({
        id: q.id, kind: q.kind, points: Number(q.points), prompt: q.prompt, imageUrl: q.imageUrl,
        language: q.language, starterCode: q.starterCode, sampleSolution: q.sampleSolution,
        expectedOutput: q.expectedOutput, rubric: q.rubric, explanation: q.explanation,
        examKind: q.exam?.kind ?? null, examCode: q.exam?.code ?? null, examTitle: q.exam?.title ?? null,
      });
      if (data.length >= limit) break;
    }

    res.json({ success: true, data, ...(biKhoa && dangThi ? { dangThi: { soCau: biKhoa, duong: `/exam/phong/${dangThi.attemptId}` } } : {}) } as ApiResponse);
  } catch (e) { next(e); }
});

// Câu hỏi luyện tập của MỘT chương (chỉ MCQ có đáp án để tự chấm), gộp từ ĐỀ
// THẬT FE/PE/PT đã gán chương. Khử trùng lặp theo prompt (nhiều đề lặp cùng câu).
//   ?random=1     trộn ngẫu nhiên
//   ?limit=N      lấy tối đa N câu (mặc định 0 = tất cả, trần cứng 200)
router.get('/practice/by-section/:sectionId', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try {
    const sectionId = Number(req.params.sectionId);
    if (!Number.isInteger(sectionId)) return next(new AppError('sectionId không hợp lệ', 400));
    const random = req.query.random === '1' || req.query.random === 'true';
    const limit = Math.min(Math.max(Number(req.query.limit) || 0, 0), 200); // 0 = tất cả

    const qs = await prisma.examQuestion.findMany({
      where: { sectionId, kind: 'MCQ', exam: await deHien() },
      select: {
        id: true, examId: true, points: true, prompt: true, imageUrl: true,
        options: true, correctIndexes: true, explanation: true,
        exam: { select: { kind: true, courseId: true } },
      },
      orderBy: [{ examId: 'asc' }, { sortOrder: 'asc' }],
    });

    // Khử trùng: gộp câu giống nhau (prompt chuẩn hoá) lặp qua nhiều đề.
    const seen = new Set<string>();
    let data: Array<{
      id: number; points: number; prompt: string; imageUrl: string | null;
      options: unknown; correctIndexes: number[]; explanation: string | null; examKind: string | null;
    }> = [];
    // Câu của đề đang thi tính giờ chưa nộp: để lại ngoài bộ luyện, vì ở đây trả kèm đáp án.
    const dangThi = await deDangThi(req.userId!); let biKhoa = 0;
    for (const q of qs) {
      const k = normPrompt(q.prompt);
      if (!k || seen.has(k)) continue;
      seen.add(k);
      if (dangThi?.coCau(q)) { biKhoa += 1; continue; }
      data.push({
        id: q.id, points: Number(q.points), prompt: q.prompt, imageUrl: q.imageUrl,
        options: q.options, correctIndexes: q.correctIndexes, explanation: q.explanation,
        examKind: q.exam?.kind ?? null,
      });
    }

    if (random) {
      for (let i = data.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [data[i], data[j]] = [data[j], data[i]]; }
    }
    if (limit > 0) data = data.slice(0, limit);
    data = await themTraiDapAn(qs[0]?.exam?.courseId, req.userId!, data);

    res.json({ success: true, data, ...(biKhoa && dangThi ? { dangThi: { soCau: biKhoa, duong: `/exam/phong/${dangThi.attemptId}` } } : {}) } as ApiResponse);
  } catch (e) { next(e); }
});

// Exams for a course (by slug or id) + the caller's attempt summary.
router.get('/course/:courseIdOrSlug', optionalAuth, async (req, res: Response<ApiResponse>, next) => {
  try {
    const data = await examSvc.listExamsForCourse(req.params.courseIdOrSlug, req.userId ?? undefined);
    res.json({ success: true, data });
  } catch (e) { next(e); }
});

// ─────────────────────────────────────────────────────────────────────
// Auth — taking & attempts
// ─────────────────────────────────────────────────────────────────────

// One exam ready to take (answer keys stripped).
router.get('/:examId/take', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try {
    const data = await examSvc.getExamForTaking(Number(req.params.examId), req.userId);
    res.json({ success: true, data });
  } catch (e) { next(e); }
});

// Start (or resume) an attempt. { aiAssisted?: true } → "Start Exam with
// CuongMini" (Pro-gated inside startAttempt, not just here).
router.post('/:examId/attempts', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try {
    // { daoThuTu?: true } (12/12/2026): đảo thứ tự CÂU HỎI cho lượt mới (đáp án giữ nguyên — ảnh đề ghi sẵn A/B/C/D).
    const data = await examSvc.startAttempt(Number(req.params.examId), req.userId!, req.body?.aiAssisted === true, req.body?.daoThuTu === true);
    res.json({ success: true, data });
  } catch (e) { next(e); }
});

// ── CuongMini — AI đồng hành khi thi ────────────────────────────────────
// Mở cho MỌI tài khoản đã đăng nhập (20/09/2026) — chỉ /ai/ask và
// /ai/ask-stream (chat/hỏi AI thật) mới cần Pro, kiểm ở requireProForAi().
async function requireProForAi(userId: number | undefined) {
  if (!(await isProEffective(userId))) {
    const { cauChanPro } = await import('../services/pro.service.js');
    throw new AppError(await cauChanPro(userId, 'Hỏi CuongMini là tính năng Pro.'), 403, 'PRO_REQUIRED');
  }
}

// "Hiện đáp án" — không gọi AI, tra thẳng đáp án đã có sẵn trên câu hỏi.
router.post('/attempts/:attemptId/ai/reveal', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try {
    const data = await revealAnswer(Number(req.params.attemptId), Number(req.body?.questionId), req.userId!);
    res.json({ success: true, data });
  } catch (e) { next(e); }
});

// "Bài này học ở bài nào?" — không gọi AI, tra thẳng ExamQuestion.sectionId
// (câu chưa được phân loại chương → data:null, KHÔNG lỗi).
router.post('/attempts/:attemptId/ai/related-lesson', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try {
    const data = await getRelatedLesson(Number(req.params.attemptId), Number(req.body?.questionId), req.userId!);
    res.json({ success: true, data });
  } catch (e) { next(e); }
});

// Hỏi CuongMini (không stream) — đường lùi khi SSE hỏng.
router.post('/attempts/:attemptId/ai/ask', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try {
    await requireProForAi(req.userId);
    const out = await askExamTutor({
      userId: req.userId!,
      attemptId: Number(req.params.attemptId),
      questionId: Number(req.body?.questionId),
      mode: docTutorMode(req.body?.mode), lang: req.body?.lang === 'en' ? 'en' : 'vi',
      question: docCauHoi(req.body?.question),
      history: docLichSu(req.body?.history),
      provider: (req.body?.provider === 'opus' || req.body?.provider === 'sol') ? (req.body.provider as TutorProvider) : undefined, congAnthropicVe: req.body?.congAnthropicVe, signal: tinHieuKhachDong(res),
    });
    res.json({ success: true, data: out });
  } catch (e) { next(e); }
});

// Hỏi CuongMini — bản STREAM (SSE), "gõ từng chữ". Khung giống course_tutor:
// {type:'delta',text}… rồi {type:'done',answer} hoặc {type:'error',error}.
router.post('/attempts/:attemptId/ai/ask-stream', authenticate, async (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders?.();

  const send = (obj: unknown): void => { if (!res.writableEnded) res.write(`data: ${JSON.stringify(obj)}\n\n`); };
  const keepalive = setInterval(() => { if (!res.writableEnded) res.write(': ka\n\n'); }, 15_000);
  req.on('close', () => clearInterval(keepalive));

  try {
    await requireProForAi(req.userId);
    const out = await askExamTutorStream(
      {
        userId: req.userId!,
        attemptId: Number(req.params.attemptId),
        questionId: Number(req.body?.questionId),
        mode: docTutorMode(req.body?.mode), lang: req.body?.lang === 'en' ? 'en' : 'vi',
        question: docCauHoi(req.body?.question),
        history: docLichSu(req.body?.history),
        provider: (req.body?.provider === 'opus' || req.body?.provider === 'sol') ? (req.body.provider as TutorProvider) : undefined, congAnthropicVe: req.body?.congAnthropicVe, signal: tinHieuKhachDong(res),
        onCho: (dang) => send({ type: 'cho', dang }),
      },
      (delta) => send({ type: 'delta', text: delta }),
    );
    send({ type: 'done', answer: out.answer, cached: out.cached });
  } catch (e) {
    const ban = khungAiBan(e, req); send({ type: 'error', error: ban?.cau ?? ((e as Error)?.message || 'CuongMini chưa trả lời được. Thử lại nhé.'), code: ban?.ma ?? (e as { code?: string })?.code });
  } finally {
    clearInterval(keepalive);
    if (!res.writableEnded) res.end();
  }
});

// ── CuongMini khi LUYỆN CHƯƠNG (Academy) ────────────────────────────────
// Đề luyện cuối chương (`ChapterQuiz`) không mở lượt thi nào — câu hỏi đến
// thẳng từ /practice/by-section. Hai route dưới là bản "không cần attempt"
// của hai route ở trên: cùng service, cùng cache (bình luận CuongMini theo
// câu), chỉ khác chỗ nạp ngữ cảnh — xem loadPracticeContext(). Hỏi AI thật
// vẫn cần Pro, y như Phòng thi.
router.post('/practice/questions/:questionId(\\d+)/ai/ask', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try {
    await requireProForAi(req.userId);
    const out = await askExamTutor({
      userId: req.userId!,
      questionId: Number(req.params.questionId),
      mode: docTutorMode(req.body?.mode), lang: req.body?.lang === 'en' ? 'en' : 'vi',
      question: docCauHoi(req.body?.question),
      history: docLichSu(req.body?.history),
      provider: (req.body?.provider === 'opus' || req.body?.provider === 'sol') ? (req.body.provider as TutorProvider) : undefined, congAnthropicVe: req.body?.congAnthropicVe, signal: tinHieuKhachDong(res),
    });
    res.json({ success: true, data: out });
  } catch (e) { next(e); }
});

router.post('/practice/questions/:questionId(\\d+)/ai/ask-stream', authenticate, async (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders?.();

  const send = (obj: unknown): void => { if (!res.writableEnded) res.write(`data: ${JSON.stringify(obj)}\n\n`); };
  const keepalive = setInterval(() => { if (!res.writableEnded) res.write(': ka\n\n'); }, 15_000);
  req.on('close', () => clearInterval(keepalive));

  try {
    await requireProForAi(req.userId);
    const out = await askExamTutorStream(
      {
        userId: req.userId!,
        questionId: Number(req.params.questionId),
        mode: docTutorMode(req.body?.mode), lang: req.body?.lang === 'en' ? 'en' : 'vi',
        question: docCauHoi(req.body?.question),
        history: docLichSu(req.body?.history),
        provider: (req.body?.provider === 'opus' || req.body?.provider === 'sol') ? (req.body.provider as TutorProvider) : undefined, congAnthropicVe: req.body?.congAnthropicVe, signal: tinHieuKhachDong(res),
        onCho: (dang) => send({ type: 'cho', dang }),
      },
      (delta) => send({ type: 'delta', text: delta }),
    );
    send({ type: 'done', answer: out.answer, cached: out.cached });
  } catch (e) {
    const ban = khungAiBan(e, req); send({ type: 'error', error: ban?.cau ?? ((e as Error)?.message || 'CuongMini chưa trả lời được. Thử lại nhé.'), code: ban?.ma ?? (e as { code?: string })?.code });
  } finally {
    clearInterval(keepalive);
    if (!res.writableEnded) res.end();
  }
});

// ── Lịch sử hỏi CuongMini, riêng của người đang đăng nhập ───────────────
router.get('/hoi-ai', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try { res.set('Cache-Control', 'private, no-store').json({ success: true, data: await lichSuHoi(req.userId!, { ma: String(req.query.ma ?? '') || undefined, truoc: Number(req.query.truoc) || undefined }) }); } catch (e) { next(e); }
});
router.get('/attempts/:attemptId/hoi-ai', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try { res.set('Cache-Control', 'private, no-store').json({ success: true, data: await hoiCuaLuot(Number(req.params.attemptId), req.userId!) }); } catch (e) { next(e); }
});
router.delete('/hoi-ai/:id(\\d+)', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try { res.json({ success: true, data: await xoaLuotHoi(req.userId!, { id: Number(req.params.id) }) }); } catch (e) { next(e); }
});
router.delete('/hoi-ai/cau/:khoa([0-9a-f]{32})', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try { res.json({ success: true, data: await xoaLuotHoi(req.userId!, { khoa: req.params.khoa }) }); } catch (e) { next(e); }
});

// ── Bình luận theo câu hỏi — mở cho mọi tài khoản, không cần Pro ────────
router.get('/questions/:questionId/comments', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try {
    // `data` vẫn là mảng (app cũ đọc thẳng nó); đang thi câu này ⇒ mảng rỗng + `dangThi`.
    const kq = await docBinhLuan(Number(req.params.questionId), req.userId!);
    res.set('Cache-Control', 'private, no-store');
    res.json({ success: true, ...kq } as ApiResponse);
  } catch (e) { next(e); }
});

router.post('/questions/:questionId/comments', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try {
    const data = await createComment(
      Number(req.params.questionId), req.userId!,
      String(req.body?.content || ''),
      req.body?.parentId ? Number(req.body.parentId) : null,
    );
    res.json({ success: true, data });
  } catch (e) { next(e); }
});

router.put('/comments/:commentId', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try {
    await updateComment(Number(req.params.commentId), req.userId!, String(req.body?.content || ''));
    res.json({ success: true });
  } catch (e) { next(e); }
});

router.delete('/comments/:commentId', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try {
    await deleteComment(Number(req.params.commentId), req.userId!, await laAdmin(req.userId), req.user);
    res.json({ success: true });
  } catch (e) { next(e); }
});

// My attempt history (optional ?examId=).
router.get('/attempts/mine', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try {
    const examId = req.query.examId ? Number(req.query.examId) : undefined;
    // ?status=IN_PROGRESS ⇒ bài đang làm dở ở MỌI đề (app iOS hiện "Đang làm dở" kể cả bài bắt đầu trên web).
    const dangLam = String(req.query.status ?? '').toUpperCase() === 'IN_PROGRESS';
    const data = await examSvc.listMyAttempts(req.userId!, examId, dangLam);
    res.json({ success: true, data });
  } catch (e) { next(e); }
});

// Một lịch sử cho mọi lượt (đề thật, đề trộn, luyện, đang dở), mới nhất trước, có lý do khi lượt không có điểm (EX-11).
router.get('/attempts/lich-su', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try { res.json({ success: true, data: await lichSuThi(req.userId!) }); } catch (e) { next(e); }
});

// Tự lưu giữa giờ (22/11/2026): { answers, codeAnswers?, flags, idx } — lượt thường lẫn lượt mô phỏng FE.
// Trước đây đáp án chỉ nằm trong bộ nhớ tab: tải lại trang / "Tiếp tục bài thi" là mất sạch.
router.put('/attempts/:attemptId/progress', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try {
    const data = await luuTienDo(Number(req.params.attemptId), req.userId!, req.body ?? {});
    res.json({ success: true, data });
  } catch (e) { next(e); }
});

// Một phòng thi cho mọi kiểu lượt (docs/phong-thi-khung.md): nạp đề đang làm, xem đúng sai một câu (chỉ khi luyện), nộp.
router.get('/attempts/:attemptId/phong', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try { res.json({ success: true, data: await layPhong(Number(req.params.attemptId), req.userId!) }); } catch (e) { next(e); }
});
router.post('/attempts/:attemptId/phong/kiem', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try { res.json({ success: true, data: await kiemPhong(Number(req.params.attemptId), req.userId!, Number(req.body?.cauId), req.body?.chon) }); } catch (e) { next(e); }
});
// Phòng ôn cùng CuongMini: chép và dịch một câu ảnh (kết quả dùng chung), làm lại câu đã xem đáp án.
router.post('/attempts/:attemptId/phong/dich', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try { res.json({ success: true, data: await dichPhong(Number(req.params.attemptId), req.userId!, Number(req.body?.cauId)) }); } catch (e) { next(e); }
});
router.post('/attempts/:attemptId/phong/lai', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try { res.json({ success: true, data: await lamLaiCau(Number(req.params.attemptId), req.userId!, req.body?.cauIds) }); } catch (e) { next(e); }
});
router.post('/attempts/:attemptId/phong/nop', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try { res.json({ success: true, data: await nopPhong(Number(req.params.attemptId), req.userId!, req.body ?? {}) }); } catch (e) { next(e); }
});
// Đưa hết câu sai của một lượt vào sổ tay.
router.post('/attempts/:attemptId/luu-cau-sai', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try { res.json({ success: true, data: await examSvc.luuCauSai(Number(req.params.attemptId), req.userId!) }); } catch (e) { next(e); }
});

// Review an attempt. Keys/explanations/rubric only once it is submitted (buildReview strips them while IN_PROGRESS).
router.get('/attempts/:attemptId', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try {
    const data = await examSvc.buildReview(Number(req.params.attemptId), req.userId!);
    if (data.attempt.status !== 'IN_PROGRESS') {
      const d = data as unknown as { questions: Array<{ id: number; chiAnh?: boolean; banChu?: unknown }>; mock?: { courseCode?: string } | null; course?: { courseCode?: string | null } | null };
      const chu = await themBanChu(d.questions.map((q) => ({ q, ma: d.mock?.courseCode ?? d.course?.courseCode })));
      for (const q of d.questions) if (chu.has(q.id)) q.banChu = chu.get(q.id);
    }
    res.json({ success: true, data });
  } catch (e) { next(e); }
});

// Submit FE (multiple choice) — auto-graded.
router.post('/attempts/:attemptId/submit-fe', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try {
    const answers = (req.body?.answers ?? {}) as Record<string, number[]>;
    // Progress Tests mix MCQ with 1–2 coding questions answered in-room.
    const codeAnswers = (req.body?.codeAnswers ?? {}) as Record<string, string>;
    const data = await examSvc.submitFinalExam(
      Number(req.params.attemptId), req.userId!, answers, codeAnswers, req.body?.integritySignals,
    );
    res.json({ success: true, data });
  } catch (e) { next(e); }
});

// ── PE grading helpers ────────────────────────────────────────────────

/** Aggregate per-question PE grades into the attempt, persist, and return review. */
async function finalizePe(
  attemptId: number, userId: number,
  perQuestion: Array<{ questionId: number; grade: PeGradeResult }>,
  nopLuc: number, // lúc nhận bài, trước khi AI chấm
  extra: { answers?: object; tho?: boolean; integritySignals?: unknown; gradingMode?: string } = {},
) {
  const attempt = await examSvc.loadOwnedAttempt(attemptId, userId, extra.tho);
  const totalPoints = num(attempt.exam.totalPoints) || 10;
  const maxRaw = perQuestion.reduce((s, p) => s + p.grade.maxScore, 0) || 1;
  const raw = perQuestion.reduce((s, p) => s + p.grade.score, 0);
  const score = Math.round((raw / maxRaw) * totalPoints * 100) / 100;
  const passed = score >= diemDat(totalPoints);
  await prisma.examAttempt.update({
    where: { id: attemptId },
    data: {
      status: 'GRADED', submittedAt: new Date(),
      timeSpentSeconds: thoiGianLamGiay(attempt, nopLuc),
      score, maxScore: totalPoints, passed,
      gradingMode: extra.gradingMode ?? attempt.gradingMode ?? 'AI',
      answers: (extra.answers ?? (attempt.answers as object)) as object,
      feedback: { perQuestion } as object,
      deChup: chupDe(attempt.exam.questions) as unknown as object,
      integritySignals: (extra.integritySignals ?? undefined) as object | undefined,
    },
  });
  return examSvc.buildReview(attemptId, userId);
}

// Submit PE (CODE) — upload ONE .zip of all files; every CODE question is
// graded against it, scores aggregated.
router.post('/attempts/:attemptId/submit-code', authenticate, zipUpload.single('file'), async (req, res: Response<ApiResponse>, next) => {
  try {
    const nopLuc = Date.now();
    const attemptId = Number(req.params.attemptId);
    const attempt = await examSvc.loadOwnedAttempt(attemptId, req.userId!);
    if (attempt.status !== 'IN_PROGRESS') throw new AppError('Bài thi đã nộp rồi', 409);
    if (attempt.exam.kind !== 'PE' || attempt.exam.peType !== 'CODE') throw new AppError('Đề này không phải PE code', 400);
    if (!req.file?.buffer) throw new AppError('Chưa chọn file .zip để nộp', 400);

    const { files, combined } = extractCodeFromZip(req.file.buffer);
    // Persist the raw zip for audit / re-review.
    const stored = await putObject(
      `documents/exam/${req.userId}/${attemptId}-${Date.now()}.zip`,
      req.file.buffer, 'application/zip', 'private, max-age=0',
    );

    const codeQs = attempt.exam.questions.filter((q) => q.kind === 'CODE');
    const perQuestion = [];
    for (const q of codeQs) {
      const grade = await gradeCode({
        userId: req.userId!, points: num(q.points), prompt: q.prompt,
        language: q.language, expectedOutput: q.expectedOutput, sampleSolution: q.sampleSolution,
        rubric: q.rubric, submittedCode: combined,
      });
      perQuestion.push({ questionId: q.id, grade });
    }
    const data = await finalizePe(attemptId, req.userId!, perQuestion, nopLuc, {
      answers: { zipUrl: stored.url, files: files.map((f) => f.name) },
      gradingMode: 'AI',
    });
    res.json({ success: true, data });
  } catch (e) { next(e); }
});

// Submit PE (WRITE) — multipart: field `essays` (JSON string, { [questionId]:
// englishText }), and optionally one image per
// question under field `image_<questionId>` (SRS papers ask students to draw
// a Context/Use-Case/ERD diagram — a text box alone can't answer that).
router.post('/attempts/:attemptId/submit-write', authenticate, diagramUpload.any(), async (req, res: Response<ApiResponse>, next) => {
  try {
    const nopLuc = Date.now();
    const attemptId = Number(req.params.attemptId);
    // `tho`: lượt mở từ bản app cũ trên đề ảnh vẫn nộp được bằng bài viết như lúc bắt đầu.
    const attempt = await examSvc.loadOwnedAttempt(attemptId, req.userId!, true);
    if (attempt.status !== 'IN_PROGRESS') throw new AppError('Bài thi đã nộp rồi', 409);
    if (attempt.exam.kind !== 'PE' || attempt.exam.peType !== 'WRITE') throw new AppError('Đề này không phải PE viết', 400);
    let essays: Record<string, string> = {};
    try { essays = JSON.parse(String(req.body?.essays ?? '{}')); } catch { /* malformed → treat as no essays, per-question empty-grade below */ }
    const imageFiles = (req.files as Express.Multer.File[] | undefined) ?? [];
    const imageByQuestionId = new Map(
      imageFiles
        .filter((f) => /^image_\d+$/.test(f.fieldname) && IMAGE_MIME.has(f.mimetype))
        .map((f) => [f.fieldname.replace('image_', ''), f]),
    );

    const writeQs = attempt.exam.questions.filter((q) => q.kind === 'WRITE');
    const perQuestion = [];
    const diagramUrls: Record<string, string> = {};
    for (const q of writeQs) {
      const essay = String(essays[String(q.id)] ?? '').trim();
      const imageFile = imageByQuestionId.get(String(q.id));
      let image: { data: string; mediaType: string } | undefined;
      if (imageFile) {
        const ext = imageFile.mimetype.split('/')[1] || 'png';
        const key = `documents/exam/${req.userId}/${attemptId}-q${q.id}-${Date.now()}.${ext}`;
        const uploaded = await putObject(key, imageFile.buffer, imageFile.mimetype, 'private, max-age=0');
        diagramUrls[String(q.id)] = uploaded.url;
        image = { data: imageFile.buffer.toString('base64'), mediaType: imageFile.mimetype };
      }
      if (!essay && !image) { perQuestion.push({ questionId: q.id, grade: emptyGrade(num(q.points)) }); continue; }
      const grade = await gradeWrite({ userId: req.userId!, points: num(q.points), prompt: q.prompt, rubric: q.rubric, essay, image });
      perQuestion.push({ questionId: q.id, grade });
    }
    const data = await finalizePe(attemptId, req.userId!, perQuestion, nopLuc, {
      answers: { essays, ...(Object.keys(diagramUrls).length ? { diagramUrls } : {}) },
      gradingMode: 'AI', tho: true,
    });
    res.json({ success: true, data });
  } catch (e) { next(e); }
});

// Submit PE (SPEAK) — multipart: audio files (field 'audio', one per prompt, in
// order) + questionId. Transcribes each then grades content + pronunciation.
router.post('/attempts/:attemptId/submit-speak', authenticate, audioUpload.array('audio', 12), async (req, res: Response<ApiResponse>, next) => {
  try {
    const nopLuc = Date.now();
    const attemptId = Number(req.params.attemptId);
    const attempt = await examSvc.loadOwnedAttempt(attemptId, req.userId!);
    if (attempt.status !== 'IN_PROGRESS') throw new AppError('Bài thi đã nộp rồi', 409);
    if (attempt.exam.kind !== 'PE' || attempt.exam.peType !== 'SPEAK') throw new AppError('Đề này không phải PE nói', 400);
    const questionId = Number(req.body?.questionId);
    const q = attempt.exam.questions.find((x) => x.id === questionId && x.kind === 'SPEAK');
    if (!q) throw new AppError('Không tìm thấy câu hỏi nói', 404);
    const filesArr = (req.files as Express.Multer.File[]) || [];
    if (!filesArr.length) throw new AppError('Chưa có audio để nộp', 400);

    // Course code prefix "JPD" (JPD113 — Elementary Japanese) → Japanese STT/grading;
    // every other course keeps the original English-only behavior.
    const language = attempt.exam.course?.courseCode?.toUpperCase().startsWith('JPD') ? 'ja' : 'en';

    const transcripts: string[] = [];
    for (const f of filesArr) {
      transcripts.push(await transcribeExamAudio(f.buffer, f.originalname || 'answer.webm', f.mimetype || 'audio/webm', language));
    }
    const speakingPrompts = Array.isArray(q.speakingPrompts) ? (q.speakingPrompts as Array<{ text: string }>) : [];
    const grade = await gradeSpeaking({
      userId: req.userId!, points: num(q.points), prompt: q.prompt,
      speakingPrompts: speakingPrompts.length ? speakingPrompts : transcripts.map((_, i) => ({ text: `Question ${i + 1}` })),
      transcripts, rubric: q.rubric, language,
    });
    const data = await finalizePe(attemptId, req.userId!, [{ questionId: q.id, grade }], nopLuc, {
      answers: { transcripts }, gradingMode: 'AI',
    });
    res.json({ success: true, data });
  } catch (e) { next(e); }
});

// Generate speaking questions from a topic (when the paper has none).
router.post('/questions/:questionId/speaking-questions', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try {
    const q = await prisma.examQuestion.findUnique({ where: { id: Number(req.params.questionId) } });
    if (!q) throw new AppError('Không tìm thấy câu hỏi', 404);
    const generated = await generateSpeakingQuestions(req.userId!, q.prompt, Number(req.body?.count) || 4);
    res.json({ success: true, data: generated });
  } catch (e) { next(e); }
});

function emptyGrade(points: number): PeGradeResult {
  return { score: 0, maxScore: points, percent: 0, verdict: 'fail', summary: 'No answer submitted.|||Chưa nộp câu trả lời.', criteria: [], suggestions: [] };
}

// ─────────────────────────────────────────────────────────────────────
// Auth — history cleanup & bookmarks (Sổ tay ôn tập)
// ─────────────────────────────────────────────────────────────────────

// Delete one of my own attempts.
router.delete('/attempts/:attemptId', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try { res.json({ success: true, data: await examSvc.deleteMyAttempt(Number(req.params.attemptId), req.userId!) }); }
  catch (e) { next(e); }
});

// Toggle a whole-exam bookmark ("Đề đã lưu").
router.post('/:examId/bookmark', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try { res.json({ success: true, data: await examSvc.toggleExamBookmark(Number(req.params.examId), req.userId!) }); }
  catch (e) { next(e); }
});

// My saved exams.
router.get('/bookmarks/exams', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try { res.json({ success: true, data: await examSvc.listMyExamBookmarks(req.userId!) }); }
  catch (e) { next(e); }
});

// Toggle a single-question bookmark (optional personal note on create).
router.post('/questions/:questionId/bookmark', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try { res.json({ success: true, data: await examSvc.toggleQuestionBookmark(Number(req.params.questionId), req.userId!, typeof req.body?.note === 'string' ? req.body.note : undefined) }); }
  catch (e) { next(e); }
});

// Update just the personal note on a saved question.
router.put('/questions/:questionId/bookmark-note', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try { res.json({ success: true, data: await examSvc.updateQuestionBookmarkNote(Number(req.params.questionId), req.userId!, String(req.body?.note ?? '')) }); }
  catch (e) { next(e); }
});

// My saved questions (notebook — grouped by semester → subject on the client).
router.get('/bookmarks/questions', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try {
    const ds = await examSvc.listMyQuestionBookmarks(req.userId!); const chu = await themBanChu(ds.map((b) => ({ q: b.question, ma: b.course?.courseCode })));
    res.json({ success: true, data: ds.map((b) => (chu.has(b.question.id) ? { ...b, question: { ...b.question, banChu: chu.get(b.question.id) } } : b)) });
  }
  catch (e) { next(e); }
});

// ─────────────────────────────────────────────────────────────────────
// Admin — CRUD (answer keys)
// ─────────────────────────────────────────────────────────────────────
const admin = [authenticate, requireAdmin('ROLE_ADMIN')];

router.get('/admin/list', ...admin, async (req, res: Response<ApiResponse>, next) => {
  try {
    const courseId = req.query.courseId ? Number(req.query.courseId) : undefined;
    res.json({ success: true, data: await examSvc.adminListExams(courseId) });
  } catch (e) { next(e); }
});

// Ẩn nhanh một đề hoặc mọi đề của một nguồn (không xoá, seed không làm hiện lại): { id | nguon, an: true|false }.
router.get('/admin/an', ...admin, async (_req, res: Response<ApiResponse>, next) => {
  try { res.json({ success: true, data: await docDeAn(true) }); } catch (e) { next(e); }
});
router.put('/admin/an', ...admin, async (req, res: Response<ApiResponse>, next) => {
  try { res.json({ success: true, data: await doiAn(req.body ?? {}) }); quenDsMon(); } catch (e) { next(e); }
});

router.get('/admin/:examId', ...admin, async (req, res: Response<ApiResponse>, next) => {
  try { res.json({ success: true, data: await examSvc.adminGetExam(Number(req.params.examId)) }); }
  catch (e) { next(e); }
});

router.post('/admin', ...admin, async (req, res: Response<ApiResponse>, next) => {
  try { res.json({ success: true, data: await examSvc.adminCreateExam(req.body) }); }
  catch (e) { next(e); }
});

router.put('/admin/:examId', ...admin, async (req, res: Response<ApiResponse>, next) => {
  try { res.json({ success: true, data: await examSvc.adminUpdateExam(Number(req.params.examId), req.body) }); }
  catch (e) { next(e); }
});

router.delete('/admin/:examId', ...admin, async (req, res: Response<ApiResponse>, next) => {
  try { res.json({ success: true, data: await examSvc.adminDeleteExam(Number(req.params.examId)) }); }
  catch (e) { next(e); }
});

router.post('/admin/:examId/questions', ...admin, async (req, res: Response<ApiResponse>, next) => {
  try { res.json({ success: true, data: await examSvc.adminUpsertQuestion(Number(req.params.examId), null, req.body) }); }
  catch (e) { next(e); }
});

router.put('/admin/:examId/questions/:questionId', ...admin, async (req, res: Response<ApiResponse>, next) => {
  try { res.json({ success: true, data: await examSvc.adminUpsertQuestion(Number(req.params.examId), Number(req.params.questionId), req.body) }); }
  catch (e) { next(e); }
});

router.delete('/admin/:examId/questions/:questionId', ...admin, async (req, res: Response<ApiResponse>, next) => {
  try { res.json({ success: true, data: await examSvc.adminDeleteQuestion(Number(req.params.examId), Number(req.params.questionId)) }); }
  catch (e) { next(e); }
});

export default router;
