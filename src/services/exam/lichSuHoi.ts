/**
 * Lịch sử hỏi CuongMini theo từng câu của từng người (23/12/2026): thoát ra vào lại, đổi máy, xem kết quả hay ôn lại sau này đều thấy.
 * Tách hẳn khỏi bình luận dùng chung của bot: chỉ chủ nhân đọc và xoá được. Đang thi tính giờ một đề thì câu của đề đó không trả ra.
 */
import { createHash } from 'node:crypto';
import { prisma } from '../../config/database.js';
import { AppError } from '../../middleware/errorHandler.js';
import { RE_THE_HTML } from '../../utils/boTheHtml.js';
import { logger } from '../../utils/logger.js';
import { laCauAnh } from './deAnh.js';
import { deDangThi } from './khoaDeDangThi.js';

interface Cau { id: number; prompt: string; imageUrl?: string | null; examId?: number }
/** Câu ảnh có lời dẫn giống hệt nhau nên băm theo đường ảnh; câu chữ băm theo chữ. Seed lại đề không đổi hai thứ này. */
export function khoaCau(q: { prompt: string; imageUrl?: string | null }): string {
  const chu = q.imageUrl ? q.imageUrl : String(q.prompt ?? '').replace(RE_THE_HTML, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
  return createHash('sha256').update(chu).digest('hex').slice(0, 32);
}

const TRAN_MOI_CAU = 60;
/** Ghi một lượt hỏi. Hỏng thì chỉ ghi log: không được làm mất câu trả lời người học đang chờ. */
export async function luuLuotHoi(o: { userId: number; questionId: number; mode: string; question?: string; lang?: 'vi' | 'en' }, q: Cau, answer: string): Promise<void> {
  try {
    // Câu trong ngữ cảnh AI có thể đã thay lời dẫn bằng chữ đọc từ ảnh: lấy bản gốc trong CSDL khi có.
    const goc = o.questionId > 0 ? await prisma.examQuestion.findUnique({ where: { id: o.questionId }, select: { prompt: true, imageUrl: true, examId: true, exam: { select: { courseId: true } } } }) : null;
    const examId = goc?.examId ?? q.examId ?? null;
    const courseId = goc?.exam.courseId ?? (examId ? (await prisma.exam.findUnique({ where: { id: examId }, select: { courseId: true } }))?.courseId ?? null : null);
    const cau = goc ?? q; const questionKey = khoaCau(cau);
    await prisma.examAiTurn.create({ data: {
      userId: o.userId, courseId, examId, questionId: o.questionId, questionKey, questionText: String(cau.prompt ?? '').slice(0, 6000), imageUrl: cau.imageUrl ?? null,
      mode: o.mode.slice(0, 24), ask: o.mode === 'free_qa' ? (o.question ?? '').trim().slice(0, 4000) : null, answer: answer.slice(0, 40_000), lang: o.lang ?? 'vi',
    } });
    const thua = await prisma.examAiTurn.findMany({ where: { userId: o.userId, questionKey }, orderBy: { id: 'desc' }, skip: TRAN_MOI_CAU, select: { id: true } });
    if (thua.length) await prisma.examAiTurn.deleteMany({ where: { id: { in: thua.map((x) => x.id) } } });
  } catch (e) { logger.warn('[phong-thi] chưa lưu được lượt hỏi CuongMini', { error: (e as Error).message, userId: o.userId }); }
}

const gon = (r: { id: number; mode: string; ask: string | null; answer: string; lang: string; createdAt: Date }) => ({ id: r.id, mode: r.mode, hoi: r.ask, tra: r.answer, lang: r.lang, luc: r.createdAt });
export type LuotHoi = ReturnType<typeof gon>;

/** Các câu đã hỏi trong một lượt làm bài, theo mã câu của lượt đó. Dùng cho phòng ôn và trang kết quả. */
export async function hoiCuaLuot(attemptId: number, userId: number): Promise<Record<number, LuotHoi[]>> {
  const a = await prisma.examAttempt.findUnique({ where: { id: attemptId }, select: { userId: true, status: true, expiresAt: true, examId: true, paper: true, exam: { select: { questions: { select: { id: true, prompt: true, imageUrl: true } } } } } });
  if (!a || a.userId !== userId) throw new AppError('Không tìm thấy bài thi', 404);
  if (a.status === 'IN_PROGRESS' && a.expiresAt) return {};
  const p = a.paper as { cau?: Array<Cau & { deId?: number }> } | null;
  const cau: Cau[] = p?.cau?.length ? p.cau.map((c) => ({ ...c, examId: c.deId })) : a.exam.questions.map((q) => ({ ...q, examId: a.examId }));
  const khoa = await deDangThi(userId);
  const theo = new Map<string, number>(); for (const c of cau) if (!khoa?.coCau(c)) theo.set(khoaCau(c), c.id);
  const ds = theo.size ? await prisma.examAiTurn.findMany({ where: { userId, questionKey: { in: [...theo.keys()] } }, orderBy: { id: 'asc' }, take: 600 }) : [];
  const kq: Record<number, LuotHoi[]> = {};
  for (const r of ds) (kq[theo.get(r.questionKey)!] ??= []).push(gon(r));
  return kq;
}

/** Trang "Đã hỏi CuongMini": gom theo câu, câu hỏi gần nhất trước, 20 câu mỗi trang; `mon` đếm số câu theo từng môn. */
export async function lichSuHoi(userId: number, o: { ma?: string; truoc?: number }) {
  const khoa = await deDangThi(userId);
  const nhom = await prisma.examAiTurn.groupBy({ by: ['courseId', 'questionKey'], where: { userId }, _max: { id: true }, _count: { _all: true } });
  const khoaHoc = await prisma.course.findMany({ where: { id: { in: [...new Set(nhom.map((x) => x.courseId).filter((x): x is number => !!x))] } }, select: { id: true, courseCode: true, slug: true, title: true } });
  const maCua = new Map(khoaHoc.map((c) => [c.id, c.courseCode ?? c.slug]));
  const mon = khoaHoc.map((c) => ({ ma: c.courseCode ?? c.slug, ten: c.title, soCau: nhom.filter((x) => x.courseId === c.id).length })).sort((a, b) => b.soCau - a.soCau);
  const ds = nhom.filter((x) => (!o.ma || (x.courseId && maCua.get(x.courseId) === o.ma)) && (!o.truoc || x._max.id! < o.truoc)).sort((a, b) => b._max.id! - a._max.id!);
  const trang = ds.slice(0, 20);
  const luot = trang.length ? await prisma.examAiTurn.findMany({ where: { userId, questionKey: { in: trang.map((x) => x.questionKey) } }, orderBy: { id: 'asc' } }) : [];
  return {
    mon, conNua: ds.length > trang.length, moc: trang.length ? trang[trang.length - 1]._max.id : null,
    cau: trang.map((x) => {
      const r = luot.filter((y) => y.questionKey === x.questionKey); const c = r[r.length - 1];
      const an = !!khoa?.coCau({ id: c.questionId, examId: c.examId ?? undefined, prompt: c.questionText, imageUrl: c.imageUrl });
      return { khoa: x.questionKey, cauId: c.questionId, ma: x.courseId ? maCua.get(x.courseId) ?? null : null, prompt: laCauAnh({ prompt: c.questionText }) ? '' : c.questionText, imageUrl: c.imageUrl, dangThi: an, luot: an ? [] : r.map(gon) };
    }),
  };
}

export async function xoaLuotHoi(userId: number, o: { id?: number; khoa?: string }) {
  const r = await prisma.examAiTurn.deleteMany({ where: { userId, ...(o.id ? { id: o.id } : { questionKey: o.khoa ?? '' }) } });
  if (!r.count) throw new AppError('Không tìm thấy câu đã hỏi.', 404);
  return { daXoa: r.count };
}
