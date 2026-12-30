/**
 * ============================================================
 * Code Lab — REST routes  (mounted at /api/v1/code-lab)
 * ============================================================
 *
 * Public:
 *  - GET  /groups                       — full group ▸ track tree
 *  - GET  /tracks/:slug                 — track roadmap (modules + exercises)
 *  - GET  /exercises/:slug              — one exercise (full)
 *  - GET  /exercises/:slug/meta         — chỉ tiêu đề/mô tả (thẻ SEO), không đếm view
 *  - GET  /exercises                    — list/filter/paginate
 *  - GET  /search  ? q=                 — full-text search
 *  - GET  /autocomplete ? q=            — search suggestions
 *  - GET  /stats
 *  - GET  /sitemap                      — slug + updatedAt cho sitemap.xml
 *  - GET  /practice/:courseSlug/:lessonSlug — bộ luyện của một bài học (nút dưới video)
 *  Khách chỉ thấy track PUBLISHED (list/search/autocomplete/stats/tracks/exercises);
 *  admin/editor thấy cả track nháp. Lời giải không có trong payload đề cho khách.
 * Authenticated (any logged-in user):
 *  - GET  /exercises/:id/solution       — lời giải chính thức (tách khỏi payload đề)
 *  - POST /exercises/:id/progress       — save attempt / mark solved
 *  - POST /exercises/:id/cham-may-chu   — chấm Java ở máy chấm máy nhà (07/12/2026; codeLab.mayChu.ts)
 *  - GET|PUT /exercises/:id/doi-chieu   — bài thủ công: ghi chú "đã đối chiếu kết quả" (không phải đã giải)
 *  - POST /doc-anh-console              — chép chữ trong ảnh chụp console để người học sửa (trần lượt/ngày)
 *  - GET  /progress/mine ? trackId=
 *  - /lab-rooms/…                       — Phòng Lab: chọn bài theo mục tiêu LOC,
 *                                         gia sư AI kèm, nộp .zip cho AI chấm
 * Admin / Editor:
 *  - CRUD groups / tracks / modules / exercises
 *  - POST /admin/ai/roadmap             — AI roadmap proposal (preview)
 *  - POST /admin/ai/exercises/generate  — AI exercise batch (preview)
 *  - POST /admin/ai/exercises/commit    — persist reviewed exercises
 *  - POST /bulk-import                  — import an array of exercises
 */
import { docCauHoi, docLichSu } from '../utils/cauHoiAi.js';
import { luuLuotHoiCodeLab, mucLuuFaq } from '../services/courseTutor.luu.js';
import { Router, type Request, type Response } from 'express';
import multer from 'multer';
import { authenticate, optionalAuth, requireRole } from '../middleware/auth.js';
import { BadRequestError, AppError } from '../middleware/errorHandler.js';
import { prisma } from '../config/database.js';
import type { ApiResponse } from '../types/index.js';
import rateLimit from 'express-rate-limit';
import * as codeLab from '../services/codeLab.service.js';
import * as luotNop from '../services/codeLab.submission.service.js';
import * as phongVan from '../services/codeLab.phongVan.service.js';
import { docAnhConsole, TRAN_ANH } from '../services/codeLab.anhConsole.js';
import { isSafeSlug } from '../services/codeLab.practice.js';
import * as explainService from '../services/codeLab.explain.service.js';
import * as coachService from '../services/codeLab.coach.service.js';
import * as workspace from '../services/codeLab.workspace.service.js';
import { generateRoadmap, generateExercises, commitExercises } from '../services/codeLab.ai.service.js';
import { chanDeLoiChu } from '../services/codeLabSoatChu.js';
import { generateLesson, commitLesson, getModuleLesson, clearLesson, hoiBaiGiang } from '../services/codeLab.lesson.service.js';
import * as phongLab from '../services/labRoom/phongLab.service.js';
import * as incidents from '../services/codeLab.incident.service.js';
import { damBaoMfaAdmin } from '../services/mfa/adminMfa.js';

const router = Router();

// Soft admin/editor check from the (optional) JWT — used only to reveal DRAFT
// content in admin views. Mutations are hard-gated by requireRole below.
function isEditor(req: Request): boolean {
  const roles = req.user?.roles || [];
  return roles.some((r) => ['ADMIN', 'EDITOR'].includes(r.toUpperCase().replace('ROLE_', '')));
}

// ════════════════════════════ Public ════════════════════════════

// GET /groups — group ▸ track tree (published tracks for anon; all for editors)
router.get('/groups', optionalAuth, async (req, res: Response<ApiResponse>, next) => {
  try {
    const data = await codeLab.getGroupsTree({ admin: isEditor(req) });
    res.json({ success: true, data });
  } catch (e) { next(e); }
});

// GET /stats
router.get('/stats', async (_req, res: Response<ApiResponse>, next) => {
  try {
    res.json({ success: true, data: await codeLab.getStats() });
  } catch (e) { next(e); }
});

// GET /autocomplete?q=
router.get('/autocomplete', async (req, res: Response<ApiResponse>, next) => {
  try {
    const q = String(req.query.q || '');
    const data = await codeLab.autocomplete(q, Number(req.query.limit) || 8);
    res.json({ success: true, data });
  } catch (e) { next(e); }
});

// GET /search?q=
router.get('/search', optionalAuth, async (req, res: Response<ApiResponse>, next) => {
  try {
    const data = await codeLab.listExercises({
      admin: isEditor(req),
      search: String(req.query.q || ''),
      trackId: req.query.trackId ? Number(req.query.trackId) : undefined,
      groupId: req.query.groupId ? Number(req.query.groupId) : undefined,
      language: req.query.language ? String(req.query.language) : undefined,
      difficulty: req.query.difficulty ? (String(req.query.difficulty) as any) : undefined,
      page: Number(req.query.page) || 1,
      limit: Number(req.query.limit) || 20,
    });
    res.json({ success: true, data });
  } catch (e) { next(e); }
});

