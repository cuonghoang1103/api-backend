/**
 * Ẩn nhanh một đề, hoặc mọi đề của một nguồn, không xoá gì (22/12/2026).
 *
 * Lưu ở app_settings (`exam_an`) chứ không dùng `isPublished`: seed chạy ở mỗi lần deploy và ghi lại `isPublished` theo tệp
 * nội dung, nên đề vừa ẩn sẽ tự hiện lại. Lượt thi cũ của đề bị ẩn vẫn xem lại được.
 */
import { prisma } from '../../config/database.js';
import { AppError } from '../../middleware/errorHandler.js';

const KHOA = 'exam_an';
/** Đề kho chứa câu đã ẩn (`an: true` trong tệp đề, scripts/_exam-cau-an.mjs): không bao giờ hiện, kể cả khi lỡ bị xuất bản. */
export const NGUON_KHO = 'CAU_AN';
export interface DeAn { ids: number[]; nguon: string[] }
let nho: { luc: number; v: DeAn } | null = null;

export async function docDeAn(moi = false): Promise<DeAn> {
  if (!moi && nho && Date.now() - nho.luc < 30_000) return nho.v;
  const raw = (await prisma.appSetting.findUnique({ where: { key: KHOA } }))?.value;
  let v: DeAn = { ids: [], nguon: [] };
  try {
    const j = raw ? JSON.parse(raw) as Partial<DeAn> : {};
    v = { ids: (j.ids ?? []).map(Number).filter(Number.isInteger), nguon: (j.nguon ?? []).map(String) };
  } catch { /* giá trị hỏng: coi như không ẩn gì */ }
  nho = { luc: Date.now(), v };
  return v;
}

/** Điều kiện Prisma cho mọi danh sách đề công khai. */
export async function deHien(): Promise<{ isPublished: true; id?: { notIn: number[] }; source: { notIn: string[] } }> {
  const a = await docDeAn();
  return { isPublished: true, ...(a.ids.length ? { id: { notIn: a.ids } } : {}), source: { notIn: [NGUON_KHO, ...a.nguon] } };
}
export async function biAn(e: { id: number; source: string }): Promise<boolean> {
  if (e.source === NGUON_KHO) return true;
  const a = await docDeAn();
  return a.ids.includes(e.id) || a.nguon.includes(e.source);
}

export async function doiAn(b: { id?: unknown; nguon?: unknown; an?: unknown }): Promise<DeAn> {
  const a = await docDeAn(true);
  const an = b.an !== false;
  const ids = new Set(a.ids); const nguon = new Set(a.nguon);
  const id = Number(b.id);
  if (Number.isInteger(id) && id > 0) {
    if (!(await prisma.exam.findUnique({ where: { id }, select: { id: true } }))) throw new AppError('Không tìm thấy đề thi', 404);
    if (an) ids.add(id); else ids.delete(id);
  } else if (typeof b.nguon === 'string' && b.nguon.trim()) {
    if (an) nguon.add(b.nguon.trim().slice(0, 10)); else nguon.delete(b.nguon.trim());
  } else throw new AppError('Cần id đề hoặc nguồn đề', 400);
  const v: DeAn = { ids: [...ids], nguon: [...nguon] };
  const value = JSON.stringify(v);
  await prisma.appSetting.upsert({ where: { key: KHOA }, create: { key: KHOA, value }, update: { value } });
  nho = null;
  return v;
}
