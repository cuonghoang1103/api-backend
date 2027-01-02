import type { DashboardTask, Prisma } from '@prisma/client';
import type { z } from 'zod';
import { BadRequestError, NotFoundError } from '../../middleware/errorHandler.js';
import { boDauThuong } from '../search/bm25.js';
import type * as k from './kiemTra.js';
import { dauNgay, doiNgay, ngayDiaPhuong } from './ngay.js';
import { canOn, MOC_ON } from './onLai.js';
import type { Tx } from './soDiem.js';
import { tin } from './tin.js';

type GhiChu = z.infer<typeof k.hieuBai>;
type HoSo = { userId: number; timezone: string };

// Gửi lại cùng nội dung không đổi ngày viết hoặc làm mất lịch ôn.
export function ghiHieuBai(cu: DashboardTask | undefined, data: GhiChu, now: Date) {
  if (data.hocDuoc === undefined && data.conMo === undefined) return {};
  const hocDuoc = data.hocDuoc === undefined ? cu?.hocDuoc ?? null : data.hocDuoc || null;
  const conMo = data.conMo === undefined ? cu?.conMo ?? null : data.conMo || null;
  if (cu && hocDuoc === cu.hocDuoc && conMo === cu.conMo) return {};
  return { hocDuoc, conMo, hocDuocLuc: hocDuoc || conMo ? now : null, onLanCuoi: null, onLaiNgay: null };
}

const chon = {
  id: true, title: true, linkUrl: true, linkLabel: true, goalId: true, hocDuoc: true, conMo: true,
  hocDuocLuc: true, onLanCuoi: true, onLaiNgay: true, category: true,
  goal: { select: { title: true, category: true, categoryName: true } },
} satisfies Prisma.DashboardTaskSelect;
type Muc = Prisma.DashboardTaskGetPayload<{ select: typeof chon }>;
const thuTu = [{ hocDuocLuc: 'desc' }, { id: 'desc' }] satisfies Prisma.DashboardTaskOrderByWithRelationInput[];

async function themLoiNhan(tx: Tx, p: HoSo, ds: Muc[]) {
  if (!ds.length) return [];
  const tinNhan = await tx.growthMessage.findMany({
    where: { userId: p.userId, viecId: { in: ds.map(v => v.id) } }, orderBy: { id: 'desc' },
  });
  return ds.map(v => ({
    viecId: v.id, title: v.title, ngay: ngayDiaPhuong(v.hocDuocLuc!, p.timezone),
    linkUrl: v.linkUrl, linkLabel: v.linkLabel, goalId: v.goalId, hocDuoc: v.hocDuoc, conMo: v.conMo,
    loiNhan: tinNhan.filter(t => t.viecId === v.id).map(tin),
  }));
}

function loc(userId: number): Prisma.DashboardTaskWhereInput {
  return { userId, archivedAt: null, hocDuocLuc: { not: null } };
}

export async function soHieuBai(tx: Tx, p: HoSo, q: {
  q?: string; mon?: string; truoc?: string | number; from?: string; to?: string;
}) {
  const { userId, timezone } = p;
  if (q.from && q.to && q.from > q.to) throw new BadRequestError('Ngày bắt đầu phải trước hoặc bằng ngày kết thúc');
  const where = loc(userId);
  const den = typeof q.truoc === 'string' ? q.truoc : q.to && doiNgay(q.to, 1);
  where.hocDuocLuc = { not: null, gte: q.from ? dauNgay(q.from, timezone) : undefined,
    lt: den ? dauNgay(den, timezone) : undefined };
  let cursor = typeof q.truoc === 'number' ? { id: q.truoc } : undefined;
  if (cursor && !await tx.dashboardTask.findFirst({ where: { ...where, ...cursor }, select: { id: true } }))
    throw new NotFoundError('Không tìm thấy ghi chú');
  const tu = boDauThuong(q.q ?? ''), mon = boDauThuong(q.mon ?? '');
  const ds: Muc[] = [];
  // Lọc bỏ dấu trước khi cắt trang. Chỉ đọc từng lô của người hỏi.
  const take = tu || mon ? 100 : 30;
  while (ds.length < 30) {
    const rows = await tx.dashboardTask.findMany({ where, select: chon, orderBy: thuTu, take, cursor, skip: cursor ? 1 : 0 });
    for (const v of rows) {
      const nhan = [v.title, v.linkLabel, v.goal?.title, v.goal?.categoryName, v.category, v.goal?.category].join(' ');
      if (mon && !boDauThuong(nhan).includes(mon)) continue;
      if (tu && !boDauThuong([nhan, v.hocDuoc, v.conMo].join(' ')).includes(tu)) continue;
      ds.push(v);
      if (ds.length === 30) break;
    }
    if (rows.length < take) break;
    cursor = { id: rows[rows.length - 1].id };
  }
  return themLoiNhan(tx, p, ds);
}

export async function onLai(tx: Tx, p: HoSo, ngay: string) {
  const { userId, timezone } = p;
  const moc = MOC_ON.map(n => ({ hocDuocLuc: {
    gte: dauNgay(doiNgay(ngay, -n), timezone), lt: dauNgay(doiNgay(ngay, 1 - n), timezone),
  } }));
  const ds = await tx.dashboardTask.findMany({
    where: { ...loc(userId), OR: [{ onLaiNgay: { lte: ngay } }, { onLaiNgay: null, OR: moc }] },
    select: chon, orderBy: [{ onLaiNgay: 'asc' }, ...thuTu],
  });
  const v = ds.find(t => t.hocDuocLuc && canOn({ ...t, hocDuocLuc: t.hocDuocLuc }, ngay, timezone));
  return v ? (await themLoiNhan(tx, p, [v]))[0] : null;
}

export async function daOn(tx: Tx, userId: number, id: number, ngay: string, nho: boolean) {
  const where = { ...loc(userId), id };
  const v = await tx.dashboardTask.findFirst({ where, select: { onLanCuoi: true, onLaiNgay: true } });
  if (!v) throw new NotFoundError('Không tìm thấy ghi chú');
  if (v.onLanCuoi === ngay) return { nho: !v.onLaiNgay, onLaiNgay: v.onLaiNgay };
  const onLaiNgay = nho ? null : doiNgay(ngay, 1);
  await tx.dashboardTask.update({ where, data: { onLanCuoi: ngay, onLaiNgay } });
  return { nho, onLaiNgay };
}