// GET /exercises — list/filter
router.get('/exercises', optionalAuth, async (req, res: Response<ApiResponse>, next) => {
  try {
    const data = await codeLab.listExercises({
      admin: isEditor(req),
      trackId: req.query.trackId ? Number(req.query.trackId) : undefined,
      moduleId: req.query.moduleId ? Number(req.query.moduleId) : undefined,
      groupId: req.query.groupId ? Number(req.query.groupId) : undefined,
      language: req.query.language ? String(req.query.language) : undefined,
      difficulty: req.query.difficulty ? (String(req.query.difficulty) as any) : undefined,
      search: req.query.q ? String(req.query.q) : undefined,
      sort: (req.query.sort as any) || 'newest',
      page: Number(req.query.page) || 1,
      limit: Number(req.query.limit) || 20,
    });
    res.json({ success: true, data });
  } catch (e) { next(e); }
});

// GET /sitemap — mọi URL Code Lab công khai, dạng nhẹ (cho frontend
// sitemap.xml). Không phân trang: payload chỉ là slug + ngày sửa, ~12,5k
// hàng vẫn gọn, và sitemap muốn TOÀN BỘ danh sách chứ không phải một trang.
// Cache 1 giờ ở tầng HTTP — nội dung này đổi theo ngày, không theo giây, và
// đây là truy vấn quét bảng nên không nên để Googlebot gọi tự do.
router.get('/sitemap', async (_req, res: Response<ApiResponse>, next) => {
  try {
    const data = await codeLab.listSitemapEntries();
    res.set('Cache-Control', 'public, max-age=3600, stale-while-revalidate=86400');
    res.json({ success: true, data });
  } catch (e) { next(e); }
});

// GET /practice/:courseSlug/:lessonSlug — bộ luyện tập của MỘT bài học (thẻ
// "🏋️ Luyện tập trên Code Lab" ngay dưới video). Luôn 200; chưa có bộ ⇒
// `items: []`, `dangSoan: true` (+ `goiY`). Tiền tố `/practice` không đụng tuyến
// `:slug` nào nên đứng đâu cũng được — để cạnh các tuyến công khai cho dễ tìm.
router.get('/practice/:courseSlug/:lessonSlug', optionalAuth, async (req, res: Response<ApiResponse>, next) => {
  try {
    const { courseSlug, lessonSlug } = req.params;
    if (!isSafeSlug(courseSlug) || !isSafeSlug(lessonSlug)) throw new BadRequestError('Invalid course or lesson slug.');
    const admin = isEditor(req);
    const userId = req.user?.userId ?? null;
    const data = await codeLab.getPracticeSet(courseSlug, lessonSlug, { admin, userId });
    // Có tiến độ riêng / bản nháp của admin ⇒ không cho cache dùng chung.
    res.set('Cache-Control', userId || admin ? 'private, no-store' : 'public, max-age=60, stale-while-revalidate=300');
    res.json({ success: true, data });
  } catch (e) { next(e); }
});

// GET /catalog — lối vào trang chủ: Môn học (Academy) + Khoá học (Courses), mỗi môn một track luyện tập
// (chưa có ⇒ `track: null` = "Đang soạn"). Đăng nhập ⇒ kèm `mine` = tiến độ theo track (mọi track, kể cả kho mở rộng).
router.get('/catalog', optionalAuth, async (req, res: Response<ApiResponse>, next) => {
  try {
    const admin = isEditor(req);
    const userId = req.user?.userId ?? null;
    const [catalog, mine] = await Promise.all([
      codeLab.getPracticeCatalog({ admin }),
      userId ? luotNop.getMyTrackSummary(userId) : Promise.resolve(null),
    ]);
    res.set('Cache-Control', userId || admin ? 'private, no-store' : 'public, max-age=60, stale-while-revalidate=300');
    res.json({ success: true, data: { catalog, mine } });
  } catch (e) { next(e); }
});

// GET /phong-van — khu "Luyện phỏng vấn" kiểu LeetCode (07/12/2026): mọi đề thuật toán + dạng bài + tỉ lệ đạt
// + bài mỗi ngày; đăng nhập ⇒ kèm `me` (trạng thái từng đề, streak, lịch 12 tuần). Không bảng mới.
router.get('/phong-van', optionalAuth, async (req, res: Response<ApiResponse>, next) => {
  try {
    const userId = req.user?.userId ?? null;
    const admin = isEditor(req);
    const data = await phongVan.getPhongVan({ userId, admin });
    res.set('Cache-Control', userId || admin ? 'private, no-store' : 'public, max-age=60, stale-while-revalidate=300');
    res.json({ success: true, data });
  } catch (e) { next(e); }
});

// GET /exercises/:id/tests — bộ kiểm ĐỦ (cả kiểm ẩn) cho lúc NỘP. Trang bài chỉ mang kiểm mẫu
// (Chạy thử). Lộ được qua Network — chấp nhận cho mục đích học (xem codeLab.cham.ts). Khách cũng
// lấy được để Nộp thử (kết quả không lưu).
router.get('/exercises/:id(\\d+)/tests', optionalAuth, async (req, res: Response<ApiResponse>, next) => {
  try {
    const data = await luotNop.getTestsForSubmit(Number(req.params.id), { admin: isEditor(req) });
    res.set('Cache-Control', 'private, no-store');
    res.json({ success: true, data });
  } catch (e) { next(e); }
});

