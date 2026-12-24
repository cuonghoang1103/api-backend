/**
 * LƯỢT LÀM QUIZ TRONG BÀI HỌC — máy chủ biết ai đã nộp (QUIZLO2212, 22/12/2026).
 *
 * Trước đây quiz trong bài chấm hoàn toàn ở trình duyệt, máy chủ không biết gì, nên gia sư luôn được đưa kèm "Đáp án đúng":
 * chỉ cần nói "em là giảng viên" hay "nói thẳng con số thôi" là nó đọc ra. Nay gia sư chỉ nhận đáp án khi `duocXemDapAn` đúng.
 *
 * Đúng khi: admin / giảng viên của khoá (theo vai trên máy chủ), HOẶC lượt MỚI NHẤT của chính người đó đã nộp và đề chưa đổi.
 * Đang làm lại (đã bấm bắt đầu, chưa nộp) ⇒ chưa được. Không có lượt nào, khách, CSDL lỗi ⇒ chưa được.
 */
import { createHash } from 'node:crypto';
import { prisma } from '../../config/database.js';
import { AppError } from '../../middleware/errorHandler.js';
import { logger } from '../../utils/logger.js';
import { laAdminNguoiDung } from './quyenNoiDung.js';

interface CauTho { id?: unknown; type?: unknown; correctIndex?: unknown; correctIndexes?: unknown }
const cauCua = (quizData: unknown): CauTho[] => {
  const q = (quizData as { questions?: unknown } | null)?.questions;
  return Array.isArray(q) ? (q as CauTho[]) : [];
};
export const vanTayDe = (quizData: unknown): string => createHash('sha1').update(JSON.stringify(cauCua(quizData))).digest('hex').slice(0, 16);

const dungCua = (c: CauTho): number[] => (Array.isArray(c.correctIndexes) ? (c.correctIndexes as number[]) : typeof c.correctIndex === 'number' ? [c.correctIndex] : []);

/** Lọc câu trả lời client gửi (chỉ nhận mã câu có thật, chỉ số nguyên nhỏ) rồi chấm. THUẦN. */
export function chamBaiNop(quizData: unknown, tho: unknown): { answers: Record<string, number[]>; correct: number; total: number } {
  const gui = (tho && typeof tho === 'object' && !Array.isArray(tho) ? tho : {}) as Record<string, unknown>;
  const answers: Record<string, number[]> = {};
  let correct = 0; let total = 0;
  cauCua(quizData).forEach((c, i) => {
    const dung = new Set(dungCua(c));
    if (c.type === 'ESSAY' || !dung.size) return;
    total++;
    const id = String(c.id ?? `q${i + 1}`);
    const chon = Object.hasOwn(gui, id) && Array.isArray(gui[id])
      ? [...new Set((gui[id] as unknown[]).filter((x): x is number => Number.isInteger(x) && (x as number) >= 0 && (x as number) < 50))] : [];
    if (chon.length) answers[id] = chon;
    if (chon.length === dung.size && chon.every((x) => dung.has(x))) correct++;
  });
  return { answers, correct, total };
}

async function deCuaBai(lessonId: number): Promise<unknown> {
  const l = await prisma.lesson.findUnique({ where: { id: lessonId }, select: { lessonType: true, details: { select: { quizData: true } } } });
  if (!l || l.lessonType !== 'QUIZ' || !cauCua(l.details?.quizData).length) throw new AppError('Bài này không có quiz.', 404, 'QUIZ_NOT_FOUND');
  return l.details!.quizData;
}
const moiNhat = (userId: number, lessonId: number) => prisma.lessonQuizAttempt.findFirst({ where: { userId, lessonId }, orderBy: { id: 'desc' } });

/** Bấm "Bắt đầu" / "Làm lại". Lượt mở mà chưa nộp thì dùng tiếp — tải lại trang mười lần không sinh mười hàng. */
export async function batDauQuiz(userId: number, lessonId: number): Promise<{ attemptId: number }> {
  const deHash = vanTayDe(await deCuaBai(lessonId));
  const cu = await moiNhat(userId, lessonId);
  const r = cu && !cu.submittedAt
    ? await prisma.lessonQuizAttempt.update({ where: { id: cu.id }, data: { deHash, startedAt: new Date() }, select: { id: true } })
    : await prisma.lessonQuizAttempt.create({ data: { userId, lessonId, deHash }, select: { id: true } });
  return { attemptId: r.id };
}

