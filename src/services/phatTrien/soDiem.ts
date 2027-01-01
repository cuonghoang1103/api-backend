import type { GrowthEvent, GrowthProfile, Prisma } from '@prisma/client';
import { diemCong, muc, xpKhoiDiem } from './luat.js';
import { MUI_GIO } from './ngay.js';
import { catTieuDe, tenNhatKy } from './tenSuKien.js';

export type Tx = Prisma.TransactionClient;

// Luôn lấy khoá hồ sơ TRƯỚC việc, giữ tới cuối transaction. ON CONFLICT
// tránh đua tạo hồ sơ ngay cả khi yêu cầu đầu tiên đến từ hai thiết bị.
export async function khoaHoSo(tx: Tx, userId: number, timezone = MUI_GIO) {
  if (!await tx.growthProfile.findUnique({ where: { userId }, select: { userId: true } })) {
    const st = await tx.dashboardState.findUnique({ where: { userId } });
    const openingXp = st ? xpKhoiDiem(st.level, st.exp) : 0;
    await tx.growthProfile.createMany({ data: [{ userId, openingXp, timezone, highestLevel: muc(openingXp).level }], skipDuplicates: true });
  }
  await tx.$queryRaw`SELECT user_id FROM growth_profiles WHERE user_id = ${userId} FOR UPDATE`;
  return tx.growthProfile.findUniqueOrThrow({ where: { userId } });
}

export async function docMuc(tx: Tx, p: GrowthProfile) {
  const tong = await tx.growthEvent.aggregate({ where: { userId: p.userId, revokedAt: null }, _sum: { xp: true } });
  return muc(p.openingXp + (tong._sum.xp ?? 0));
}

export function suKien(e: GrowthEvent) {
  const { id, sourceType: loai, xp, localDate: ngay, category, language, skill, minutes, link } = e;
  const title = tenNhatKy(e);
  return { id, loai, title, xp, ngay, category, language, skill, minutes, link };
}

export type DongSo = Omit<Prisma.GrowthEventUncheckedCreateInput, 'id' | 'userId' | 'xp' | 'revokedAt'>;

// Gọi dưới khoá hồ sơ. Đồng bộ nhiều bài chỉ đọc tổng ngày một lần.
// Đọc lại tiến độ cũ không được làm sống lại sự kiện người dùng vừa bỏ tích.
export async function ghiSo(tx: Tx, p: GrowthProfile, ds: DongSo[], dongBo = false) {
  if (!ds.length) return [];
  const { userId } = p;
  const cu = await tx.growthEvent.findMany({ where: { userId, sourceKey: { in: ds.map(d => d.sourceKey) } } });
  const daCo = new Map(cu.map(e => [e.sourceKey, e]));
  const tong = await tx.growthEvent.groupBy({ by: ['localDate'], where: {
    userId, revokedAt: null, localDate: { in: [...new Set(ds.map(d => d.localDate))] },
  }, _sum: { xp: true } });
  const ngay = new Map(tong.map(t => [t.localDate, t._sum.xp ?? 0]));
  const ketQua: GrowthEvent[] = [];
  let tang = 0;
  for (const d of ds) {
    const { localDate, sourceKey } = d;
    const title = catTieuDe(d.title);
    const old = daCo.get(sourceKey);
    if (old && (!old.revokedAt || dongBo)) {
      // Gắn thông tin còn thiếu khi người dùng học và tích việc theo thứ tự bất kỳ.
      const doiTen = dongBo && old.title !== title && tenNhatKy(old) !== old.title;
      if (!old.revokedAt && (doiTen || old.language == null && d.language || old.skill == null && d.skill
        || old.minutes == null && d.minutes || old.taskId == null && d.taskId)) {
        const boSung = await tx.growthEvent.update({ where: { userId, id: old.id }, data: {
          title: doiTen ? title : undefined,
          language: old.language ?? d.language, skill: old.skill ?? d.skill, minutes: old.minutes ?? d.minutes,
          taskId: old.taskId ?? d.taskId, goalId: old.goalId ?? d.goalId, noteId: old.noteId ?? d.noteId,
        } });
        daCo.set(sourceKey, boSung);
        ketQua.push(boSung);
      } else if (!old.revokedAt) ketQua.push(old);
      continue;
    }
    const daCong = ngay.get(localDate) ?? 0;
    const xp = diemCong(d.sourceType, daCong);
    const data = { ...d, userId, xp, title, revokedAt: null };
    const e = await tx.growthEvent.upsert({
      where: { userId_sourceKey: { userId, sourceKey } }, create: data, update: data,
    });
    ngay.set(localDate, daCong + xp);
    daCo.set(sourceKey, e);
    tang += xp;
    ketQua.push(e);
  }
  if (tang) {
    const { level } = await docMuc(tx, p);
    if (level > p.highestLevel) {
      await tx.growthProfile.update({ where: { userId }, data: { highestLevel: level } });
      p.highestLevel = level; // Chụp nhân vật ngay trong cùng giao dịch.
    }
  }
  return ketQua;
}