// GET /exercises/:id/demo — trang demo chạy được của đề lớn ("▶ Live demo"), HTML tự chứa.
router.get('/exercises/:id(\\d+)/demo', optionalAuth, async (req, res: Response<ApiResponse>, next) => {
  try {
    const data = await luotNop.getDemo(Number(req.params.id), { admin: isEditor(req) });
    res.set('Cache-Control', 'public, max-age=300');
    res.json({ success: true, data });
  } catch (e) { next(e); }
});

// GET /tracks/:slug — roadmap
router.get('/tracks/:slug', optionalAuth, async (req, res: Response<ApiResponse>, next) => {
  try {
    const data = await codeLab.getTrackBySlug(req.params.slug, { admin: isEditor(req) });
    res.json({ success: true, data });
  } catch (e) { next(e); }
});

// GET /exercises/:slug/meta — chỉ tiêu đề + mô tả, cho generateMetadata của
// trang bài tập. KHÔNG tăng viewCount (xem chú thích ở getExerciseMeta) và
// KHÔNG trả lời giải. Phải đứng TRƯỚC `/exercises/:slug` — Express khớp theo
// thứ tự khai báo, và `:slug` sẽ nuốt luôn "…/meta" nếu đặt sau.
router.get('/exercises/:slug/meta', async (req, res: Response<ApiResponse>, next) => {
  try {
    const data = await codeLab.getExerciseMeta(req.params.slug);
    res.set('Cache-Control', 'public, max-age=300, stale-while-revalidate=3600');
    res.json({ success: true, data });
  } catch (e) { next(e); }
});

// GET /exercises/:slug — full exercise. `?dem=0`: máy chủ web dựng HTML, không tính lượt xem (trình duyệt gọi lại mới tính).
router.get('/exercises/:slug', optionalAuth, async (req, res: Response<ApiResponse>, next) => {
  try {
    const data = await codeLab.getExerciseBySlug(req.params.slug, { admin: isEditor(req), signedIn: !!req.user?.userId, userId: req.user?.userId ?? null, khongDem: req.query.dem === '0' });
    res.json({ success: true, data });
  } catch (e) { next(e); }
});

// GET /exercises/:id/solution — lời giải chính thức, chỉ cho người đã đăng nhập.
// Payload đề cho khách không còn mang lời giải (cờ `solutionLocked`).
router.get('/exercises/:id(\\d+)/solution', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try {
    const data = await codeLab.getExerciseSolution(parseInt(req.params.id, 10), { admin: isEditor(req), userId: req.user!.userId });
    res.set('Cache-Control', 'private, no-store');
    res.json({ success: true, data });
  } catch (e) { next(e); }
});

// ══════════════════════ Authenticated user ══════════════════════

// POST /exercises/:id/progress — save attempt / mark solved
router.post('/exercises/:id(\\d+)/progress', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try {
    const userId = req.user!.userId;
    const id = parseInt(req.params.id);
    const { status, savedCode } = req.body as { status?: 'IN_PROGRESS' | 'SOLVED'; savedCode?: unknown };
    const data = await codeLab.upsertProgress(userId, id, { status, savedCode });
    res.json({ success: true, data });
  } catch (e) { next(e); }
});

// ─── Lượt nộp (máy chấm trình duyệt — đợt Academy 28/10/2026) ───
// Trần riêng: mỗi lượt Nộp ghi một hàng; 40 lượt / 10 phút / người là quá đủ cho người thật.
const nopLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req: Request): string => `codelab-nop:${req.user?.userId ?? req.ip ?? 'anon'}`,
  message: { success: false, message: 'Nộp quá nhanh — nghỉ vài phút rồi nộp tiếp nhé.', code: 'CODELAB_NOP_QUA_NHANH' },
});

// POST /exercises/:id/submissions — lưu một lượt NỘP. Loại code: { code, results, ms } (kết quả trình duyệt,
// máy chủ kiểm hình dạng). Loại choice/order/table: { answers } (máy chủ tự chấm). Đạt 100% ⇒ SOLVED.
router.post('/exercises/:id(\\d+)/submissions', authenticate, nopLimiter, async (req, res: Response<ApiResponse>, next) => {
  try {
    const data = await luotNop.createSubmission(req.user!.userId, Number(req.params.id), req.body ?? {});
    res.status(201).json({ success: true, data });
  } catch (e) { next(e); }
});

// ─── Máy chấm MÁY CHỦ (Java — 07/12/2026): code chạy ở máy nhà (container docker không mạng), KHÔNG trên VPS ───
// Trần: 20 lượt / 5 phút / người (route) + CODELAB_CHAM_TRAN_NGAY (300) lượt / ngày / người (service). Máy nhà tắt ⇒ 503 tiếng Việt.
const chamMayChuLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req: Request): string => `codelab-may-chu:${req.user?.userId ?? req.ip ?? 'anon'}`,
  message: { success: false, message: 'Chấm Java quá nhanh — nghỉ vài phút rồi chấm tiếp nhé.', code: 'CODELAB_MAY_CHAM_QUA_NHANH' },
});

// POST /exercises/:id/cham-may-chu — { ngon: 'java', code: [{ name: 'Solution.java', code }], cheDo: 'chay' | 'nop' }
// ⇒ { bienDich: { ok, loi? }, ketQua: [{ i, dat, thay?, mong?, ms? }], diem, ms, luu: null | { submission, status } }
// 'chay' = kiểm mẫu, không lưu · 'nop' = mọi kiểm, lưu lượt nộp (kết quả có chữ ký của máy chấm).
router.post('/exercises/:id(\\d+)/cham-may-chu', authenticate, chamMayChuLimiter, async (req, res: Response<ApiResponse>, next) => {
  try {
    const data = await luotNop.chamMayChu(req.user!.userId, Number(req.params.id), req.body ?? {});
    res.set('Cache-Control', 'private, no-store');
    res.json({ success: true, data });
  } catch (e) { next(e); }
});