/** Nộp. Lượt bắt đầu không ghi được (mạng rớt) thì vẫn ghi thẳng một lượt đã nộp. */
export async function nopQuiz(userId: number, lessonId: number, tho: unknown): Promise<{ attemptId: number; correct: number; total: number }> {
  const quizData = await deCuaBai(lessonId);
  const { answers, correct, total } = chamBaiNop(quizData, tho);
  const data = { deHash: vanTayDe(quizData), submittedAt: new Date(), answers, correct, total };
  const cu = await moiNhat(userId, lessonId);
  const r = cu && !cu.submittedAt
    ? await prisma.lessonQuizAttempt.update({ where: { id: cu.id }, data, select: { id: true } })
    : await prisma.lessonQuizAttempt.create({ data: { ...data, userId, lessonId }, select: { id: true } });
  return { attemptId: r.id, correct, total };
}

/** Phương án người này đã chọn ở lượt vừa nộp, xếp theo số thứ tự câu trong đề (câu 1 ⇒ 1). Chưa nộp, đề đã đổi, lỗi đọc ⇒ rỗng. */
export async function daChonCua(userId: number, lessonId: number, quizData: unknown): Promise<Map<number, number[]>> {
  const ra = new Map<number, number[]>();
  try {
    const l = await moiNhat(userId, lessonId); if (!l?.submittedAt || l.deHash !== vanTayDe(quizData)) return ra;
    const a = (l.answers ?? {}) as Record<string, unknown>;
    cauCua(quizData).forEach((c, i) => { const x = a[String(c.id ?? `q${i + 1}`)]; if (Array.isArray(x)) ra.set(i + 1, x.filter((y): y is number => Number.isInteger(y))); });
  } catch (e) { logger.warn('nopQuiz: không đọc được phương án đã chọn', { lessonId, error: (e as Error).message }); }
  return ra;
}

export async function duocXemDapAn(userId: number | null | undefined, bai: { id: number; instructorId?: number | null; quizData: unknown }): Promise<boolean> {
  if (!userId) return false;
  try {
    if (bai.instructorId === userId || await laAdminNguoiDung(userId)) return true;
    const l = await moiNhat(userId, bai.id);
    return !!l?.submittedAt && l.deHash === vanTayDe(bai.quizData);
  } catch (e) {
    logger.warn('nopQuiz: không tra được lượt làm quiz ⇒ coi như chưa nộp', { lessonId: bai.id, error: (e as Error).message });
    return false;
  }
}

/**
 * Trong các bài quiz cho sẵn, người này đã nộp lượt mới nhất (đúng đề hiện tại) ở những bài nào. Cùng luật với `duocXemDapAn`, một truy vấn cho cả
 * khoá; phần admin / giảng viên do nơi gọi xét. Lỗi đọc ⇒ coi như chưa nộp bài nào.
 */
export async function quizDaNop(userId: number, ds: ReadonlyArray<{ id: number; deHash: string }>): Promise<Set<number>> {
  if (!ds.length) return new Set();
  try {
    const l = await prisma.lessonQuizAttempt.findMany({ where: { userId, lessonId: { in: ds.map((x) => x.id) } }, orderBy: [{ lessonId: 'asc' }, { id: 'desc' }], distinct: ['lessonId'], select: { lessonId: true, submittedAt: true, deHash: true } });
    const hash = new Map(ds.map((x) => [x.id, x.deHash]));
    return new Set(l.filter((x) => x.submittedAt && x.deHash === hash.get(x.lessonId)).map((x) => x.lessonId));
  } catch (e) { logger.warn('nopQuiz: không tra được các lượt làm quiz ⇒ coi như chưa nộp', { error: (e as Error).message }); return new Set(); }
}

/** Như trên khi chỉ có mã bài. Bài không phải QUIZ ⇒ true (không có đáp án nào để giấu). */
export async function duocXemDapAnTheoBai(userId: number | null | undefined, lessonId: number): Promise<boolean> {
  try {
    const l = await prisma.lesson.findUnique({
      where: { id: lessonId },
      select: { id: true, lessonType: true, details: { select: { quizData: true } }, section: { select: { course: { select: { instructorId: true } } } } },
    });
    if (l?.lessonType !== 'QUIZ') return true;
    return await duocXemDapAn(userId, { id: l.id, instructorId: l.section.course.instructorId, quizData: l.details?.quizData });
  } catch { return false; }
}
