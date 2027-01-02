import type { DashboardTask, GrowthProfile, Prisma } from '@prisma/client';
import type { z } from 'zod';
import type * as k from './kiemTra.js';
import { prisma } from '../../config/database.js';
import { BadRequestError, NotFoundError } from '../../middleware/errorHandler.js';
import { scopeDate } from '../../utils/dashboard.js';
import { khiTichXong } from '../dashboard/chamCong.js';
import { dauNgay, doiNgay, gioDiaPhuong, lucDiaPhuong, MUI_GIO, ngayDiaPhuong } from './ngay.js';
import { kyLap } from './lichLuat.js';
import { ghiHieuBai } from './hieuBai.js';
import { chup } from './nhanVat.js';
import { khoaViec } from './luat.js';
import { docMuc, ghiSo, khoaHoSo, suKien, type Tx } from './soDiem.js';

export const kemViec = (userId: number) => ({
  goal: { select: { title: true, categoryName: true, category: true, language: true, skill: true } },
  con: { where: { userId, archivedAt: null }, orderBy: { id: 'asc' as const }, select: { id: true, title: true, done: true } },
});
type DayDu = Prisma.DashboardTaskGetPayload<{ include: ReturnType<typeof kemViec> }>;

export function gioViec(date: string, timezone: string, batDau?: string | null, cu?: DashboardTask) {
  if (batDau === undefined && (!cu?.batDauAt || cu.date === date)) return undefined;
  if (batDau === null) return null;
  const luc = lucDiaPhuong(date, batDau ?? gioDiaPhuong(cu!.batDauAt!, timezone), timezone);
  if (!luc) throw new BadRequestError('Giờ bắt đầu không tồn tại trong ngày này');
  return luc;
}

export function viec(t: DayDu, timezone: string) {
  const { id, title, done, date, dueAt, priority, repeat, goalId, milestoneId, growthNoteId: noteId,
    linkUrl, linkLabel, estimateMinutes, postponedCount, focusStartedAt, focusMinutes, remindAt, note, con, completedAt } = t;
  return { id, title, done, date, dueAt, priority, repeat, goalId, milestoneId, noteId, linkUrl, linkLabel,
    themBoi: t.addedBy,
    hocDuoc: t.hocDuoc, conMo: t.conMo,
    batDau: t.batDauAt ? gioDiaPhuong(t.batDauAt, timezone) : null,
    estimateMinutes, postponedCount, focusStartedAt, focusMinutes, remindAt, note, con, completedAt,
    category: t.category ?? t.goal?.category ?? null, categoryName: t.goal?.categoryName ?? null,
    language: t.language ?? t.goal?.language ?? null, skill: t.skill ?? t.goal?.skill ?? null, goalTitle: t.goal?.title ?? null };
}

export async function layViec(tx: Tx, userId: number, id: number) {
  const t = await tx.dashboardTask.findFirst({ where: { id, userId, archivedAt: null }, include: kemViec(userId) });
  if (!t) throw new NotFoundError('Không tìm thấy việc');
  return t;
}

type SuaViec = Partial<z.infer<typeof k.viec>>;
type TroLy = z.infer<typeof k.troLy>;

// Cả HTTP và MCP đi qua cùng kiểm tra liên kết, giờ địa phương và số lần dời.
export async function luuViec(tx: Tx, p: GrowthProfile, ngay: string, input: SuaViec, id?: number,
  troLy?: { who: TroLy; remind?: string }) {
  const { userId, timezone } = p;
  const { noteId, batDau, hocDuoc, conMo, ...data } = input;
  const cu = id ? await layViec(tx, userId, id) : undefined;
  const date = data.date ?? cu?.date ?? ngay;
  const title = data.title ?? cu?.title;
  if (!title) throw new BadRequestError('Thiếu tên việc');
  const refs = await kiemLienKet(tx, userId, { ...data, noteId }, cu);
  const batDauAt = gioViec(date, timezone, batDau, cu);
  const ghiChu = ghiHieuBai(cu, { hocDuoc, conMo }, new Date());
  if (troLy && (troLy.remind !== undefined || batDauAt !== undefined || !cu)) {
    const gio = troLy.remind || (cu?.remindAt && date !== cu.date && troLy.remind === undefined
      ? gioDiaPhuong(cu.remindAt, timezone) : null);
    data.remindAt = gio ? gioViec(date, timezone, gio) : batDauAt === undefined ? cu?.batDauAt : batDauAt;
  }
  const include = kemViec(userId);
  if (troLy && (!cu || cu.title !== title || cu.date !== date)) {
    const khoa = (s: string) => s.replace(/\s+/gu, '').toLowerCase();
    const ds = await tx.dashboardTask.findMany({ where: { userId, date, archivedAt: null, parentId: null },
      orderBy: { id: 'asc' }, include });
    const trung = ds.find(t => t.id !== id && khoa(t.title) === khoa(title));
    if (trung) return viec(trung, timezone);
  }
  if (!cu) {
    return viec(await tx.dashboardTask.create({ data: {
      userId, scope: 'today', ...data, title, date, batDauAt, ...refs, ...ghiChu, addedBy: troLy?.who,
    }, include }), timezone);
  }
  return viec(await tx.dashboardTask.update({ where: { userId, id: cu.id, archivedAt: null }, data: {
    ...data, ...refs, ...ghiChu, batDauAt, remindedAt: data.remindAt !== undefined ? null : undefined,
    postponedCount: date > cu.date ? { increment: 1 } : undefined,
  }, include }), timezone);
}

