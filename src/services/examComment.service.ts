/**
 * ============================================================
 * Bình luận theo câu hỏi Exam Room
 * ============================================================
 *
 * Mở cho MỌI tài khoản đã đăng nhập, không cần Pro, không cần đang thi câu
 * đó — giống các mục bình luận khác trong site (Tech Trends, Social). Một
 * cấp trả lời qua parentId (theo đúng mẫu ArticleComments/TechTrendComment).
 *
 * BỀN qua re-seed đề: deploy.sh "Exam Room seed" xoá+tạo lại TOÀN BỘ
 * ExamQuestion mỗi deploy (id đổi). questionId trên bình luận là CACHE
 * nhanh — mỗi bình luận còn lưu examId (không đổi) + promptHash (nội dung
 * câu, CÙNG thuật toán scripts/_exam-hash.mjs, PHẢI khớp để
 * scripts/exam-reapply-comments.mjs nối lại đúng câu sau mỗi deploy — xem
 * hàm bên dưới, đừng đổi một bên mà quên bên kia).
 *
 * Bot "cuongmini" (tạo sẵn bằng migration 20260863000000) tự đăng câu trả
 * lời CuongMini vào đây, đánh dấu isAi=true — xem postAiAnswerComment(),
 * gọi từ examTutor.service.ts sau mỗi lượt AI trả lời thành công.
 */
import { ganMuc, type HienMuc } from './nguoiDung/mucHoSo.js';
import { createHash, createHmac } from 'node:crypto';
import { config } from '../config/env.js';
import { prisma } from '../config/database.js';
import { AppError } from '../middleware/errorHandler.js';
import { khoaBinhLuan } from './exam/khoaBinhLuan.js';
import { damBaoMfaAdmin, type MfaClaims } from './mfa/adminMfa.js';

const MAX_CONTENT = 3000;
// Trả lời CuongMini là lời giải nhiều bước/nhiều cách (đã thấy thật 5 cách
// giải cho 1 câu) — 3000 ký tự cắt cụt giữa chừng, không phải bị "giới hạn
// câu trả lời" (LLM không giới hạn độ dài) mà là bị CẮT LÚC ĐĂNG BÌNH LUẬN,
// im lặng không báo, người đọc tưởng bài giải viết dở dang. Người thật gõ
// tay thì 3000 vẫn đủ (chặn spam bài dài); AI thì nới hẳn — TEXT trong
// Postgres không có trần thật sự.
const MAX_AI_CONTENT = 20000;

