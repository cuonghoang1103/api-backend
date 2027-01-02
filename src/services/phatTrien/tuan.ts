import type { GrowthProfile } from '@prisma/client';
import type { z } from 'zod';
import { BadRequestError } from '../../middleware/errorHandler.js';
import type * as k from './kiemTra.js';
import { docLich } from './lich.js';
import { goiYTuan, ngayTrongTuan } from './lichLuat.js';
import { doiNgay, ngayDiaPhuong, thuHai } from './ngay.js';
import type { Tx } from './soDiem.js';

export async function danhGiaTuan(tx: Tx, p: Pick<GrowthProfile, 'userId' | 'timezone'>, ngay: string, now: Date) {
  const { userId } = p;
  const tuan = thuHai(ngay), den = doiNgay(tuan, 6);
  const [ban, { lich, viec: ds }, truoc, sk] = await Promise.all([
    tx.growthWeek.findUnique({ where: { userId_weekStart: { userId, weekStart: tuan } } }),
    docLich(tx, p, ngayTrongTuan(tuan), now),
    tx.dashboardTask.count({ where: { userId, parentId: null, archivedAt: null, done: true,
      date: { gte: doiNgay(tuan, -7), lt: tuan } } }),
    tx.growthEvent.findMany({ where: { userId, revokedAt: null, localDate: { gte: tuan, lte: den },
      sourceType: { in: ['TASK', 'FOCUS', 'LANGUAGE', 'LESSON', 'STUDY'] } },
      select: { localDate: true, sourceType: true, minutes: true } }),
  ]);
  const daXong = ds.filter(v => v.done);
  const viec = { xong: daXong.length, dat: ds.length, truoc };
  const lop = { co: 0, vang: 0, phep: 0, chuaCham: 0 };
  const coLam = new Set(sk.map(s => s.localDate));
  const theoNgay = lich.ngay.map(({ ngay, muc }) => {
    for (const v of muc) {
      if (v.loai !== 'LOP') continue;
      if (v.trangThai === 'CO') { lop.co++; coLam.add(ngay); }
      else if (v.trangThai === 'VANG') lop.vang++;
      else if (v.trangThai === 'PHEP') lop.phep++;
      else lop.chuaCham++;
    }
    const dat = ds.filter(v => v.date === ngay);
    const xong = dat.filter(v => v.done).length;
    if (xong) coLam.add(ngay);
    return { ngay, xong, dat: dat.length };
  });
  const phut = (loai: string) => sk.reduce((s, v) => s + (v.sourceType === loai ? v.minutes ?? 0 : 0), 0);
  const lamTot = daXong.sort((a, b) => (b.completedAt?.getTime() ?? 0) - (a.completedAt?.getTime() ?? 0))
    .slice(0, 3).map(v => v.title);
  const hayHoan = ds.filter(v => v.postponedCount > 0).sort((a, b) => b.postponedCount - a.postponedCount)
    .slice(0, 3).map(v => ({ id: v.id, title: v.title, soLan: v.postponedCount }));
  const ngayCoLam = coLam.size;
  const goiY = goiYTuan({ ngayCoLam, viec, hayHoan, nghi: lich.nghi, lop });
  return { tuan, den, dangChay: !ban?.closedAt && thuHai(ngayDiaPhuong(now, p.timezone)) === tuan,
    viec, lop, phutTapTrung: phut('FOCUS'), ngoaiNguPhut: phut('LANGUAGE'), ngayCoLam, theoNgay, lamTot, hayHoan, goiY,
    traLoi: { tuHao: ban?.tuHao ?? null, vuong: ban?.vuong ?? null, tuanSau: ban?.tuanSau ?? null },
    nhanXetClaude: ban?.nhanXetClaude ?? null, dongLuc: ban?.closedAt ?? null };
}

// Gọi dưới khoá hồ sơ. Đóng tuần và tạo việc cùng giao dịch, kể cả khi hai thiết bị gửi đồng thời.
export async function luuTuan(tx: Tx, p: GrowthProfile, weekStart: string, now: Date, input: z.infer<typeof k.tuan>) {
  if (thuHai(weekStart) !== weekStart) throw new BadRequestError('Chọn ngày thứ Hai đầu tuần');
  const { userId } = p;
  const userId_weekStart = { userId, weekStart };
  const cu = await tx.growthWeek.findUnique({ where: { userId_weekStart } });
  const { dong, ...traLoi } = input;
  const dongLanDau = dong && !cu?.closedAt;
  const data = { ...traLoi, closedAt: dongLanDau ? now : undefined };
  const ban = await tx.growthWeek.upsert({ where: { userId_weekStart }, create: { ...userId_weekStart, ...data }, update: data });
  if (dongLanDau && ban.tuanSau) {
    await tx.dashboardTask.create({ data: { userId, title: ban.tuanSau, priority: 3, date: doiNgay(weekStart, 7), scope: 'today' } });
  }
  return danhGiaTuan(tx, p, weekStart, now);
}
