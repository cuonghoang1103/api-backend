import type { DashboardTask } from '@prisma/client';
import { NotFoundError } from '../../middleware/errorHandler.js';
import { todayIso } from '../../utils/dashboard.js';
import { dauNgay, doiNgay, gioDiaPhuong, lucDiaPhuong, ngayDiaPhuong, thuHai } from './ngay.js';
import { danhDauChongGio, kyLap, ngayTrongTuan, TRAN_NGHI, type MucLich } from './lichLuat.js';
import type { Tx } from './soDiem.js';

type Muc = Omit<MucLich, 'khoa' | 'chongGio'>;
type HoSoLich = { userId: number; timezone: string };

function gioHoc(luc: Date | null, phut: number | null, timezone: string) {
  const batDau = luc ? gioDiaPhuong(luc, timezone) : null;
  const ketThuc = luc && phut && phut > 0 ? gioDiaPhuong(new Date(+luc + phut * 60000), timezone) : null;
  return { batDau, ketThuc };
}

// Chỉ tạo bản xem trước trong RAM. Bản thật cùng ngày luôn được ưu tiên.
function duKien(ds: DashboardTask[], ngay: string[], homNay: string) {
  const khoa = (v: DashboardTask, date: string) =>
    JSON.stringify([v.scope, date, v.title, v.goalId, v.milestoneId, v.growthNoteId]);
  const daCo = new Set(ds.map(v => khoa(v, v.date)));
  const them: DashboardTask[] = [];
  for (const v of ds) {
    if (v.repeat === 'none') continue;
    let date = v.date;
    for (const d of ngay) {
      if (d < homNay) continue;
      const lap = kyLap({ ...v, date }, d);
      if (!lap || lap < ngay[0] || daCo.has(khoa(v, lap))) continue;
      date = lap;
      daCo.add(khoa(v, date));
      them.push({ ...v, date, done: false, remindAt: null });
    }
  }
  return them;
}

// Mỗi nguồn đọc theo cả khoảng, kể cả khi hôm nay và ngày mai thuộc hai tuần.
export async function docLich(tx: Tx, p: HoSoLich, ngay: string[], now: Date) {
  const { userId, timezone: tz } = p;
  const tu = ngay[0], den = ngay[ngay.length - 1];
  const khoang = { gte: new Date(tu), lte: new Date(den) };
  const luc = { gte: dauNgay(tu, tz), lt: dauNgay(doiNgay(den, 1), tz) };
  const [lop, diemDanh, thi, viec, hoc, caNhan] = await Promise.all([
    tx.classSchedule.findMany({ where: { userId, AND: [
      { OR: [{ startDate: null }, { startDate: { lte: khoang.lte } }] },
      { OR: [{ endDate: null }, { endDate: { gte: khoang.gte } }] },
    ] }, orderBy: { id: 'asc' } }),
    tx.classAttendance.findMany({ where: { userId, date: { lte: khoang.lte },
      OR: [{ date: khoang }, { status: 'vang' }] }, select: { scheduleId: true, date: true, status: true } }),
    tx.lichThi.findMany({ where: { userId, ngay: khoang }, orderBy: { id: 'asc' } }),
    tx.dashboardTask.findMany({ where: { userId, archivedAt: null, parentId: null, date: { lte: den },
      OR: [{ date: { gte: tu } }, { repeat: { not: 'none' } }] }, orderBy: { id: 'asc' } }),
    tx.nhiemVuHoc.findMany({ where: { userId, mon: { userId },
      OR: [{ gioBatDau: luc }, { gioBatDau: null, hanChot: luc }] },
      include: { mon: { select: { maMon: true, mau: true } } }, orderBy: { id: 'asc' } }),
    tx.viecCaNhan.findMany({ where: { userId, OR: [{ gioBatDau: luc }, { gioBatDau: null, ngay: khoang }] },
      orderBy: { id: 'asc' } }),
  ]);
  const ds: MucLich[] = [];
  const nhac = new Set<string>();
  function them(m: Muc, nhacLuc?: Date | null, nguon: string = m.loai) {
    const khoa = [nguon, m.id, m.ngay].join(':');
    ds.push({ ...m, khoa, chongGio: false });
    if (!nhacLuc || m.trangThai !== 'CHUA' || nhacLuc > now) return;
    const het = m.batDau && m.ketThuc && m.ketThuc > m.batDau ? lucDiaPhuong(m.ngay, m.ketThuc, tz) : null;
    if (now < (het ?? dauNgay(doiNgay(m.ngay, 1), tz))) nhac.add(khoa);
  }
  const cham = new Map(diemDanh.map(x => [x.scheduleId + ':' + todayIso(x.date), x.status]));
  const vang = new Map<number, number>();
  for (const x of diemDanh) {
    if (x.status === 'vang') vang.set(x.scheduleId, (vang.get(x.scheduleId) ?? 0) + 1);
  }
  const nghi = new Map<string, number>();
  for (const l of lop) {
    const d = ngay.find(n => (new Date(n).getUTCDay() || 7) + 1 === l.weekday);
    if (!d || l.startDate && d < todayIso(l.startDate) || l.endDate && d > todayIso(l.endDate)) continue;
    nghi.set(l.subject, (nghi.get(l.subject) ?? 0) + (vang.get(l.id) ?? 0));
    const s = cham.get(l.id + ':' + d);
    const dau = l.remindMinutes > 0 ? lucDiaPhuong(d, l.startTime, tz) : null;
    them({ loai: 'LOP', id: l.id, ngay: d, tieuDe: l.subject, phu: l.classCode, phong: l.room,
      batDau: l.startTime, ketThuc: l.endTime, mau: l.color, href: l.meetUrl ?? '/dashboard/lich',
      trangThai: s === 'co' ? 'CO' : s === 'vang' ? 'VANG' : s === 'phep' ? 'PHEP' : 'CHUA' },
    dau && new Date(+dau - l.remindMinutes * 60000));
  }
  for (const t of thi) them({ loai: 'THI', id: t.id, ngay: todayIso(t.ngay), tieuDe: t.monHoc,
    phu: t.loai, batDau: t.batDau, ketThuc: t.ketThuc, phong: t.phong, mau: null, trangThai: 'CHUA', href: '/hoc-tap' });
  const that = viec.filter(v => v.date >= tu);
  const homNay = ngayDiaPhuong(now, tz);
  for (const v of [...that, ...duKien(viec, ngay, homNay)]) {
    const dau = v.batDauAt && ngayDiaPhuong(v.batDauAt, tz) !== v.date
      ? lucDiaPhuong(v.date, gioDiaPhuong(v.batDauAt, tz), tz) : v.batDauAt;
    them({ loai: 'VIEC', id: v.id, ngay: v.date, tieuDe: v.title, phu: v.linkLabel, phong: null, mau: null,
      ...gioHoc(dau, v.phutLam ?? v.estimateMinutes, tz), trangThai: v.done ? 'XONG' : 'CHUA', href: v.linkUrl },
    dau && (v.remindAt ?? dau));
  }
  for (const h of hoc) them({ loai: 'HOC_TAP', id: h.id, ngay: ngayDiaPhuong(h.gioBatDau ?? h.hanChot, tz),
    tieuDe: h.tieuDe, phu: h.mon.maMon, phong: null, mau: h.mon.mau, ...gioHoc(h.gioBatDau, h.thoiLuongPhut, tz),
    trangThai: h.trangThai === 'DAT' ? 'XONG' : 'CHUA', href: '/hoc-tap' });
  for (const c of caNhan) them({ loai: 'HOC_TAP', id: c.id, ngay: c.gioBatDau ? ngayDiaPhuong(c.gioBatDau, tz) : todayIso(c.ngay!),
    tieuDe: c.tieuDe, phu: null, phong: null, mau: null, ...gioHoc(c.gioBatDau, c.thoiLuongPhut, tz),
    trangThai: c.xongLuc ? 'XONG' : 'CHUA', href: '/work/hoc-tap' }, null, 'CA_NHAN');
  const muc = danhDauChongGio(ds);
  const lich = { tu, den, ngay: ngay.map(n => ({ ngay: n, muc: muc.filter(v => v.ngay === n) })),
    nghi: [...nghi].map(([mon, daVang]) => ({ mon, daVang, conDuoc: Math.max(0, TRAN_NGHI - daVang) })) };
  return { lich, viec: that, nhac: muc.filter(v => nhac.has(v.khoa)) };
}

