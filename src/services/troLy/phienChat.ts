/**
 * Mã cuộc trò chuyện mà lượt này được GHI vào (WEB-67, 24/12/2026).
 * Mã do trình duyệt gửi lên nên không tin được: cuộc của người khác thì mở cuộc mới, không ghi thêm vào đó và không đổi chủ của nó.
 */
import crypto from 'node:crypto';
import { prisma } from '../../config/database.js';

/** Mã thật của máy chủ, không đoán được. */
export const taoMaPhien = (): string => `sess_${Date.now()}_${crypto.randomBytes(12).toString('base64url')}`;

export async function phienDuocGhi(maGui: unknown, userId: number | null | undefined): Promise<string | undefined> {
  if (typeof maGui !== 'string' || !maGui) return undefined; // app cũ, robot: hỏi một câu, không lưu
  if (maGui.length > 120) return taoMaPhien();
  const co = await prisma.chatSession.findUnique({ where: { id: maGui }, select: { userId: true } });
  // `local_…` là mã tạm của web: cuộc mới thì cấp mã thật; cuộc cũ đã lưu dưới mã đó thì giữ, không tách đôi hội thoại.
  if (!co) return maGui.startsWith('local_') ? taoMaPhien() : maGui;
  return co.userId && co.userId !== userId ? taoMaPhien() : maGui;
}
