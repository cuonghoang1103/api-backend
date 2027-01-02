import type { GrowthMessage } from '@prisma/client';
import type { z } from 'zod';
import { NotFoundError } from '../../middleware/errorHandler.js';
import type * as k from './kiemTra.js';
import type { Tx } from './soDiem.js';
import { layViec } from './viec.js';

export function tin({ id, tu, chu, viecId, docLuc, createdAt }: GrowthMessage) {
  return { id, tu, chu, viecId, docLuc, createdAt, chuaDoc: !docLuc };
}

export async function docTin(tx: Tx, userId: number, take = 20) {
  const ds = await tx.growthMessage.findMany({ where: { userId }, orderBy: { id: 'desc' }, take });
  return ds.map(tin);
}

// Gọi dưới khoá hồ sơ để hai lượt gửi cùng lúc vẫn giữ đúng 200 tin mới nhất.
export async function guiTin(tx: Tx, userId: number, data: z.infer<typeof k.tin>) {
  if (data.viecId) await layViec(tx, userId, data.viecId);
  const moi = await tx.growthMessage.create({ data: { userId, ...data } });
  const cu = await tx.growthMessage.findFirst({ where: { userId }, orderBy: { id: 'desc' }, skip: 200, select: { id: true } });
  if (cu) await tx.growthMessage.deleteMany({ where: { userId, id: { lte: cu.id } } });
  return tin(moi);
}

export async function daDoc(tx: Tx, userId: number, now: Date, id?: number) {
  const where = { userId, id };
  if (id && !await tx.growthMessage.findFirst({ where, select: { id: true } })) throw new NotFoundError('Không tìm thấy tin');
  const { count } = await tx.growthMessage.updateMany({ where: { ...where, docLuc: null }, data: { docLuc: now } });
  return { daDoc: count };
}
