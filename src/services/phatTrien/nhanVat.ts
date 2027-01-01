import type { GrowthProfile, Prisma } from '@prisma/client';
import { NotFoundError } from '../../middleware/errorHandler.js';
import { cauHoi } from './cauHoi.js';
import { doVat, trangThai, vocDang } from './luat.js';
import { cachNgay, doiNgay, gioDiaPhuong, ngayDiaPhuong } from './ngay.js';
import { docMuc, type Tx } from './soDiem.js';
import { demThu } from './thu.js';

export async function goc(tx: Tx, p: GrowthProfile) {
  const where = { userId: p.userId, revokedAt: null };
  const ngay = await tx.growthEvent.groupBy({ by: ['localDate'], where: { ...where, sourceType: { in: ['TASK', 'FOCUS', 'LESSON', 'LANGUAGE', 'STUDY'] } } });
  return { muc: await docMuc(tx, p), room: p.room, doVat: doVat(p.highestLevel), soNgay: ngay.length,
    soBai: await tx.growthEvent.count({ where: { ...where, sourceType: { in: ['LESSON', 'LANGUAGE', 'STUDY'] } } }),
    soCotMoc: await tx.growthEvent.count({ where: { ...where, sourceType: 'MILESTONE' } }) };
}

async function nhanVat(tx: Tx, p: GrowthProfile, ngay: string, now: Date, vangMat: number,
  energy: number | null, daLam: boolean) {
  const { userId } = p;
  const chon = { category: true, goal: { select: { category: true } }, language: true, activityType: true };
  const tapTrung = await tx.dashboardTask.findFirst({ where: { userId, archivedAt: null, done: false, focusStartedAt: { not: null } },
    select: chon, orderBy: [{ focusStartedAt: 'desc' }, { id: 'desc' }] });
  const ganDay = tapTrung ?? await tx.dashboardTask.findFirst({ where: { userId, done: true,
    completedAt: { gte: new Date(+now - 7200000), lte: now } }, select: chon, orderBy: [{ completedAt: 'desc' }, { id: 'desc' }] });
  const cu: Record<string, string> = { study: 'SCHOOL', exercise: 'HEALTH', work: 'WORK' };
  const dangLam = ganDay ? ganDay.category ?? ganDay.goal?.category ??
    (ganDay.language ? 'LANGUAGE' : cu[ganDay.activityType ?? ''] ?? null) : null;
  const moc = await tx.growthMilestone.aggregate({ where: { userId, goal: {
    userId, horizon: 'DREAM', status: { not: 'DROPPED' },
  } }, _count: { _all: true, doneAt: true } });
  const { _all: tong, doneAt: xong } = moc._count;
  const phanTram = tong ? Math.floor(100 * xong / tong) : 0;
  return { than: p.companion, ten: p.avatarName ?? 'Mình', ...vocDang(p.highestLevel), doMac: p.outfit, dangLam,
    trangThai: trangThai(gioDiaPhuong(now, p.timezone), !!tapTrung, vangMat, daLam, energy),
    mo: { cau: p.dreamText, doMac: p.dreamOutfit, phanTram }, thuToiHan: await demThu(tx, p, ngay) };
}

// Chỉ ghi ngày đang hoạt động, không dựng lại ngày cũ từ hồ sơ hiện tại.
export async function chup(tx: Tx, p: GrowthProfile, now: Date, plannedCount?: number) {
  const { userId } = p;
  const localDate = ngayDiaPhuong(now, p.timezone);
  const userId_localDate = { userId, localDate };
  const truoc = await tx.growthDay.findFirst({ where: { userId, localDate: { lt: localDate }, levelAt: { not: null } },
    select: { localDate: true }, orderBy: { localDate: 'desc' } });
  const vangMat = truoc ? cachNgay(truoc.localDate, localDate) - 1 : 0;
  const d = await tx.growthDay.findUnique({ where: { userId_localDate } });
  const daLam = !!(d?.answer || d?.learned || await tx.growthEvent.findFirst({
    where: { ...userId_localDate, revokedAt: null }, select: { id: true },
  }));
  const ban = { nhanVat: await nhanVat(tx, p, localDate, now, vangMat, d?.energy ?? null, daLam), goc: await goc(tx, p) };
  const data = { snapshot: ban as Prisma.InputJsonObject, levelAt: p.highestLevel, outfitAt: p.outfit };
  const ngay = await tx.growthDay.upsert({ where: { userId_localDate }, update: data,
    create: { ...userId_localDate, questionId: cauHoi(localDate).id, plannedCount, ...data } });
  return { ...ban, ngay, vangMat, lanDau: !truoc && !d };
}

type Ban = Pick<Awaited<ReturnType<typeof chup>>, 'nhanVat' | 'goc'>;

async function banCu(tx: Tx, userId: number, ngay: string): Promise<Ban> {
  const d = await tx.growthDay.findFirst({ where: { userId, localDate: { lte: ngay }, levelAt: { not: null } },
    orderBy: { localDate: 'desc' }, select: { localDate: true, snapshot: true } });
  if (!d?.snapshot) throw new NotFoundError('Chưa có phiên bản ngày này');
  const ban = d.snapshot as unknown as Ban;
  if (d.localDate === ngay) return ban;
  // Ngày vắng giữ dáng và phòng lần cuối, không kéo theo trạng thái đang làm.
  return { ...ban, nhanVat: { ...ban.nhanVat, dangLam: null, trangThai: 'THUONG' } };
}

export async function xemNhanVat(tx: Tx, p: GrowthProfile, ngay: string, now: Date, xem: string) {
  if (xem > ngay) throw new NotFoundError('Chưa có phiên bản ngày này');
  const ban = xem === ngay ? await chup(tx, p, now) : await banCu(tx, p.userId, xem);
  return ban.nhanVat;
}

export async function cacBan(tx: Tx, p: GrowthProfile, ngay: string, now: Date) {
  const { nhanVat, goc } = await chup(tx, p, now);
  const dau = await tx.growthDay.findFirstOrThrow({ where: { userId: p.userId, localDate: { lte: ngay }, levelAt: { not: null } },
    select: { localDate: true }, orderBy: { localDate: 'asc' } });
  const ds: (Ban & { ngay: string })[] = [];
  const moc = doiNgay(ngay, -30);
  if (dau.localDate < ngay) ds.push({ ngay: dau.localDate, ...await banCu(tx, p.userId, dau.localDate) });
  if (dau.localDate < moc) ds.push({ ngay: moc, ...await banCu(tx, p.userId, moc) });
  ds.push({ ngay, nhanVat, goc });
  return ds;
}