export async function lichTuan(tx: Tx, p: HoSoLich, ngay: string, now: Date) {
  return (await docLich(tx, p, ngayTrongTuan(ngay), now)).lich;
}

export async function nhacLich(tx: Tx, p: HoSoLich, ngay: string, now: Date) {
  const { nhac } = await docLich(tx, p, [ngay, doiNgay(ngay, 1)], now);
  const ds = await tx.growthWeek.findMany({ where: { userId: p.userId, weekStart: { in: nhac.map(x => thuHai(x.ngay)) } } });
  return nhac.filter(x => !ds.some(w => Array.isArray(w.nhacDaPhat) && w.nhacDaPhat.includes(x.khoa)));
}

// Khoá hồ sơ tuần tự hoá thao tác nhận và lưu đánh giá của cùng người.
export async function nhanNhac(tx: Tx, p: HoSoLich, ngay: string, now: Date, khoa: string, duocNhac: boolean) {
  const [loai, ma, d] = khoa.split(':');
  const { userId } = p;
  const where = { userId, id: Number(ma) };
  const cuaToi = loai === 'LOP'
    ? await tx.classSchedule.findFirst({ where, select: { id: true } })
    : await tx.dashboardTask.findFirst({ where: { ...where, archivedAt: null }, select: { id: true } });
  if (!cuaToi) throw new NotFoundError('Không tìm thấy mục lịch');
  if (!duocNhac || ![ngay, doiNgay(ngay, 1)].includes(d)) return { nhan: false };
  const ds = await nhacLich(tx, p, ngay, now);
  if (!ds.some(x => x.khoa === khoa)) return { nhan: false };
  const userId_weekStart = { userId, weekStart: thuHai(d) };
  const cu = await tx.growthWeek.findUnique({ where: { userId_weekStart } });
  const daPhat = Array.isArray(cu?.nhacDaPhat) ? cu.nhacDaPhat.filter(x => typeof x === 'string') : [];
  const nhacDaPhat = [...daPhat, khoa];
  await tx.growthWeek.upsert({ where: { userId_weekStart }, create: { ...userId_weekStart, nhacDaPhat }, update: { nhacDaPhat } });
  return { nhan: true };
}
