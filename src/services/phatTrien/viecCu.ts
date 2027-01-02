import { randomUUID } from 'node:crypto';
import type { Prisma } from '@prisma/client';
import type { z } from 'zod';
import { BadRequestError, NotFoundError } from '../../middleware/errorHandler.js';
import type { viecCu } from './kiemTra.js';
import { dauNgay, doiNgay } from './ngay.js';
import type { Tx } from './soDiem.js';
import { gioViec, kemViec, locCu, viec } from './viec.js';

export async function viecTon(tx: Tx, userId: number, ngay: string, timezone: string, now: Date) {
  const where = locCu(userId, ngay);
  const tong = await tx.dashboardTask.count({ where });
  const lay = (them: Prisma.DashboardTaskWhereInput, take?: number) => tx.dashboardTask.findMany({
    where: { ...where, ...them }, include: kemViec(userId), take,
    orderBy: [{ date: 'desc' }, { id: 'desc' }],
  });
  const ds = tong ? await lay({ OR: [{ goalId: { not: null } }, { dueAt: { gte: now } }] }, 3) : [];
  if (ds.length < Math.min(tong, 3)) ds.push(...await lay({
    goalId: null, OR: [{ dueAt: null }, { dueAt: { lt: now } }],
  }, 3 - ds.length));
  // Xét hạn trên toàn bộ danh sách, kể cả việc ngoài ba dòng xem trước.
  const ganHan = tong ? await lay({ dueAt: {
    gte: dauNgay(doiNgay(ngay, -6), timezone), lt: dauNgay(doiNgay(ngay, 8), timezone),
  } }) : [];
  return { viecCu: { tong, ds: ds.map(t => viec(t, timezone)) }, ganHan };
}

export async function cat(tx: Tx, userId: number, ngay: string, now: Date, loc: { id: number } | { truocNgay: string }) {
  const maHoanTac = randomUUID();
  const where = locCu(userId, ngay);
  if ('id' in loc) where.id = loc.id;
  else if (loc.truocNgay < ngay) where.date = { lt: loc.truocNgay };
  const data = { archivedAt: now, archiveBatch: maHoanTac };
  const { count } = await tx.dashboardTask.updateMany({ where, data });
  if (!count && 'id' in loc) throw new NotFoundError('Không tìm thấy việc cũ');
  if (count) await tx.dashboardTask.updateMany({
    where: { userId, archivedAt: null, parent: { userId, archiveBatch: maHoanTac } }, data,
  });
  return { daCat: count, maHoanTac };
}

export async function hoanTac(tx: Tx, userId: number, maHoanTac: string, now: Date) {
  const where = { userId, archiveBatch: maHoanTac, archivedAt: { gt: new Date(+now - 86400000) } };
  const daLayLai = await tx.dashboardTask.count({ where: { ...where, parentId: null } });
  if (!daLayLai) throw new NotFoundError('Mã không còn hiệu lực');
  await tx.dashboardTask.updateMany({ where, data: { archivedAt: null, archiveBatch: null } });
  return { daLayLai };
}

export async function chonViecCu(tx: Tx, userId: number, timezone: string, ngay: string, now: Date, input: z.infer<typeof viecCu>) {
  const { id, chon } = input;
  if (chon === 'CAT') return cat(tx, userId, ngay, now, { id });
  const date = chon === 'HOM_NAY' ? ngay : input.ngay ?? doiNgay(ngay, 1);
  if (chon === 'DE_SAU' && date <= ngay) throw new BadRequestError('Hãy chọn một ngày sau hôm nay');
  const cu = await tx.dashboardTask.findFirst({ where: { ...locCu(userId, ngay), id } });
  if (!cu) throw new NotFoundError('Không tìm thấy việc cũ');
  return viec(await tx.dashboardTask.update({ where: { id, userId, archivedAt: null, done: false },
    data: { date, scope: 'today', batDauAt: gioViec(date, timezone, undefined, cu), postponedCount: { increment: 1 } },
    include: kemViec(userId) }), timezone);
}
