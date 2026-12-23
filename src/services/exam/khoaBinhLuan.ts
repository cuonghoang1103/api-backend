/**
 * Bình luận của một câu thường có đáp án (của CuongMini lẫn của người học), nên người ĐANG THI câu đó chưa được đọc.
 *
 * Khoá khi có lượt thi chưa nộp, còn trong giờ nộp, chứa câu này. Không khoá:
 *  - lượt "cùng CuongMini" (`aiAssisted`) và lượt mô phỏng kiểu luyện: vốn cho xem đáp án trước khi nộp, và không có giờ (`expiresAt` null);
 *  - lượt bỏ dở đã quá hạn: trạng thái có thể còn IN_PROGRESS mãi, nên xét theo hạn chứ không theo trạng thái.
 */
import { prisma } from '../../config/database.js';
import { AN_HAN_MS } from './moPhong.service.js';

export interface LuotDangLam { examId: number; status: string; aiAssisted: boolean; expiresAt: Date | null; paper: unknown }

export function dangThiCau(luot: LuotDangLam[], cau: { id: number; examId: number; prompt: string }, luc = Date.now()): boolean {
  return luot.some((a) => {
    // Cộng khoảng ân hạn: trong đó máy chủ vẫn nhận bài.
    if (a.status !== 'IN_PROGRESS' || a.aiAssisted || !a.expiresAt || a.expiresAt.getTime() + AN_HAN_MS <= luc) return false;
    if (a.examId === cau.examId) return true;
    // Đề mô phỏng trộn câu từ nhiều đề. So cả nội dung vì seed lại đề là câu đổi id, còn bản chụp trong lượt thi giữ id cũ.
    const ds = (a.paper as { cau?: { id?: number; prompt?: string }[] } | null)?.cau;
    return Array.isArray(ds) && ds.some((c) => c.id === cau.id || c.prompt === cau.prompt);
  });
}

export async function khoaBinhLuan(userId: number, questionId: number, luc = Date.now()): Promise<boolean> {
  const luot = await prisma.examAttempt.findMany({
    where: { userId, status: 'IN_PROGRESS', aiAssisted: false, expiresAt: { gt: new Date(luc - AN_HAN_MS) } },
    select: { examId: true, status: true, aiAssisted: true, expiresAt: true, paper: true },
  });
  if (!luot.length) return false;
  const cau = await prisma.examQuestion.findUnique({ where: { id: questionId }, select: { id: true, examId: true, prompt: true } });
  return !!cau && dangThiCau(luot, cau, luc);
}
