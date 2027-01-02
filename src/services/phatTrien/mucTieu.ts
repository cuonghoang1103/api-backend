import type { GrowthProfile } from '@prisma/client';
import type { z } from 'zod';
import { prisma } from '../../config/database.js';
import { BadRequestError, NotFoundError } from '../../middleware/errorHandler.js';
import { LAN_HOI_LAI, tienDo } from './luat.js';
import { MUI_GIO, ngayDiaPhuong } from './ngay.js';
import { ghiSo, type Tx } from './soDiem.js';
import type * as k from './kiemTra.js';
import { kemViec, viec } from './viec.js';

const thuTu = [{ sortOrder: 'asc' as const }, { id: 'asc' as const }];

export async function mucTieu(userId: number) {
  const [p, ds] = await Promise.all([
    prisma.growthProfile.findUnique({ where: { userId }, select: { timezone: true } }),
    prisma.growthGoal.findMany({
      where: { userId }, orderBy: thuTu, include: {
        milestones: { where: { userId }, orderBy: thuTu },
        tasks: { where: { userId, parentId: null, archivedAt: null }, orderBy: thuTu, include: kemViec(userId) },
      },
    }),
  ]);
  return ds.map(({ milestones, tasks, ...m }) => ({ ...m, cotMoc: milestones,
    viec: tasks.map(t => viec(t, p?.timezone ?? MUI_GIO)), tienDo: tienDo(milestones, tasks) }));
}

export async function luuMucTieu(tx: Tx, userId: number, id: number | null, data: Partial<z.infer<typeof k.mucTieu>>) {
  const cu = id ? await tx.growthGoal.findFirst({ where: { userId, id } }) : null;
  if (id && !cu) throw new NotFoundError('Không tìm thấy mục tiêu');
  const moi = { ...cu, ...data };
  if (moi.category === 'CUSTOM' && !moi.categoryName) throw new BadRequestError('Thiếu tên loại mục tiêu');
  if (moi.category === 'LANGUAGE' && !moi.language) throw new BadRequestError('Thiếu ngôn ngữ');
  const doneAt = moi.status === 'DONE' ? cu?.doneAt ?? new Date() : null;
  return id ? tx.growthGoal.update({ where: { id, userId }, data: { ...data, doneAt } })
    : tx.growthGoal.create({ data: { userId, ...data as z.infer<typeof k.mucTieu>, doneAt } });
}

export async function luuCotMoc(tx: Tx, p: GrowthProfile, goalId: number | null, id: number | null,
  { done, ...data }: Partial<z.infer<typeof k.cotMoc>>) {
  const { userId } = p;
  const cu = id ? await tx.growthMilestone.findFirst({ where: { userId, id } }) : null;
  if (id && !cu) throw new NotFoundError('Không tìm thấy cột mốc');
  const goal = await tx.growthGoal.findFirst({ where: { userId, id: goalId ?? cu!.goalId } });
  if (!goal) throw new NotFoundError('Không tìm thấy mục tiêu');
  const doneAt = done === undefined ? cu?.doneAt ?? null : done ? cu?.doneAt ?? new Date() : null;
  const m = id ? await tx.growthMilestone.update({ where: { userId, id }, data: { ...data, doneAt } })
    : await tx.growthMilestone.create({ data: { userId, goalId: goal.id, ...data, title: data.title!, doneAt } });
  const sourceKey = 'milestone:' + m.id;
  if (doneAt && !cu?.doneAt) await ghiSo(tx, p, [{ sourceKey, sourceType: 'MILESTONE', title: m.title,
    goalId: goal.id, category: goal.category, localDate: ngayDiaPhuong(doneAt, p.timezone) }]);
  if (!doneAt && cu?.doneAt) await tx.growthEvent.updateMany({ where: { userId, sourceKey }, data: { revokedAt: new Date() } });
  return m;
}

export async function ghiChu(userId: number) {
  const [ds, dem] = await Promise.all([
    prisma.growthNote.findMany({ where: { userId }, orderBy: { id: 'desc' } }),
    prisma.growthEvent.groupBy({ by: ['noteId'], where: { userId, noteId: { not: null }, revokedAt: null, sourceType: 'TASK' }, _count: true }),
  ]);
  const so = new Map(dem.map(x => [x.noteId, x._count]));
  return ds.map(n => {
    const soLan = so.get(n.id) ?? 0;
    return { ...n, soLan, hoiLai: n.kind === 'IMPROVE' && n.status === 'ACTIVE' && soLan >= LAN_HOI_LAI };
  });
}

export async function luuGhiChu(tx: Tx, p: GrowthProfile, id: number | null, data: Partial<z.infer<typeof k.ghiChu>>) {
  const { userId } = p;
  const cu = id ? await tx.growthNote.findFirst({ where: { userId, id } }) : null;
  if (id && !cu) throw new NotFoundError('Không tìm thấy ghi chú');
  const moi = { ...cu, ...data };
  if (moi.kind === 'IMPROVE' && !moi.smallAction) throw new BadRequestError('Thiếu hành động nhỏ');
  if (moi.kind !== 'IMPROVE' && moi.status === 'RESOLVED') throw new BadRequestError('Chỉ xác nhận điểm cần sửa');
  const now = new Date();
  const resolvedAt = moi.status === 'RESOLVED' ? cu?.resolvedAt ?? now : null;
  const n = id ? await tx.growthNote.update({ where: { userId, id }, data: { ...data, resolvedAt } })
    : await tx.growthNote.create({ data: { userId, ...data as z.infer<typeof k.ghiChu>, resolvedAt } });
  const localDate = ngayDiaPhuong(now, p.timezone);
  const sourceKey = 'note:' + n.id;
  if (resolvedAt && !cu?.resolvedAt) await ghiSo(tx, p, [{ sourceKey, sourceType: 'NOTE', title: n.text, localDate }]);
  if (!resolvedAt && cu?.resolvedAt) await tx.growthEvent.updateMany({ where: { userId, sourceKey }, data: { revokedAt: now } });
  const where = { userId, growthNoteId: n.id, archivedAt: null, repeat: 'daily' };
  if (n.kind !== 'IMPROVE' || resolvedAt) {
    await tx.dashboardTask.updateMany({ where, data: { repeat: 'none' } });
  } else {
    const doi = await tx.dashboardTask.updateMany({ where, data: { title: n.smallAction! } });
    if (!doi.count) await tx.dashboardTask.create({ data: { ...where, title: n.smallAction!, scope: 'today', date: localDate, estimateMinutes: 5 } });
  }
  return n;
}