// Hai danh sách dùng chung ranh giới tuần (thứ hai) và tháng.
function trongKy(ngay: string): Prisma.DashboardTaskWhereInput[] {
  const moc = new Date(ngay);
  const tuan = scopeDate('week', moc);
  return [
    { scope: 'week', date: { gte: tuan, lt: doiNgay(tuan, 7) } },
    { scope: 'month', date: { startsWith: ngay.slice(0, 7) + '-' } },
  ];
}

const conDangLam = (userId: number) => ({ con: { some: { userId, archivedAt: null, focusStartedAt: { not: null } } } });

export function locHomNay(userId: number, ngay: string, timezone: string): Prisma.DashboardTaskWhereInput {
  return { userId, archivedAt: null, parentId: null, OR: [
    { date: ngay }, ...trongKy(ngay), { focusStartedAt: { not: null } }, conDangLam(userId),
    { done: true, completedAt: { gte: dauNgay(ngay, timezone), lt: dauNgay(doiNgay(ngay, 1), timezone) } },
  ] };
}

export function locCu(userId: number, ngay: string): Prisma.DashboardTaskWhereInput {
  return { userId, archivedAt: null, parentId: null, done: false, date: { lt: ngay }, focusStartedAt: null,
    NOT: [...trongKy(ngay), conDangLam(userId)] };
}

export async function vong(tx: Tx, p: GrowthProfile, ngay: string) {
  const ds = await tx.dashboardTask.groupBy({ by: ['done'], where: locHomNay(p.userId, ngay, p.timezone), _count: true });
  return { xong: ds.find(v => v.done)?._count ?? 0, tong: ds.reduce((s, v) => s + v._count, 0) };
}

// Chuyển quyền lặp từ bản cũ sang bản mới trong cùng giao dịch.
// Hai tab cùng thấy bản cũ nhưng chỉ một tab tắt được repeat.
export async function sinhViecLap(userId: number, homNayClient: string, client?: Tx, timezone?: string) {
  const sinh = async (tx: Tx) => {
    const cho = await tx.dashboardTask.findMany({
      where: { userId, archivedAt: null, repeat: { not: 'none' }, date: { lt: homNayClient } },
      orderBy: { id: 'asc' },
    });
    for (const v of cho) {
      const date = kyLap(v, homNayClient);
      if (!date) continue;
      const doi = await tx.dashboardTask.updateMany({
        where: { userId, id: v.id, repeat: v.repeat, date: v.date, archivedAt: null }, data: { repeat: 'none' },
      });
      if (!doi.count) continue;
      const { scope, title, exp, activityType, note, priority, repeat, sortOrder, doKho, phutLam, goalId,
        milestoneId, growthNoteId, category, language, skill, linkUrl, linkLabel, activityKey, estimateMinutes } = v;
      const daCo = await tx.dashboardTask.findFirst({
        where: { userId, scope, date, title, goalId, milestoneId, growthNoteId, archivedAt: null },
        select: { id: true },
      });
      if (daCo) continue;
      let batDauAt = null;
      if (v.batDauAt) {
        timezone ??= (await tx.growthProfile.findUnique({ where: { userId } }))?.timezone ?? MUI_GIO;
        batDauAt = lucDiaPhuong(date, gioDiaPhuong(v.batDauAt, timezone), timezone);
      }
      await tx.dashboardTask.create({ data: { userId, scope, date, title, exp, activityType, addedBy: v.addedBy,
        note, priority, repeat, sortOrder, doKho, phutLam, batDauAt, goalId, milestoneId, growthNoteId, category,
        language, skill, linkUrl, linkLabel, activityKey, estimateMinutes } });
    }
  };
  return client ? sinh(client) : prisma.$transaction(sinh);
}