// GET /exercises/:id/submissions — lịch sử nộp của chính mình (mới nhất trước).
router.get('/exercises/:id(\\d+)/submissions', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try {
    const data = await luotNop.listMySubmissions(req.user!.userId, Number(req.params.id), Number(req.query.limit) || 30);
    res.set('Cache-Control', 'private, no-store');
    res.json({ success: true, data });
  } catch (e) { next(e); }
});

// ─── Tự đối chiếu kết quả console (30/12/2026) ───
router.get('/exercises/:id(\\d+)/doi-chieu', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try {
    res.set('Cache-Control', 'private, no-store');
    res.json({ success: true, data: await luotNop.layDoiChieu(req.user!.userId, Number(req.params.id)) });
  } catch (e) { next(e); }
});
router.put('/exercises/:id(\\d+)/doi-chieu', authenticate, nopLimiter, async (req, res: Response<ApiResponse>, next) => {
  try {
    res.json({ success: true, data: await luotNop.ghiDoiChieu(req.user!.userId, Number(req.params.id), req.body ?? {}) });
  } catch (e) { next(e); }
});

// Ảnh chỉ nằm trong bộ nhớ của một lượt gọi. Trần lượt/ngày ở service; ở đây chỉ chặn bấm dồn dập.
const anhConsoleUpload = multer({ storage: multer.memoryStorage(), limits: { fileSize: TRAN_ANH, files: 1, fields: 0 } });
const anhConsoleLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 6,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req: Request): string => `codelab-anh:${req.user?.userId ?? req.ip ?? 'anon'}`,
  message: { success: false, message: 'Bạn gửi ảnh hơi nhanh, chờ một phút rồi thử lại nhé.', code: 'CODELAB_ANH_NHANH' },
});
router.post('/doc-anh-console', authenticate, anhConsoleLimiter, (req, res, next) => {
  anhConsoleUpload.single('anh')(req, res, (e: unknown) => next((e as { code?: string } | undefined)?.code === 'LIMIT_FILE_SIZE' ? new AppError('Ảnh lớn quá 5 MB. Bạn cắt bớt hoặc chụp riêng vùng console nhé.', 413, 'CODELAB_ANH_QUA_LON') : e));
}, async (req, res: Response<ApiResponse>, next) => {
  try {
    if (!req.file?.buffer?.length) throw new BadRequestError('Hãy chọn một ảnh.');
    res.json({ success: true, data: await docAnhConsole({ userId: req.user!.userId, anh: req.file.buffer }) });
  } catch (e) { next(e); }
});

// GET /progress/mine?trackId=
// ─── AI explanation of one exercise (Pro only) ──────────────────
// The cached explanation is readable by any signed-in user; GENERATING one and
// asking follow-ups costs tokens and is Pro-gated inside the service.
router.get('/exercises/:id(\\d+)/ai/explain', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try {
    const out = await explainService.readExplanation(Number(req.params.id));
    res.json({ success: true, data: out });
  } catch (e) { next(e); }
});

router.post('/exercises/:id(\\d+)/ai/explain', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try {
    const out = await explainService.explainExercise(Number(req.params.id), {
      userId: req.user!.userId,
      force: !!req.body?.force,
    });
    res.json({ success: true, data: out });
  } catch (e) { next(e); }
});

router.post('/exercises/:id(\\d+)/ai/ask', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try {
    const out = await explainService.askFollowUp(Number(req.params.id), {
      userId: req.user!.userId,
      question: docCauHoi(req.body?.question),
      history: docLichSu(req.body?.history),
    });
    res.json({ success: true, data: out });
    /* Lưu SAU khi đã trả lời: ghi DB không được nằm giữa người dùng và câu
       trả lời. Lưu ở MÁY CHỦ chứ không để client gọi thêm một route — web và
       app desktop dùng chung component nhưng đi hai đường mạng khác nhau. */
    await luuLuotHoiCodeLab(
      Number(req.params.id), req.user!.userId,
      docCauHoi(req.body?.question),
      { answer: out.answer, mucLuu: mucLuuFaq({ history: docLichSu(req.body?.history) }) },
    );
  } catch (e) { next(e); }
});

// ─── GET /api/v1/code-lab/exercises/:id/ai/asks ───────────────────
// "Câu hỏi thường gặp" của một bài: mọi người hỏi gì, AI trả lời ra sao.
// CHUNG cho mọi người học — người thứ hai gặp đúng chỗ khó đọc được câu trả
// lời sẵn thay vì tốn thêm một lượt gọi model. KHÔNG chặn theo Pro.
router.get('/exercises/:id(\\d+)/ai/asks', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try {
    /* `truoc` = phân trang theo ID, giống mục Câu hỏi thường gặp của Academy
       (xem chú thích dài ở `course.routes.ts`). Không có nó thì câu thứ 41 trở
       đi biến mất khỏi TẦM MẮT dù CSDL vẫn giữ nguyên — và với người dùng thì
       hai chuyện đó là một. Lấy 41 để biết còn nữa không, trả về 40. */
    const truoc = Number(req.query.truoc);
    const rows = await prisma.codeExerciseTutorAsk.findMany({
      where: {
        exerciseId: Number(req.params.id),
        ...(Number.isFinite(truoc) && truoc > 0 ? { id: { lt: truoc } } : {}),
      },
      orderBy: { id: 'desc' },
      take: 41,
      select: {
        id: true, question: true, answer: true, createdAt: true, userId: true,
        user: { select: { username: true, displayName: true, avatarUrl: true } },
      },
    });
    res.json({
      success: true,
      data: {
        conNua: rows.length > 40,
        items: rows.slice(0, 40).map((r) => ({
          id: r.id,
          question: r.question,
          answer: r.answer,           // NGUYÊN VĂN
          lang: 'vi',
          createdAt: r.createdAt,
          nguoiHoi: r.user?.displayName || r.user?.username || 'Người học',
          avatar: r.user?.avatarUrl ?? null,
          cuaToi: r.userId === req.user!.userId,
        })),
      },
    });
  } catch (e) { next(e); }
});

