/**
 * Một video giảng gắn cho nhiều bài trong cùng khoá (vd PRO192 bài 1.A và 1.1): người học dễ xem lại hai lần mà không hay.
 * Bài đứng TRƯỚC giữ video; các bài sau được báo "video này là của bài X". Tính lúc mở bài nên khi bài có video riêng thì
 * lời báo tự hết, không phải ghi tay vào nội dung.
 */
import { prisma } from '../../config/database.js';

export interface BaiCoVideo { id: number; title: string; thuTuChuong: number; thuTu: number }

/** Bài đứng trước nhất trong nhóm; null khi chính bài đang mở là bài đó, hoặc không ai dùng chung. */
export function baiGiuVideo(baiId: number, nhom: readonly BaiCoVideo[]): { id: number; title: string } | null {
  const dau = [...nhom].sort((a, b) => a.thuTuChuong - b.thuTuChuong || a.thuTu - b.thuTu || a.id - b.id)[0];
  return dau && dau.id !== baiId && nhom.some((b) => b.id === baiId) ? { id: dau.id, title: dau.title } : null;
}

/** `url` = link gốc của video giảng tiếng Việt (chưa ký). YouTube tham khảo không tính. */
export async function videoChungVoi(courseId: number, baiId: number, url: string | null | undefined): Promise<{ id: number; title: string } | null> {
  if (!url || /youtu\.?be/i.test(url)) return null;
  const hang = await prisma.lesson.findMany({
    where: { section: { courseId }, isPublished: true, OR: [{ details: { is: { videoUrlVi: url } } }, { details: { is: { videoUrlVi: null, videoUrl: url } } }] },
    select: { id: true, title: true, sortOrder: true, section: { select: { sortOrder: true } } },
  });
  return baiGiuVideo(baiId, hang.map((l) => ({ id: l.id, title: l.title, thuTuChuong: l.section.sortOrder, thuTu: l.sortOrder })));
}