export async function dungTapTrung(tx: Tx, p: GrowthProfile, t: DashboardTask, now: Date, phut?: number) {
  if (!t.focusStartedAt) return;
  const minutes = Math.max(0, Math.min(phut ?? Infinity, Math.floor((+now - +t.focusStartedAt) / 60000)));
  const { userId, id } = t;
  await tx.dashboardTask.update({ where: { userId, id }, data: { focusStartedAt: null, focusMinutes: { increment: minutes } } });
  if (minutes) await ghiSo(tx, p, [{
    sourceType: 'FOCUS', sourceKey: 'focus:' + id + ':' + t.focusStartedAt.getTime(), taskId: id,
    title: t.title, minutes, localDate: ngayDiaPhuong(now, p.timezone), category: t.category,
  }]);
}

export async function hoanTatViec(tx: Tx, userId: number, id: number, xong: boolean | undefined,
  sua: Prisma.DashboardTaskUncheckedUpdateInput = {}, now = new Date()) {
  const p = await khoaHoSo(tx, userId);
  const localDate = ngayDiaPhuong(now, p.timezone);
  const truoc = await layViec(tx, userId, id);
  const where = { id, userId, archivedAt: null };
  const ghiChu = ghiHieuBai(truoc, {
    hocDuoc: typeof sua.hocDuoc === 'string' || sua.hocDuoc === null ? sua.hocDuoc : undefined,
    conMo: typeof sua.conMo === 'string' || sua.conMo === null ? sua.conMo : undefined,
  }, now);
  if (Object.keys(sua).length) await tx.dashboardTask.update({ where, data: {
    ...sua, ...ghiChu, postponedCount: typeof sua.date === 'string' && sua.date > truoc.date ? { increment: 1 } : undefined,
  } });
  const mucCu = await docMuc(tx, p);
  const doi = xong === undefined ? false : (await tx.dashboardTask.updateMany({
    where: { ...where, done: !xong }, data: { done: xong, completedAt: xong ? now : null },
  })).count > 0;
  let uyTin = null;
  if (doi && xong) {
    await dungTapTrung(tx, p, truoc, now);
    uyTin = await khiTichXong(userId, truoc, now, tx);
  }
  const task = await layViec(tx, userId, id);
  const v = viec(task, p.timezone);
  const sourceKey = khoaViec(id, task.activityKey, localDate);
  let event = null;
  if (doi && xong) {
    const sourceType = sourceKey.startsWith('lang:') ? 'LANGUAGE' : sourceKey.startsWith('lesson:') ? 'LESSON'
      : sourceKey.startsWith('study:') ? 'STUDY' : 'TASK';
    [event] = await ghiSo(tx, p, [{ sourceKey, sourceType, title: v.title, taskId: id, goalId: v.goalId,
      noteId: v.noteId, category: v.category ?? (sourceType === 'LANGUAGE' ? 'LANGUAGE' : sourceType === 'TASK' ? null : 'SCHOOL'),
      language: v.language, skill: v.skill, link: v.linkUrl, localDate, createdAt: now }]);
  } else if (doi) {
    await tx.growthEvent.updateMany({ where: { userId, taskId: id, sourceType: { not: 'FOCUS' }, revokedAt: null },
      data: { revokedAt: now } });
  } else if (xong) {
    event = await tx.growthEvent.findFirst({ where: { userId, revokedAt: null, sourceType: { not: 'FOCUS' },
      OR: [{ taskId: id }, { sourceKey }] } });
  }
  const vongNgay = await vong(tx, p, localDate);
  const muc = doi ? (await chup(tx, p, now, vongNgay.tong)).goc.muc : mucCu;
  return { task, uyTin, viec: v, muc, vong: vongNgay, suKien: event ? suKien(event) : null, lenMuc: muc.level > mucCu.level };
}

export async function kiemLienKet(tx: Tx, userId: number, data: {
  goalId?: number | null; milestoneId?: number | null; noteId?: number | null;
}, cu?: DashboardTask) {
  let goalId = data.goalId === undefined ? cu?.goalId : data.goalId;
  const milestoneId = data.milestoneId !== undefined ? data.milestoneId :
    goalId !== cu?.goalId ? null : cu?.milestoneId;
  if (milestoneId) {
    const m = await tx.growthMilestone.findFirst({ where: { id: milestoneId, userId } });
    if (!m) throw new NotFoundError('Không tìm thấy cột mốc');
    if (goalId !== m.goalId && data.goalId !== undefined) throw new BadRequestError('Cột mốc không thuộc mục tiêu');
    goalId = m.goalId;
  }
  if (goalId && !await tx.growthGoal.findFirst({ where: { id: goalId, userId } })) throw new NotFoundError('Không tìm thấy mục tiêu');
  if (data.noteId && !await tx.growthNote.findFirst({ where: { id: data.noteId, userId, kind: 'IMPROVE', status: 'ACTIVE' } }))
    throw new NotFoundError('Không tìm thấy điểm cần sửa');
  return { goalId, milestoneId, growthNoteId: data.noteId };
}