// PHẢI khớp hệt scripts/_exam-hash.mjs (dùng bởi exam-reapply-comments.mjs
// và exam-classify-chapters.mjs) — lệch một ký tự chuẩn hoá là promptHash
// không bao giờ khớp lại được sau reseed.
function normalizePrompt(prompt: string): string {
  return String(prompt || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
    .slice(0, 600);
}
function promptHash(prompt: string): string {
  return createHash('sha256').update(normalizePrompt(prompt)).digest('hex');
}

function authorShape(u: { id: number; username: string; displayName: string | null; fullName: string | null; avatarUrl: string | null }): typeof u & HienMuc {
  return { id: u.id, username: u.username, displayName: u.displayName, fullName: u.fullName, avatarUrl: u.avatarUrl };
}

const AUTHOR_SELECT = { id: true, username: true, displayName: true, fullName: true, avatarUrl: true } as const;

/** Đọc bình luận cho MỘT người: đang thi câu này thì chỉ nhận số lượng — xem `exam/khoaBinhLuan.ts`. */
export async function docBinhLuan(questionId: number, userId: number) {
  if (await khoaBinhLuan(userId, questionId)) {
    return { data: [], dangThi: true, soBinhLuan: await prisma.examQuestionComment.count({ where: { questionId } }) };
  }
  return { data: await listComments(questionId), dangThi: false };
}

/** ⚠️ Không xét người đọc. Route phải gọi `docBinhLuan`. */
export async function listComments(questionId: number) {
  const rows = await prisma.examQuestionComment.findMany({
    where: { questionId, parentId: null },
    orderBy: { createdAt: 'asc' },
    include: {
      user: { select: AUTHOR_SELECT },
      replies: {
        orderBy: { createdAt: 'asc' },
        include: { user: { select: AUTHOR_SELECT } },
      },
    },
  });
  const ds = rows.map((c) => ({
    id: c.id, content: boKhoa(c.content), isAi: c.isAi, isEdited: c.isEdited, likesCount: c.likesCount,
    createdAt: c.createdAt, author: authorShape(c.user),
    replies: c.replies.map((r) => ({
      id: r.id, content: boKhoa(r.content), isAi: r.isAi, isEdited: r.isEdited, likesCount: r.likesCount,
      createdAt: r.createdAt, author: authorShape(r.user),
    })),
  }));
  await ganMuc(ds.flatMap((c) => [c, ...c.replies]).filter((c) => !c.isAi).map((c) => c.author));
  return ds;
}

async function createCommentInternal(questionId: number, userId: number, content: string, parentId: number | null | undefined, isAi: boolean) {
  const text = (content || '').trim();
  if (!text) throw new AppError('Bình luận trống.', 400);
  if (text.length > (isAi ? MAX_AI_CONTENT : MAX_CONTENT)) throw new AppError('Bình luận dài quá.', 400);

  const question = await prisma.examQuestion.findUnique({ where: { id: questionId }, select: { id: true, examId: true, prompt: true } });
  if (!question) throw new AppError('Không tìm thấy câu hỏi.', 404);

  if (parentId) {
    const parent = await prisma.examQuestionComment.findUnique({ where: { id: parentId }, select: { examId: true, parentId: true } });
    if (!parent || parent.examId !== question.examId) throw new AppError('Không tìm thấy bình luận gốc.', 404);
    if (parent.parentId) throw new AppError('Chỉ trả lời được 1 cấp.', 400);
  }

  const created = await prisma.examQuestionComment.create({
    data: {
      questionId, examId: question.examId, promptHash: promptHash(question.prompt),
      userId, parentId: parentId || null, content: text, isAi,
    },
    include: { user: { select: AUTHOR_SELECT } },
  });
  const author = authorShape(created.user);
  if (!isAi) await ganMuc([author]);
  return { id: created.id, content: created.content, isAi: created.isAi, isEdited: created.isEdited, likesCount: created.likesCount, createdAt: created.createdAt, author, replies: [] as unknown[] };
}

export async function createComment(questionId: number, userId: number, content: string, parentId?: number | null) {
  return createCommentInternal(questionId, userId, content, parentId, false);
}

export async function updateComment(commentId: number, userId: number, content: string) {
  const text = (content || '').trim();
  if (!text) throw new AppError('Bình luận trống.', 400);
  const existing = await prisma.examQuestionComment.findUnique({ where: { id: commentId }, select: { userId: true } });
  if (!existing) throw new AppError('Không tìm thấy bình luận.', 404);
  if (existing.userId !== userId) throw new AppError('Chỉ sửa được bình luận của chính mình.', 403);
  await prisma.examQuestionComment.update({ where: { id: commentId }, data: { content: text, isEdited: true } });
}

export async function deleteComment(commentId: number, userId: number, isAdmin: boolean, mfaClaims?: MfaClaims) {
  const existing = await prisma.examQuestionComment.findUnique({ where: { id: commentId }, select: { userId: true } });
  if (!existing) throw new AppError('Không tìm thấy bình luận.', 404);
  if (existing.userId !== userId && !isAdmin) throw new AppError('Chỉ xoá được bình luận của chính mình.', 403);
  if (existing.userId !== userId) await damBaoMfaAdmin(userId, mfaClaims); // quyền admin ⇒ step-up MFA
  await prisma.examQuestionComment.delete({ where: { id: commentId } });
}

// ── Bot "cuongmini" ──────────────────────────────────────────────────
let botUserIdCache: number | null = null;
async function getBotUserId(): Promise<number | null> {
  if (botUserIdCache) return botUserIdCache;
  const bot = await prisma.user.findUnique({ where: { username: 'cuongmini' }, select: { id: true } });
  botUserIdCache = bot?.id ?? null;
  return botUserIdCache;
}

const MODE_LABEL: Record<string, string> = {
  how_to_solve: 'Câu này làm như nào?',
  how_to_remember: 'Câu này nhớ như nào?',
  knowledge: 'Câu này kiến thức là gì?',
  why_others_wrong: 'Vì sao các đáp án khác sai?',
  similar_example: 'Cho ví dụ tương tự để luyện thêm',
  common_mistakes: 'Lỗi hay gặp khi làm câu này?',
  summary_rule: 'Tóm tắt công thức/quy tắc liên quan',
  // Thêm 22/09/2026 cho luyện chương ở Academy (chấm từng câu ngay, nên có lúc
  // học viên hỏi khi CHƯA trả lời). Nhãn này cũng là KHOÁ CACHE — đổi chữ là
  // mọi câu trả lời cũ của mode đó thành mồ côi.
  translate: 'Dịch đề sang tiếng Việt',
  hint: 'Gợi ý (chưa lộ đáp án)',
};

export function buildAskedLabel(mode: string, question: string | undefined): string {
  if (mode !== 'free_qa') return MODE_LABEL[mode] || mode;
  // Một dòng, không ký hiệu Markdown: câu hỏi không được tự vẽ ra một "CuongMini trả lời" thứ hai trong bình luận của bot.
  return (question || '').replace(/\s+/g, ' ').replace(/[*_`[\]<>#~|\\]/g, '\\$&').trim();
}

const AI_COMMENT_RE = /^\*\*Hỏi:\*\* ([\s\S]*?)\n\n\*\*CuongMini trả lời:\*\*\n([\s\S]*)$/;

/**
 * Khoá DÙNG LẠI của một câu trả lời: chỉ người hỏi đúng tình huống này mới được phát lại.
 *  - nội dung đề + phương án + đáp án + lời giải: sửa đề hay sửa đáp án là câu trả lời cũ hết dùng;
 *  - `mode`: gõ tay đúng câu chữ của nút "Gợi ý (chưa lộ đáp án)" KHÔNG lấy được, cũng không ghi đè được câu của nút đó;
 *  - `noi`: 'chua-nop' (đang thi có CuongMini, lượt thi chưa nộp) hay 'luyen' (luyện chương) — prompt hai nơi khác nhau;
 *  - ngôn ngữ trả lời: hiện luôn là tiếng Việt.
 */
export function khoaDungLai(
  q: { examId: number; prompt: string; options?: unknown; correctIndexes?: unknown; explanation?: unknown; sampleSolution?: unknown; rubric?: unknown },
  o: { mode: string; question?: string; noi: 'chua-nop' | 'luyen'; lang?: string },
): string {
  const cau = o.mode === 'free_qa' ? (o.question || '').normalize('NFC').replace(/\s+/g, ' ').trim().toLowerCase() : '';
  return kyKhoa(JSON.stringify([
    2, q.examId, q.prompt, q.options ?? null, q.correctIndexes ?? null, q.explanation ?? null, q.sampleSolution ?? null, q.rubric ?? null,
    o.mode, cau, o.noi, o.lang ?? 'vi',
  ]));
}

/** Khoá ký bằng bí mật của máy chủ: đề, đáp án, lời giải ai cũng xem được, nên băm trần là người ngoài tự tính được.
 *  Production bắt buộc có JWT_SECRET (env.ts); chỉ test chạy không .env mới rơi về chuỗi rỗng. */
const kyKhoa = (chu: string) => createHmac('sha256', createHmac('sha256', config.jwtSecret ?? '').update('binh-luan-cuongmini').digest()).update(chu).digest('hex').slice(0, 24);

/* Khoá nằm ở dòng cuối bình luận của bot (không có cột riêng, khỏi migration); `boKhoa` gỡ nó trước khi trả ra ngoài. Bình luận đăng trước
   23/12/2026 không có khoá nên không được phát lại nữa: có thể chúng sinh ra từ một lượt hỏi kèm lịch sử tự chế. */
const dongKhoa = (khoa: string) => `\n\n[//]: # (cuongmini ${khoa})`;
const RE_KHOA = /\n\n\[\/\/\]: # \(cuongmini [0-9a-f]{24}\)$/;
/** Dòng khoá do AI chép ra hoặc người dùng gõ: xoá ở mọi vị trí. */
const boDongKhoaLa = (s: string) => s.replace(/\[\/\/\][ \t]*:[^\n]*cuongmini[^\n]*/gi, '');
export const boKhoa = (content: string): string => content.replace(RE_KHOA, '');

/** Soạn nội dung bình luận của bot. Bài dài bị cắt thì không gắn khoá: đọc tạm được, phát lại như câu trả lời đủ thì không. */
export function noiDungBinhLuan(mode: string, question: string | undefined, answer: string, khoa?: string): string {
  const day = `**Hỏi:** ${buildAskedLabel(mode, question)}\n\n**CuongMini trả lời:**\n${boDongKhoaLa(answer).trim()}`;
  return day.length + 64 > MAX_AI_CONTENT ? day.slice(0, MAX_AI_CONTENT) : day + (khoa ? dongKhoa(khoa) : '');
}

/** "Tiết kiệm" — câu này đã được CuongMini trả lời đúng tình huống này rồi thì trả lại NGAY, khỏi gọi AI. Tìm cả GỐC lẫn REPLY. */
export async function findCachedAiAnswer(questionId: number, khoa: string): Promise<string | null> {
  const botId = await getBotUserId();
  if (!botId) return null;
  const r = await prisma.examQuestionComment.findFirst({
    where: { questionId, userId: botId, isAi: true, content: { endsWith: dongKhoa(khoa) } },
    orderBy: { createdAt: 'desc' },
    select: { content: true },
  });
  return r ? (boKhoa(r.content).match(AI_COMMENT_RE)?.[2] ?? null) : null;
}

/**
 * Tìm bình luận GỐC (parentId=null, isAi=true) của CuongMini đã trả lời
 * ĐÚNG câu hỏi này rồi (so nhãn "Hỏi:", không phân biệt hoa/thường) — dùng
 * để GỘP câu trả lời mới vào làm reply của gốc đó thay vì tạo một bình luận
 * gốc mới đứng riêng (tránh spam nhiều mục cho cùng 1 câu hỏi khi 2 câu trả
 * lời khác nhau cho cùng 1 câu hỏi được sinh ra — ví dụ race 2 request gần
 * như đồng thời trước khi cache kịp thấy nhau).
 */
async function findRootAiCommentId(questionId: number, askedText: string): Promise<number | null> {
  const botId = await getBotUserId();
  if (!botId) return null;
  const norm = askedText.trim().toLowerCase();
  const rows = await prisma.examQuestionComment.findMany({
    where: { questionId, userId: botId, parentId: null },
    orderBy: { createdAt: 'asc' },
    select: { id: true, content: true },
    take: 30,
  });
  for (const r of rows) {
    const m = r.content.match(AI_COMMENT_RE);
    if (m && m[1].trim().toLowerCase() === norm) return r.id;
  }
  return null;
}

/** Đăng câu trả lời CuongMini vào bình luận của đúng câu — không chặn/ném lỗi
 * ra caller nếu hỏng (không được để lỗi ghi comment làm hỏng câu trả lời AI
 * người dùng đang chờ). Đã có bình luận gốc trả lời ĐÚNG câu hỏi này rồi thì
 * đăng làm REPLY của gốc đó (1 câu hỏi = 1 mục, nhiều cách giải nằm gọn bên
 * trong), chưa có thì mới tạo gốc mới. */
export async function postAiAnswerComment(questionId: number, mode: string, question: string | undefined, answer: string, khoa?: string): Promise<void> {
  try {
    const botId = await getBotUserId();
    if (!botId) return; // migration bot user chưa chạy tới — bỏ qua, không lỗi
    const askedText = buildAskedLabel(mode, question);
    const content = noiDungBinhLuan(mode, question, answer, khoa);
    const parentId = await findRootAiCommentId(questionId, askedText);
    await createCommentInternal(questionId, botId, content, parentId, true);
  } catch { /* đăng bình luận hỏng thì thôi, không ảnh hưởng câu trả lời chính */ }
}
