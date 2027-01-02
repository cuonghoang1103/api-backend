import type { GrowthDay, GrowthProfile } from '@prisma/client';
import { prisma } from '../../config/database.js';
import { todayIso } from '../../utils/dashboard.js';
import { docLich } from './lich.js';
import { docTin } from './tin.js';
import { onLai } from './hieuBai.js';
import { apnsSanSang } from '../push/apns.js';
import { cauHoi } from './cauHoi.js';
import { goiY } from './goiY.js';
import { docSuKien, dongBo } from './hoc.js';
import { CAC_CHANG } from './luat.js';
import { cacBan, chup } from './nhanVat.js';
import { viecTon } from './viecCu.js';
import { cachNgay, dauNgay, doiNgay, gioDiaPhuong, haiKy, ngayDiaPhuong, tuanCanNhin } from './ngay.js';
import { khoaHoSo, type Tx } from './soDiem.js';
import { kemViec, locHomNay, sinhViecLap, viec } from './viec.js';

export async function hoSo(tx: Tx, p: GrowthProfile) {
  const { userId, companion, avatarName, dreamText, dreamOutfit, outfit, timezone, remindersOn, remindFrom, remindTo, snoozedUntil, pushOn, financeVisible } = p;
  const [thietBi, yenTinh] = await Promise.all([
    tx.deviceToken.findFirst({ where: { userId, platform: 'ios' }, select: { id: true } }),
    tx.workNotifySetting.findUnique({ where: { userId }, select: { quietStart: true, quietEnd: true } }),
  ]);
  const pushCoThe = !!thietBi && apnsSanSang();
  const gio = (h: number | null | undefined, macDinh: string) => h == null ? macDinh : String(h).padStart(2, '0') + ':00';
  const gioNgu = p.gioNgu ?? gio(yenTinh?.quietStart, '23:30');
  const gioDay = p.gioDay ?? gio(yenTinh?.quietEnd, '06:30');
  return { companion, avatarName, dreamText, dreamOutfit, outfit, timezone, remindersOn, remindFrom, remindTo,
    gioNgu, gioDay, snoozedUntil, pushOn, financeVisible, pushCoThe };
}

export function ngayNay(ngay: string, d: GrowthDay | null) {
  return { energy: d?.energy ?? null, cauHoi: cauHoi(ngay, d?.questionId), answer: d?.answer ?? null,
    learned: d?.learned ?? null, closedAt: d?.closedAt ?? null };
}

export async function sapToi(userId: number, ngay: string, tz: string, soNgay: number, tu?: string) {
  const den = doiNgay(ngay, soNgay), truoc = dauNgay(doiNgay(den, 1), tz);
  const hanChot = { gte: tu ? dauNgay(tu, tz) : undefined, lt: truoc };
  const [tasks, moc, thi, hoc, gop] = await Promise.all([
    prisma.dashboardTask.findMany({ where: { userId, archivedAt: null, done: false, dueAt: hanChot },
      select: { id: true, title: true, dueAt: true, linkUrl: true } }),
    prisma.growthMilestone.findMany({ where: { userId, dueDate: { gte: tu, lte: den }, doneAt: null, goal: { userId, status: 'ACTIVE' } } }),
    prisma.lichThi.findMany({ where: { userId, ngay: { gte: new Date(ngay), lte: new Date(den) } } }),
    prisma.nhiemVuHoc.findMany({ where: { userId, trangThai: { in: ['CHUA_LAM', 'DANG_LAM', 'CHUA_DAT'] }, hanChot },
      select: { id: true, tieuDe: true, hanChot: true } }),
    prisma.viecCaNhan.findMany({ where: { userId, xongLuc: null, OR: [
      { gioBatDau: hanChot }, { gioBatDau: null, ngay: { gte: tu ? new Date(tu) : undefined, lte: new Date(den) } },
    ] } }),
  ]);
  function han(loai: 'VIEC' | 'COT_MOC' | 'THI' | 'HOC_TAP', id: number, title: string, d: string, href: string | null) {
    return { loai, id, title, ngay: d, con: cachNgay(ngay, d), href };
  }
  return [
    ...tasks.map(t => han('VIEC', t.id, t.title, ngayDiaPhuong(t.dueAt!, tz), t.linkUrl)),
    ...moc.map(m => han('COT_MOC', m.id, m.title, m.dueDate!, '/dashboard')),
    ...thi.map(t => han('THI', t.id, t.monHoc + ' · ' + t.loai, todayIso(t.ngay), '/hoc-tap')),
    ...hoc.map(h => han('HOC_TAP', h.id, h.tieuDe, ngayDiaPhuong(h.hanChot, tz), '/hoc-tap')),
    ...gop.map(v => han('HOC_TAP', v.id, v.tieuDe,
      v.gioBatDau ? ngayDiaPhuong(v.gioBatDau, tz) : todayIso(v.ngay!), '/work/hoc-tap')),
  ].filter(h => h.con <= soNgay).sort((a, b) => a.con - b.con || a.id - b.id);
}