// ─── DELETE /api/v1/code-lab/exercises/:id/ai/asks/:askId ─────────
// Chỉ người hỏi hoặc admin — mục này công khai.
router.delete('/exercises/:id(\\d+)/ai/asks/:askId(\\d+)', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try {
    const askId = Number(req.params.askId);
    const cu = await prisma.codeExerciseTutorAsk.findUnique({ where: { id: askId }, select: { userId: true } });
    if (!cu) throw new AppError('Không tìm thấy câu hỏi', 404, 'NOT_FOUND');

    const laAdmin = (await prisma.user.findUnique({
      where: { id: req.user!.userId },
      select: { roles: { select: { role: { select: { name: true } } } } },
    }))?.roles.some((r) => r.role.name.replace(/^ROLE_/, '').toUpperCase() === 'ADMIN') ?? false;

    if (cu.userId !== req.user!.userId && !laAdmin) {
      throw new AppError('Chỉ người hỏi hoặc admin mới xoá được', 403, 'FORBIDDEN');
    }
    if (cu.userId !== req.user!.userId) await damBaoMfaAdmin(req.user!.userId, req.user); // quyền admin ⇒ step-up MFA
    await prisma.codeExerciseTutorAsk.delete({ where: { id: askId } });
    res.json({ success: true, data: { deleted: askId } });
  } catch (e) { next(e); }
});

// ─── Practice coach: oral defence + spec compliance (Pro only) ──
router.post('/exercises/:id(\\d+)/coach/viva', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try {
    const mode = req.body?.mode === 'change' ? 'change' : 'explain';
    const out = await coachService.askViva(Number(req.params.id), {
      userId: req.user!.userId,
      mode,
      asked: Array.isArray(req.body?.asked) ? req.body.asked.map(String) : [],
    });
    res.json({ success: true, data: out });
  } catch (e) { next(e); }
});

router.post('/exercises/:id(\\d+)/coach/grade', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try {
    const out = await coachService.gradeViva(Number(req.params.id), {
      userId: req.user!.userId,
      question: docCauHoi(req.body?.question),
      answer: String(req.body?.answer || ''),
      mode: req.body?.mode === 'change' ? 'change' : 'explain',
    });
    res.json({ success: true, data: out });
  } catch (e) { next(e); }
});

router.post('/exercises/:id(\\d+)/coach/check', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try {
    const out = await coachService.checkAgainstBrief(Number(req.params.id), {
      userId: req.user!.userId,
      code: String(req.body?.code || ''),
    });
    res.json({ success: true, data: out });
  } catch (e) { next(e); }
});

// Whole-project review. The zip is read in memory and thrown away — nothing is
// stored, same as the paste box; 30MB matches the interview upload, and a LAB211
// submission is three orders of magnitude smaller than that.
const projectZipUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 30 * 1024 * 1024, files: 1 },
});

router.post(
  '/exercises/:id(\\d+)/coach/check-zip',
  authenticate,
  projectZipUpload.single('file'),
  async (req, res: Response<ApiResponse>, next) => {
    try {
      if (!req.file?.buffer?.length) throw new BadRequestError('Hãy chọn file .zip của project.');
      const out = await coachService.checkProjectAgainstBrief(Number(req.params.id), {
        userId: req.user!.userId,
        zip: req.file.buffer,
        zipName: req.file.originalname,
      });
      res.json({ success: true, data: out });
    } catch (e) { next(e); }
  },
);

// ─── Workspace ↔ NetBeans ───────────────────────────────────────
// Export what the learner wrote as a project folder they can open in the IDE;
// import a project they built in the IDE back into the editor. Neither stores
// anything: the page saves through the normal progress endpoint.

