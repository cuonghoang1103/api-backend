/**
 * Đang thi tính giờ một đề mà chưa nộp thì mọi lối cho xem đáp án của CHÍNH đề đó đều khoá (23/12/2026):
 * luyện chương, luyện từng câu, phòng CuongMini, sổ tay câu đã lưu. Cùng luật thời gian với bình luận (khoaBinhLuan.ts):
 * còn khoá tối đa 24 giờ sau khi hết giờ; lượt không tính giờ và lượt cùng CuongMini không khoá gì.
 *
 * Tắt cả lớp này: EXAM_KHOA_DANG_THI=0 (khoá bình luận vẫn giữ).
 */
import { prisma } from '../../config/database.js';
import { AppError } from '../../middleware/errorHandler.js';
import { KHOA_THEM_MS } from './khoaBinhLuan.js';

export const MA_LOI_DANG_THI = 'DE_DANG_THI';
export const khoaBat = (): boolean => process.env.EXAM_KHOA_DANG_THI !== '0';

interface CauSoat { id: number; examId?: number; prompt: string; imageUrl?: string | null }
export interface DeDangThi { attemptId: number; coDe: (examId: number) => boolean; coCau: (q: CauSoat) => boolean }

/** Cùng một câu nằm ở nhiều đề, và seed lại đề thì câu đổi id ⇒ so cả nội dung. Trang ảnh có lời dẫn giống nhau nên kèm đường ảnh. */
const dauVet = (q: { prompt: string; imageUrl?: string | null }) => `${String(q.prompt ?? '').replace(/\s+/g, ' ').trim().toLowerCase()}|${q.imageUrl ?? ''}`;

export async function deDangThi(userId: number, luc = Date.now()): Promise<DeDangThi | null> {
  if (!khoaBat()) return null;
  const luot = await prisma.examAttempt.findMany({
    where: { userId, status: 'IN_PROGRESS', aiAssisted: false, expiresAt: { gt: new Date(luc - KHOA_THEM_MS) } },
    select: { id: true, examId: true, paper: true }, orderBy: { id: 'desc' },
  });
  if (!luot.length) return null;
  const de = new Set<number>(); const id = new Set<number>(); const vet = new Set<string>();
  for (const a of luot) {
    const p = a.paper as { examId?: number | null; deThat?: { id?: number }; cau?: Array<Partial<CauSoat>> } | null;
    for (const x of [a.examId, p?.examId, p?.deThat?.id]) if (x) de.add(x);
    for (const c of p?.cau ?? []) { if (c.id) id.add(c.id); if (c.prompt) vet.add(dauVet({ prompt: c.prompt, imageUrl: c.imageUrl })); }
  }
  for (const q of await prisma.examQuestion.findMany({ where: { examId: { in: [...de] } }, select: { id: true, prompt: true, imageUrl: true } })) { id.add(q.id); vet.add(dauVet(q)); }
  return {
    attemptId: luot[0].id,
    coDe: (x) => de.has(x),
    coCau: (q) => id.has(q.id) || (q.examId != null && de.has(q.examId)) || vet.has(dauVet(q)),
  };
}

export const loiDangThi = (d: DeDangThi) => new AppError(
  'Bạn đang thi tính giờ đề có câu này và chưa nộp. Nộp bài xong là mở lại ngay.', 409, MA_LOI_DANG_THI, { attemptId: d.attemptId, duong: `/exam/phong/${d.attemptId}` },
);

export async function chanDeDangThi(userId: number, examId: number): Promise<void> {
  const d = await deDangThi(userId);
  if (d?.coDe(examId)) throw loiDangThi(d);
}
export async function chanCauDangThi(userId: number, q: CauSoat): Promise<void> {
  const d = await deDangThi(userId);
  if (d?.coCau(q)) throw loiDangThi(d);
}