export async function homNay(userId: number, tz?: string, now = new Date()) {
  const data = await prisma.$transaction(async tx => {
    // tz chỉ dùng lúc tạo. Đổi hồ sơ đã có phải qua PUT /ho-so.
    const p = await khoaHoSo(tx, userId, tz);
    const ngay = ngayDiaPhuong(now, p.timezone);
    await sinhViecLap(userId, ngay, tx, p.timezone);
    await dongBo(tx, p, now);
    const ds = await tx.dashboardTask.findMany({ where: locHomNay(userId, ngay, p.timezone), include: kemViec(userId),
      orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }] });
    // Việc của riêng hôm nay đứng trước việc tuần, tháng. Sắp ổn định nên giữ thứ tự bên trong.
    const sau = (t: typeof ds[number]) => Number(t.scope !== 'today' || t.date !== ngay);
    ds.sort((a, b) => sau(a) - sau(b));
    const { ngay: d, nhanVat, goc, vangMat, lanDau } = await chup(tx, p, now, ds.length);
    const { viecCu, ganHan } = await viecTon(tx, userId, ngay, p.timezone, now);
    const userId_localDate = { userId, localDate: ngay };
    const sk = await tx.growthEvent.findMany({ where: { ...userId_localDate, revokedAt: null }, orderBy: { id: 'desc' } });
    const deXuat = goiY([...ds, ...ganHan], d.energy, now, p.timezone).map(x => ({ viec: viec(x.viec, p.timezone), lyDo: x.lyDo }));
    return { ngay, phienBan: ngay.replaceAll('-', '.'), hoSo: await hoSo(tx, p), muc: goc.muc, nhanVat, cacChang: CAC_CHANG, viecCu,
      vong: { xong: ds.filter(t => t.done).length, tong: ds.length }, viecTiep: deXuat[0] ?? null, goiY: deXuat,
      viec: ds.map(t => viec(t, p.timezone)), daLam: await docSuKien(tx, sk), ngayNay: ngayNay(ngay, d), lanDau, vangMat,
      loiNhan: { ma: nhanVat.trangThai === 'VUA_VE' ? 'CHAO_LAI' : deXuat.length ? 'BAT_DAU' : 'NGHI_NGOI', bien: { vangMat } } };
  }, { timeout: 15000 });
  const { ngay, hoSo: { timezone } } = data;
  const tu = doiNgay(ngay, -3);
  const weekStart = tuanCanNhin(ngay, gioDiaPhuong(now, timezone));
  const [sapHan, no, viecCuKyTruoc, { lich }, daDong, tin, on] = await Promise.all([
    sapToi(userId, ngay, timezone, 7, tu),
    prisma.debtScheduleItem.aggregate({ where: { userId, isPaid: false, debt: { userId, status: { not: 'PAID_OFF' } },
      dueDate: { lte: new Date(doiNgay(data.ngay, 3)) } }, _min: { dueDate: true }, _count: true }),
    prisma.dashboardTask.count({ where: { userId, archivedAt: null, done: false, dueAt: { lt: dauNgay(tu, timezone) } } }),
    docLich(prisma, { userId, timezone }, [ngay, doiNgay(ngay, 1)], now),
    weekStart && prisma.growthWeek.findFirst({ where: { userId, weekStart, closedAt: { not: null } } }),
    docTin(prisma, userId, 1),
    onLai(prisma, { userId, timezone }, ngay),
  ]);
  const tien = no._min.dueDate ? { soKhoan: no._count, ganNhat: todayIso(no._min.dueDate) } : null;
  return { ...data, onLai: on, tinMoi: tin[0] ?? null, sapHan: sapHan.slice(0, 6), tien, viecCuKyTruoc, denLucNhinTuan: !!weekStart && !daDong,
    lich: { homNay: lich.ngay[0].muc, ngayMai: lich.ngay[1].muc } };
}