router.post('/exercises/:id(\\d+)/workspace/export', authenticate, async (req, res, next) => {
  try {
    const buf = workspace.exportWorkspaceZip(req.body?.files, String(req.body?.name || 'project'));
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename="${String(req.body?.name || 'project').replace(/[^a-zA-Z0-9._-]+/g, '-')}.zip"`);
    res.send(buf);
  } catch (e) { next(e); }
});

router.post(
  '/exercises/:id(\\d+)/workspace/import',
  authenticate,
  projectZipUpload.single('file'),
  async (req, res: Response<ApiResponse>, next) => {
    try {
      if (!req.file?.buffer?.length) throw new BadRequestError('Hãy chọn file .zip của project.');
      res.json({ success: true, data: workspace.importWorkspaceZip(req.file.buffer) });
    } catch (e) { next(e); }
  },
);

// ─── Phòng Lab ──────────────────────────────────────────────────
//
// Mọi route ở đây đều `authenticate`, và service còn kiểm QUYỀN SỞ HỮU phòng
// một lần nữa — route chỉ biết "có đăng nhập", nó không biết phòng này của ai.

const dsIdBai = (v: unknown) => (Array.isArray(v) ? v : []);

router.get('/lab-rooms', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try { res.json({ success: true, data: await phongLab.dsPhong(req.user!.userId) }); } catch (e) { next(e); }
});

// 25 mục của tờ checklist giấy — tĩnh, không gọi AI, không cần đăng nhập để đọc
// (chính là tờ thầy phát; bảng bên phải Phòng Lab vẽ từ đây).
router.get('/lab-rooms/checklist-thay', (_req, res: Response<ApiResponse>) => {
  res.set('Cache-Control', 'public, max-age=3600');
  res.json({ success: true, data: phongLab.layChecklistThay() });
});

router.post('/lab-rooms', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try {
    const out = await phongLab.taoPhong(req.user!.userId, {
      trackSlug: req.body?.trackSlug, trackId: req.body?.trackId,
      exerciseIds: dsIdBai(req.body?.exerciseIds),
      name: req.body?.name, locGoal: req.body?.locGoal,
    });
    res.status(201).json({ success: true, data: out });
  } catch (e) { next(e); }
});

router.get('/lab-rooms/:id(\\d+)', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try { res.json({ success: true, data: await phongLab.layPhong(req.user!.userId, Number(req.params.id)) }); } catch (e) { next(e); }
});

router.patch('/lab-rooms/:id(\\d+)', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try {
    const out = await phongLab.suaPhong(req.user!.userId, Number(req.params.id), { name: req.body?.name, locGoal: req.body?.locGoal });
    res.json({ success: true, data: out });
  } catch (e) { next(e); }
});

router.delete('/lab-rooms/:id(\\d+)', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try { res.json({ success: true, data: await phongLab.xoaPhong(req.user!.userId, Number(req.params.id)) }); } catch (e) { next(e); }
});

router.post('/lab-rooms/:id(\\d+)/items', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try {
    const out = await phongLab.themBai(req.user!.userId, Number(req.params.id), dsIdBai(req.body?.exerciseIds));
    res.json({ success: true, data: out });
  } catch (e) { next(e); }
});

router.delete('/lab-rooms/:id(\\d+)/items/:itemId(\\d+)', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try {
    const out = await phongLab.boBai(req.user!.userId, Number(req.params.id), Number(req.params.itemId));
    res.json({ success: true, data: out });
  } catch (e) { next(e); }
});

router.post('/lab-rooms/:id(\\d+)/items/:itemId(\\d+)/select', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try {
    const out = await phongLab.chonBai(req.user!.userId, Number(req.params.id), Number(req.params.itemId));
    res.json({ success: true, data: out });
  } catch (e) { next(e); }
});

// Giới thiệu bài. GET trả bản đã soạn (soạn lần đầu nếu chưa có); POST bắt soạn lại.
router.get('/lab-rooms/:id(\\d+)/items/:itemId(\\d+)/intro', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try {
    const out = await phongLab.gioiThieuBai(req.user!.userId, Number(req.params.id), Number(req.params.itemId), false);
    res.json({ success: true, data: out });
  } catch (e) { next(e); }
});

router.post('/lab-rooms/:id(\\d+)/items/:itemId(\\d+)/intro', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try {
    const out = await phongLab.gioiThieuBai(req.user!.userId, Number(req.params.id), Number(req.params.itemId), true);
    res.json({ success: true, data: out });
  } catch (e) { next(e); }
});

router.get('/lab-rooms/:id(\\d+)/items/:itemId(\\d+)/chat', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try {
    const out = await phongLab.lichSuChat(req.user!.userId, Number(req.params.id), Number(req.params.itemId));
    res.json({ success: true, data: out });
  } catch (e) { next(e); }
});

router.post('/lab-rooms/:id(\\d+)/items/:itemId(\\d+)/chat', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try {
    const out = await phongLab.chat(req.user!.userId, Number(req.params.id), Number(req.params.itemId), docCauHoi(req.body?.question));
    res.json({ success: true, data: out });
  } catch (e) { next(e); }
});

router.delete('/lab-rooms/:id(\\d+)/items/:itemId(\\d+)/chat', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try {
    const out = await phongLab.xoaChat(req.user!.userId, Number(req.params.id), Number(req.params.itemId));
    res.json({ success: true, data: out });
  } catch (e) { next(e); }
});

// Nộp .zip project — dùng lại đúng giới hạn 30MB của coach/check-zip; file chỉ
// nằm trong RAM, không lưu đâu cả.
router.post(
  '/lab-rooms/:id(\\d+)/items/:itemId(\\d+)/submit',
  authenticate,
  projectZipUpload.single('file'),
  async (req, res: Response<ApiResponse>, next) => {
    try {
      if (!req.file?.buffer?.length) throw new BadRequestError('Hãy chọn file .zip của project.');
      const out = await phongLab.chamBaiNop(
        req.user!.userId, Number(req.params.id), Number(req.params.itemId),
        req.file.buffer, req.file.originalname,
      );
      res.json({ success: true, data: out });
    } catch (e) { next(e); }
  },
);

router.get('/lab-rooms/:id(\\d+)/items/:itemId(\\d+)/review', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try {
    const out = await phongLab.ketQuaChamCu(req.user!.userId, Number(req.params.id), Number(req.params.itemId));
    res.json({ success: true, data: out });
  } catch (e) { next(e); }
});

router.get('/lab-rooms/:id(\\d+)/items/:itemId(\\d+)/guide', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try {
    const out = await phongLab.huongDanReview(req.user!.userId, Number(req.params.id), Number(req.params.itemId), false);
    res.json({ success: true, data: out });
  } catch (e) { next(e); }
});

router.post('/lab-rooms/:id(\\d+)/items/:itemId(\\d+)/guide', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try {
    const out = await phongLab.huongDanReview(req.user!.userId, Number(req.params.id), Number(req.params.itemId), true);
    res.json({ success: true, data: out });
  } catch (e) { next(e); }
});

router.get('/tracks/:slug/skills', optionalAuth, async (req, res: Response<ApiResponse>, next) => {
  try {
    const out = await codeLab.getSkillCoverage(req.params.slug, req.user?.userId ?? null, { admin: isEditor(req) });
    res.json({ success: true, data: out });
  } catch (e) { next(e); }
});

router.get('/progress/mine', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try {
    const userId = req.user!.userId;
    const trackId = req.query.trackId ? Number(req.query.trackId) : undefined;
    const data = await codeLab.getMyProgress(userId, trackId);
    res.json({ success: true, data });
  } catch (e) { next(e); }
});

// ══════════════════════ Admin / Editor: Groups ══════════════════

router.post('/groups', authenticate, requireRole('ADMIN', 'EDITOR'), async (req, res: Response<ApiResponse>, next) => {
  try { res.status(201).json({ success: true, data: await codeLab.createGroup(req.body) }); } catch (e) { next(e); }
});
router.put('/groups/:id(\\d+)', authenticate, requireRole('ADMIN', 'EDITOR'), async (req, res: Response<ApiResponse>, next) => {
  try { res.json({ success: true, data: await codeLab.updateGroup(parseInt(req.params.id), req.body) }); } catch (e) { next(e); }
});
router.delete('/groups/:id(\\d+)', authenticate, requireRole('ADMIN'), async (req, res: Response<ApiResponse>, next) => {
  try { res.json((await codeLab.deleteGroup(parseInt(req.params.id)), { success: true, message: "Deleted" })); } catch (e) { next(e); }
});

// ══════════════════════ Admin / Editor: Tracks ══════════════════

router.post('/tracks', authenticate, requireRole('ADMIN', 'EDITOR'), async (req, res: Response<ApiResponse>, next) => {
  try { res.status(201).json({ success: true, data: await codeLab.createTrack(req.body) }); } catch (e) { next(e); }
});
router.put('/tracks/:id(\\d+)', authenticate, requireRole('ADMIN', 'EDITOR'), async (req, res: Response<ApiResponse>, next) => {
  try { res.json({ success: true, data: await codeLab.updateTrack(parseInt(req.params.id), req.body) }); } catch (e) { next(e); }
});
router.delete('/tracks/:id(\\d+)', authenticate, requireRole('ADMIN'), async (req, res: Response<ApiResponse>, next) => {
  try { res.json((await codeLab.deleteTrack(parseInt(req.params.id)), { success: true, message: "Deleted" })); } catch (e) { next(e); }
});

// ══════════════════════ Admin / Editor: Modules ═════════════════

router.post('/modules', authenticate, requireRole('ADMIN', 'EDITOR'), async (req, res: Response<ApiResponse>, next) => {
  try { res.status(201).json({ success: true, data: await codeLab.createModule(req.body) }); } catch (e) { next(e); }
});
router.put('/modules/:id(\\d+)', authenticate, requireRole('ADMIN', 'EDITOR'), async (req, res: Response<ApiResponse>, next) => {
  try { res.json({ success: true, data: await codeLab.updateModule(parseInt(req.params.id), req.body) }); } catch (e) { next(e); }
});
router.delete('/modules/:id(\\d+)', authenticate, requireRole('ADMIN', 'EDITOR'), async (req, res: Response<ApiResponse>, next) => {
  try { res.json((await codeLab.deleteModule(parseInt(req.params.id)), { success: true, message: "Deleted" })); } catch (e) { next(e); }
});

// ══════════════════════ Admin / Editor: Exercises ═══════════════

// GET one exercise by id (editor — includes DRAFT) for the admin editor.
router.get('/admin/exercises/:id(\\d+)', authenticate, requireRole('ADMIN', 'EDITOR'), async (req, res: Response<ApiResponse>, next) => {
  try { res.json({ success: true, data: await codeLab.getExerciseById(parseInt(req.params.id)) }); } catch (e) { next(e); }
});
router.post('/exercises', authenticate, requireRole('ADMIN', 'EDITOR'), async (req, res: Response<ApiResponse>, next) => {
  // Nút "Edit first" của trang admin đưa đề máy sinh qua đây, nên cũng phải soát chữ.
  try { await chanDeLoiChu([req.body ?? {}]); res.status(201).json({ success: true, data: await codeLab.createExercise(req.body, req.user?.userId) }); } catch (e) { next(e); }
});
router.put('/exercises/:id(\\d+)', authenticate, requireRole('ADMIN', 'EDITOR'), async (req, res: Response<ApiResponse>, next) => {
  try { res.json({ success: true, data: await codeLab.updateExercise(parseInt(req.params.id), req.body) }); } catch (e) { next(e); }
});
router.delete('/exercises/:id(\\d+)', authenticate, requireRole('ADMIN'), async (req, res: Response<ApiResponse>, next) => {
  try { res.json((await codeLab.deleteExercise(parseInt(req.params.id)), { success: true, message: "Deleted" })); } catch (e) { next(e); }
});

// POST /bulk-import — array of exercises
router.post('/bulk-import', authenticate, requireRole('ADMIN', 'EDITOR'), async (req, res: Response<ApiResponse>, next) => {
  try {
    const { exercises, defaultModuleId } = req.body as { exercises: codeLab.BulkExerciseItem[]; defaultModuleId?: number };
    await chanDeLoiChu(Array.isArray(exercises) ? exercises : []);
    const data = await codeLab.bulkImportExercises(exercises || [], defaultModuleId, req.user?.userId);
    res.status(201).json({ success: true, data });
  } catch (e) { next(e); }
});

// ══════════════════════ Admin / Editor: AI ══════════════════════

router.post('/admin/ai/roadmap', authenticate, requireRole('ADMIN', 'EDITOR'), async (req, res: Response<ApiResponse>, next) => {
  try { res.json({ success: true, data: await generateRoadmap(req.user!.userId, req.body) }); } catch (e) { next(e); }
});
router.post('/admin/ai/exercises/generate', authenticate, requireRole('ADMIN', 'EDITOR'), async (req, res: Response<ApiResponse>, next) => {
  try { res.json({ success: true, data: await generateExercises(req.user!.userId, req.body) }); } catch (e) { next(e); }
});
router.post('/admin/ai/exercises/commit', authenticate, requireRole('ADMIN', 'EDITOR'), async (req, res: Response<ApiResponse>, next) => {
  try { res.status(201).json({ success: true, data: await commitExercises(req.user!.userId, req.body) }); } catch (e) { next(e); }
});

// ─── Module LESSON (NTU-style tutorial) ──────────────────────────
// Public: full lesson for one module (fetched on demand, not in the tree). Track nháp: chỉ admin/editor.
router.get('/modules/:id(\\d+)/lesson', optionalAuth, async (req, res: Response<ApiResponse>, next) => {
  try { res.json({ success: true, data: await getModuleLesson(parseInt(req.params.id), { admin: isEditor(req) }) }); } catch (e) { next(e); }
});
// Hỏi AI về CHÍNH bài giảng đang đọc. Cần đăng nhập (mỗi lượt tính vào hạn mức
// AI của người hỏi), không cần Pro: đây là chỗ người học mắc ngay khi đọc, dựng
// cổng Pro ở đây là chặn đúng lúc họ cần nhất.
router.post('/modules/:id(\\d+)/lesson/ask', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try {
    res.json({ success: true, data: await hoiBaiGiang(parseInt(req.params.id), {
      userId: req.user!.userId,
      admin: isEditor(req),
      question: docCauHoi(req.body?.question),
      muc: req.body?.muc ? String(req.body.muc) : undefined,
      history: docLichSu(req.body?.history),
    }) });
  } catch (e) { next(e); }
});
router.post('/admin/ai/lesson/generate', authenticate, requireRole('ADMIN', 'EDITOR'), async (req, res: Response<ApiResponse>, next) => {
  try { res.json({ success: true, data: await generateLesson(req.user!.userId, req.body) }); } catch (e) { next(e); }
});
router.post('/admin/ai/lesson/commit', authenticate, requireRole('ADMIN', 'EDITOR'), async (req, res: Response<ApiResponse>, next) => {
  try { res.json({ success: true, data: await commitLesson(req.user!.userId, req.body) }); } catch (e) { next(e); }
});
router.delete('/modules/:id(\\d+)/lesson', authenticate, requireRole('ADMIN', 'EDITOR'), async (req, res: Response<ApiResponse>, next) => {
  try { await clearLesson(parseInt(req.params.id)); res.json({ success: true, message: 'Lesson cleared' }); } catch (e) { next(e); }
});

// ─── Sự cố & Lỗi (03/11/2026) ───────────────────────────────────
// Người học chia sẻ sự cố/lỗi thật + cách khắc phục, kèm ảnh. Công khai để
// đọc; cần đăng nhập để đăng/bình luận. Ảnh lưu riêng tư R2, phục vụ URL ký.
const incidentImageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 4 },
});
const incidentWriteLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req: Request): string => `codelab-incident:${req.user?.userId ?? req.ip ?? 'anon'}`,
  message: { success: false, message: 'Bạn thao tác hơi nhanh — nghỉ chút rồi thử lại nhé.', code: 'CL_INCIDENT_RATE' },
});

router.get('/incidents', async (req, res: Response<ApiResponse>, next) => {
  try {
    const data = await incidents.listIncidents({
      q: req.query.q ? String(req.query.q) : undefined,
      tag: req.query.tag ? String(req.query.tag) : undefined,
      trackId: req.query.trackId ? Number(req.query.trackId) : undefined,
      status: req.query.status ? String(req.query.status) : undefined,
      page: req.query.page ? Number(req.query.page) : undefined,
      pageSize: req.query.pageSize ? Number(req.query.pageSize) : undefined,
    });
    res.json({ success: true, data });
  } catch (e) { next(e); }
});

router.get('/incidents/:id(\\d+)', async (req, res: Response<ApiResponse>, next) => {
  try {
    res.json({ success: true, data: await incidents.getIncident(parseInt(req.params.id), { countView: req.query.dem !== '0' }) });
  } catch (e) { next(e); }
});

router.post('/incidents', authenticate, incidentWriteLimiter, incidentImageUpload.array('images', 4), async (req, res: Response<ApiResponse>, next) => {
  try {
    const files = (req.files as Express.Multer.File[] | undefined)?.map((f) => ({ buffer: f.buffer, originalname: f.originalname })) ?? [];
    const data = await incidents.createIncident(req.user!.userId, req.body, files);
    res.status(201).json({ success: true, data });
  } catch (e) { next(e); }
});

router.patch('/incidents/:id(\\d+)', authenticate, incidentWriteLimiter, incidentImageUpload.array('images', 4), async (req, res: Response<ApiResponse>, next) => {
  try {
    const files = (req.files as Express.Multer.File[] | undefined)?.map((f) => ({ buffer: f.buffer, originalname: f.originalname })) ?? [];
    const data = await incidents.updateIncident(req.user!.userId, req.user!.roles, parseInt(req.params.id), req.body, files);
    res.json({ success: true, data });
  } catch (e) { next(e); }
});

router.delete('/incidents/:id(\\d+)', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try {
    res.json({ success: true, data: await incidents.deleteIncident(req.user!.userId, req.user!.roles, parseInt(req.params.id)) });
  } catch (e) { next(e); }
});

router.post('/incidents/:id(\\d+)/comments', authenticate, incidentWriteLimiter, async (req, res: Response<ApiResponse>, next) => {
  try {
    const data = await incidents.addComment(req.user!.userId, parseInt(req.params.id), req.body?.body);
    res.status(201).json({ success: true, data });
  } catch (e) { next(e); }
});

router.delete('/incidents/:id(\\d+)/comments/:cid(\\d+)', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try {
    const data = await incidents.deleteComment(req.user!.userId, req.user!.roles, parseInt(req.params.id), parseInt(req.params.cid));
    res.json({ success: true, data });
  } catch (e) { next(e); }
});

export default router;
