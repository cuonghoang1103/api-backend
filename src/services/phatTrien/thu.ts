import type { GrowthProfile } from '@prisma/client';
import type { z } from 'zod';
import { BadRequestError, ConflictError, NotFoundError } from '../../middleware/errorHandler.js';
import type { thu } from './kiemTra.js';
import { cachNgay, doiNgay } from './ngay.js';
import type { Tx } from './soDiem.js';

// Nội dung chỉ được đọc ở bước cuối của moThu.
const phongBi = { id: true, openOn: true, openLevel: true, createdAt: true, openedAt: true } as const;

function toiHan(t: { openOn: string | null; openLevel: number | null }, p: GrowthProfile, ngay: string) {
  return !!(t.openOn && t.openOn <= ngay || t.openLevel && t.openLevel <= p.highestLevel);
}

export function demThu(tx: Tx, p: GrowthProfile, ngay: string) {
  return tx.growthLetter.count({ where: { userId: p.userId, openedAt: null,
    OR: [{ openOn: { lte: ngay } }, { openLevel: { lte: p.highestLevel } }] } });
}

export async function dsThu(tx: Tx, p: GrowthProfile, ngay: string) {
  const ds = await tx.growthLetter.findMany({ where: { userId: p.userId }, select: phongBi, orderBy: { id: 'desc' } });
  return ds.map(t => ({ ...t, toiHan: !!t.openedAt || toiHan(t, p, ngay) }));
}

export async function vietThu(tx: Tx, p: GrowthProfile, ngay: string, input: z.infer<typeof thu>) {
  const openOn = input.afterDays ? doiNgay(ngay, input.afterDays) : input.openOn ?? null;
  const openLevel = input.openLevel ?? null;
  if (openOn && ![30, 90, 365].includes(cachNgay(ngay, openOn)))
    throw new BadRequestError('Chọn ngày mở sau 30, 90 hoặc 365 ngày');
  if (openLevel && openLevel <= p.highestLevel) throw new BadRequestError('Chọn một mức chưa đạt');
  const t = await tx.growthLetter.create({ data: { userId: p.userId, openOn, openLevel, body: input.body }, select: phongBi });
  return { ...t, toiHan: false };
}

export async function moThu(tx: Tx, p: GrowthProfile, ngay: string, now: Date, id: number) {
  const where = { id, userId: p.userId };
  const t = await tx.growthLetter.findFirst({ where, select: phongBi });
  if (!t) throw new NotFoundError('Không tìm thấy thư');
  if (!t.openedAt) {
    if (!toiHan(t, p, ngay)) throw new ConflictError('Thư chưa đến hạn mở');
    await tx.growthLetter.update({ where, data: { openedAt: now }, select: { id: true } });
  }
  const daMo = await tx.growthLetter.findFirstOrThrow({ where: { ...where, openedAt: { not: null } }, select: { ...phongBi, body: true } });
  return { ...daMo, toiHan: true };
}