export async function lich(userId: number, thang: string) {
  const where = { userId, localDate: { startsWith: thang + '-' } };
  const [ds, sk] = await Promise.all([
    prisma.growthDay.findMany({ where }),
    prisma.growthEvent.groupBy({ by: ['localDate'], where: { ...where, revokedAt: null }, _count: true, _sum: { xp: true } }),
  ]);
  const dem = new Map(sk.map(x => [x.localDate, { soLuong: x._count, xp: x._sum.xp ?? 0 }]));
  for (const d of ds) {
    const n = Number(!!d.answer) + Number(!!d.learned);
    if (!n && !d.closedAt && !d.energy) continue;
    const tong = dem.get(d.localDate) ?? { soLuong: 0, xp: 0 };
    dem.set(d.localDate, { ...tong, soLuong: tong.soLuong + n });
  }
  return [...dem].sort(([a], [b]) => a.localeCompare(b)).map(([ngay, x]) => ({ ngay, ...x }));
}

export async function phienBan(userId: number, ngay: string) {
  const userId_localDate = { userId, localDate: ngay };
  const [d, ds] = await Promise.all([
    prisma.growthDay.findUnique({ where: { userId_localDate } }),
    prisma.growthEvent.findMany({ where: { ...userId_localDate, revokedAt: null }, orderBy: { id: 'asc' } }),
  ]);
  const suKien = await docSuKien(prisma, ds);
  const nhom = (...loai: string[]) => suKien.filter(x => loai.includes(x.loai));
  return { ngay, phienBan: ngay.replaceAll('-', '.'), moi: nhom('TASK', 'MILESTONE'), totHon: nhom('LANGUAGE', 'LESSON', 'STUDY'),
    daSua: nhom('NOTE'), ghiLai: { ...ngayNay(ngay, d), tapTrung: nhom('FOCUS') } };
}

export const CAC_CHI_SO = ['DISCIPLINE', 'SCHOOL', 'LANGUAGE', 'WORK', 'HEALTH', 'MONEY'] as const;
function locKy(userId: number, tu: string, den: string) {
  return { userId, revokedAt: null, localDate: { gte: tu, lte: den },
    sourceType: { in: ['TASK', 'LESSON', 'LANGUAGE', 'STUDY'] } };
}

export async function chiTietSoSanh(tx: Tx, p: GrowthProfile, ngay: string, ma: typeof CAC_CHI_SO[number]) {
  const ky = haiKy(ngay);
  async function doc({ tu, den }: typeof ky.nay) {
    const ds = await tx.growthEvent.findMany({
      where: { ...locKy(p.userId, tu, den), category: ma === 'DISCIPLINE' ? undefined : ma },
      orderBy: [{ localDate: 'desc' }, { createdAt: 'desc' }, { id: 'desc' }], take: 100,
    });
    return docSuKien(tx, ds);
  }
  return { nay: await doc(ky.nay), truoc: await doc(ky.truoc) };
}

export async function soSanh(tx: Tx, p: GrowthProfile, ngay: string, now: Date) {
  const { userId } = p;
  const ky = haiKy(ngay);
  const ds = await tx.growthEvent.findMany({ where: locKy(userId, ky.truoc.tu, ky.nay.den),
    select: { localDate: true, category: true } });
  const chiSo = CAC_CHI_SO.map(ma => {
    const dem = ds.filter(x => ma === 'DISCIPLINE' || ma === x.category);
    const nay = dem.filter(x => x.localDate >= ky.nay.tu).length;
    return { ma, nay, truoc: dem.length - nay };
  });
  return { ...ky, chiSo, cacBan: await cacBan(tx, p, ngay, now), cachTinh: 'Đếm việc, bài học và buổi luyện đã hoàn thành trong từng kỳ 30 ngày. Kỷ luật tính tất cả, các mục khác tính theo loại.' };
}
