import { Router, type Request, type RequestHandler } from 'express';
import { z } from 'zod';
import type { GrowthProfile } from '@prisma/client';
import { prisma } from '../config/database.js';
import { authenticate } from '../middleware/auth.js';
import { BadRequestError, NotFoundError } from '../middleware/errorHandler.js';
import { getDashboard } from '../services/finance/dashboard.service.js';
import * as k from '../services/phatTrien/kiemTra.js';
import * as tong from '../services/phatTrien/tongQuan.js';
import * as mt from '../services/phatTrien/mucTieu.js';
import { dongBo, lienKet, ngoaiNgu } from '../services/phatTrien/hoc.js';
import { cauHoi } from '../services/phatTrien/cauHoi.js';
import { gioDiaPhuong, MUI_GIO, ngayDiaPhuong, trongGio } from '../services/phatTrien/ngay.js';
import { lichTuan, nhacLich, nhanNhac } from '../services/phatTrien/lich.js';
import { danhGiaTuan, luuTuan } from '../services/phatTrien/tuan.js';
import { ghiSo, khoaHoSo, suKien, type Tx } from '../services/phatTrien/soDiem.js';
import { dungTapTrung, hoanTatViec, kemViec, layViec, luuViec, viec, vong } from '../services/phatTrien/viec.js';
import { daDoc, docTin } from '../services/phatTrien/tin.js';
import { daOn, soHieuBai } from '../services/phatTrien/hieuBai.js';
import { cat, chonViecCu, hoanTac } from '../services/phatTrien/viecCu.js';
import { chup, goc, xemNhanVat } from '../services/phatTrien/nhanVat.js';
import { dsThu, moThu, vietThu } from '../services/phatTrien/thu.js';

const router = Router();
router.use(authenticate);

function api(fn: (userId: number, r: Request) => Promise<unknown>, status = 200): RequestHandler {
  return async (req, res, next) => {
    try {
      const data = await fn(req.userId!, req);
      res.status(status).json({ success: true, data });
    } catch (e) {
      if (e instanceof z.ZodError) next(new BadRequestError('Dữ liệu không hợp lệ ' + e.issues[0].path.join('.')));
      else if (e && typeof e === 'object' && 'code' in e && e.code === 'P2025') next(new NotFoundError('Không tìm thấy dữ liệu'));
      else next(e);
    }
  };
}

const ma = (r: Request) => k.id.parse(Number(r.params.id));
function giaoDich<T>(userId: number, fn: (tx: Tx, p: GrowthProfile, ngay: string, now: Date) => Promise<T>) {
  return prisma.$transaction(async tx => {
    const p = await khoaHoSo(tx, userId);
    const now = new Date();
    return fn(tx, p, ngayDiaPhuong(now, p.timezone), now);
  }, { timeout: 15000 });
}
// Cùng khoá hồ sơ với thao tác vừa làm. Không chụp khi đọc danh sách hay dò nhắc.
function hoatDong<T>(userId: number, fn: (tx: Tx, p: GrowthProfile, ngay: string, now: Date) => Promise<T>) {
  return giaoDich(userId, async (tx, p, ngay, now) => {
    const result = await fn(tx, p, ngay, now);
    await chup(tx, p, now);
    return result;
  });
}
const homNay = (uid: number) => giaoDich(uid, async (_, p, ngay) => ({ ngay, tz: p.timezone }));

router.get('/hom-nay', api((u, r) => tong.homNay(u, k.timezone.optional().parse(r.query.tz))));
router.get('/tin', api(u => docTin(prisma, u)));
router.post('/tin/da-doc', api((u, r) => giaoDich(u, (tx, _, __, now) =>
  daDoc(tx, u, now, z.object({ id: k.id.optional() }).strict().parse(r.body ?? {}).id))));
router.delete('/tin/:id', api((userId, r) => prisma.growthMessage.delete({
  where: { userId, id: ma(r) }, select: { id: true },
})));
async function docTuan(userId: number, query: unknown) {
  const p = await prisma.growthProfile.findUnique({ where: { userId }, select: { timezone: true } });
  const timezone = p?.timezone ?? MUI_GIO;
  const now = new Date();
  const ngay = k.ngay.optional().parse(query) ?? ngayDiaPhuong(now, timezone);
  return { p: { userId, timezone }, ngay, now };
}
router.get('/so-hieu-bai', api(async (u, r) => {
  const { p } = await docTuan(u, undefined);
  const loc = z.object({
    q: z.string().trim().max(200).optional(), mon: z.string().trim().max(200).optional(),
    truoc: z.union([k.ngay, z.coerce.number().pipe(k.id)]).optional(),
  }).parse({ ...r.query, truoc: r.query.truoc || undefined });
  return soHieuBai(prisma, p, loc);
}));
router.post('/so-hieu-bai/:viecId/on', api((u, r) => giaoDich(u, (tx, _, ngay) => {
  const { nho } = z.object({ nho: z.boolean() }).strict().parse(r.body);
  return daOn(tx, u, k.id.parse(Number(r.params.viecId)), ngay, nho);
})));
router.get('/lich', api(async (u, r) => {
  const { p, ngay, now } = await docTuan(u, r.query.tu);
  return lichTuan(prisma, p, ngay, now);
}));
router.get('/tuan', api(async (u, r) => {
  const { p, ngay, now } = await docTuan(u, r.query.ngay);
  return danhGiaTuan(prisma, p, ngay, now);
}));
router.put('/tuan/:thuHai', api((u, r) => giaoDich(u, (tx, p, _, now) =>
  luuTuan(tx, p, k.ngay.parse(r.params.thuHai), now, k.tuan.parse(r.body)))));
router.put('/ho-so', api((userId, r) => giaoDich(userId, async (tx, _, __, now) => {
  const data = k.hoSo.parse(r.body);
  const p = await tx.growthProfile.update({ where: { userId }, data });
  await chup(tx, p, now);
  return tong.hoSo(tx, p);
})));
router.put('/ngay/:ngay', api((userId, r) => giaoDich(userId, async (tx, p, ngay, now) => {
  const localDate = k.ngay.parse(r.params.ngay);
  const { closed, ...sua } = k.ngayNay.parse(r.body);
  const data = { ...sua, questionId: cauHoi(localDate).id, closedAt: closed === undefined ? undefined : closed ? now : null };
  const userId_localDate = { userId, localDate };
  const plannedCount = ngay === localDate ? (await vong(tx, p, ngay)).tong : 0;
  const d = await tx.growthDay.upsert({ where: { userId_localDate }, update: data,
    create: { ...userId_localDate, ...data, plannedCount } });
  if (ngay === localDate) await chup(tx, p, now);
  return tong.ngayNay(localDate, d);
})));

router.post('/viec', api((u, r) => hoatDong(u, (tx, p, ngay) =>
  luuViec(tx, p, ngay, k.viec.parse(r.body))), 201));
router.patch('/viec/:id', api((u, r) => hoatDong(u, (tx, p, ngay) =>
  luuViec(tx, p, ngay, k.viec.partial().parse(r.body), ma(r)))));
router.post('/viec/:id/xong', api(async (u, r) => {
  const { xong, ...ghiChu } = k.hieuBai.extend({ xong: z.boolean() }).parse(r.body);
  const { viec, muc, vong, suKien, lenMuc } = await prisma.$transaction(
    tx => hoanTatViec(tx, u, ma(r), xong, ghiChu), { maxWait: 10000, timeout: 15000 });
  return { viec, muc, vong, suKien, lenMuc };
}));
router.post('/viec/:id/tap-trung', api((userId, r) => hoatDong(userId, async (tx, p, _, now) => {
  const { hanhDong, phut } = z.object({ hanhDong: z.enum(['bat-dau', 'dung']), phut: z.number().int().min(0).max(1440).optional() }).strict().parse(r.body);
  const id = ma(r);
  const t = await layViec(tx, userId, id);
  if (hanhDong === 'dung') await dungTapTrung(tx, p, t, now, phut);
  else if (!t.done && !t.focusStartedAt) await tx.dashboardTask.update({ where: { userId, id }, data: { focusStartedAt: now } });
  return viec(await layViec(tx, userId, id), p.timezone);
})));
router.post('/viec/:id/chia-nho', api((userId, r) => hoatDong(userId, async (tx, p) => {
  const t = await layViec(tx, userId, ma(r));
  if (t.parentId) throw new BadRequestError('Việc con chỉ có một tầng');
  const { title } = k.viec.pick({ title: true }).parse(r.body);
  const { date, scope, goalId, milestoneId, language, skill, category } = t;
  return viec(await tx.dashboardTask.create({ data: { userId, title, date, scope, goalId, milestoneId, language, skill, category,
    parentId: t.id, estimateMinutes: 5 }, include: kemViec(userId) }), p.timezone);
}), 201));
router.delete('/viec/:id', api((userId, r) => hoatDong(userId, async tx => {
  const id = ma(r);
  await layViec(tx, userId, id);
  await tx.dashboardTask.updateMany({ where: { userId, archivedAt: null, OR: [{ id }, { parentId: id }] }, data: { archivedAt: new Date() } });
  return { id };
})));
router.get('/sap-toi', api(async (u, r) => {
  const { ngay, tz } = await homNay(u);
  return tong.sapToi(u, ngay, tz, z.coerce.number().int().min(1).max(365).default(14).parse(r.query.ngay));
}));

router.get('/muc-tieu', api(mt.mucTieu));
router.post('/muc-tieu', api((u, r) => hoatDong(u, tx => mt.luuMucTieu(tx, u, null, k.mucTieu.parse(r.body))), 201));
router.patch('/muc-tieu/:id', api((u, r) => hoatDong(u, tx => mt.luuMucTieu(tx, u, ma(r), k.mucTieu.partial().parse(r.body)))));
router.post('/muc-tieu/:id/cot-moc', api((u, r) => hoatDong(u, (tx, p) => mt.luuCotMoc(tx, p, ma(r), null, k.cotMoc.parse(r.body))), 201));
router.patch('/cot-moc/:id', api((u, r) => hoatDong(u, (tx, p) => mt.luuCotMoc(tx, p, null, ma(r), k.cotMoc.partial().parse(r.body)))));
router.get('/ghi-chu', api(mt.ghiChu));
router.post('/ghi-chu', api((u, r) => hoatDong(u, (tx, p) => mt.luuGhiChu(tx, p, null, k.ghiChu.parse(r.body))), 201));
router.patch('/ghi-chu/:id', api((u, r) => hoatDong(u, (tx, p) => mt.luuGhiChu(tx, p, ma(r), k.ghiChu.partial().parse(r.body)))));
for (const loai of ['muc-tieu', 'cot-moc', 'ghi-chu']) {
  router.delete('/' + loai + '/:id', api((userId, r) => hoatDong(userId, async tx => {
    const id = ma(r), where = { id, userId };
    if (loai === 'muc-tieu') await tx.growthGoal.delete({ where });
    else if (loai === 'cot-moc') await tx.growthMilestone.delete({ where });
    else {
      await tx.dashboardTask.updateMany({ where: { userId, growthNoteId: id }, data: { repeat: 'none' } });
      await tx.growthNote.delete({ where });
    }
    return { id };
  })));
}

const thang = async (u: number, r: Request) => k.thang.optional().parse(r.query.thang) ?? (await homNay(u)).ngay.slice(0, 7);
router.get('/phien-ban', api(async (u, r) => tong.lich(u, await thang(u, r))));
router.get('/phien-ban/:ngay', api((u, r) => tong.phienBan(u, k.ngay.parse(r.params.ngay))));
router.get('/so-sanh', api(u => giaoDich(u, tong.soSanh)));
router.get('/so-sanh/:ma', api((u, r) => {
  const chiSo = z.enum(tong.CAC_CHI_SO).parse(r.params.ma);
  return giaoDich(u, (tx, p, ngay) => tong.chiTietSoSanh(tx, p, ngay, chiSo));
}));
router.get('/goc', api(u => giaoDich(u, goc)));
router.get('/ngoai-ngu', api(async u => {
  await hoatDong(u, (tx, p, _, now) => dongBo(tx, p, now));
  return ngoaiNgu(u);
}));
router.post('/ngoai-ngu/buoi', api((u, r) => hoatDong(u, async (tx, p, localDate) => {
  const { clientId, ...data } = k.buoi.parse(r.body);
  const [e] = await ghiSo(tx, p, [{ ...data, sourceKey: 'manual:' + clientId, sourceType: 'LANGUAGE', localDate, category: 'LANGUAGE' }]);
  return suKien(e);
}), 201));
router.get('/tien', api(async (u, r) => {
  const { ngay } = await homNay(u);
  return getDashboard(u, k.thang.optional().parse(r.query.thang) ?? ngay.slice(0, 7), { readOnly: true, today: new Date(ngay) });
}));
router.get('/goi-y-lien-ket', api((u, r) => lienKet(u, z.string().trim().max(120).default('').parse(r.query.q))));

function duocNhac(p: GrowthProfile, now: Date) {
  return p.remindersOn && (!p.snoozedUntil || p.snoozedUntil <= now)
    && trongGio(gioDiaPhuong(now, p.timezone), p.remindFrom, p.remindTo);
}
const choNhac = (userId: number, now: Date) => ({ userId, archivedAt: null, done: false, remindedAt: null, remindAt: { lte: now } });
router.get('/nhac', api(userId => giaoDich(userId, async (tx, p, _, now) => {
  if (!duocNhac(p, now)) return [];
  const ds = await tx.dashboardTask.findMany({ where: choNhac(userId, now), include: kemViec(userId), orderBy: { remindAt: 'asc' }, take: 20 });
  return ds.map(t => viec(t, p.timezone));
})));
router.get('/nhac-lich', api(u => giaoDich(u, async (tx, p, ngay, now) =>
  duocNhac(p, now) ? nhacLich(tx, p, ngay, now) : [])));
router.post('/nhac-lich/nhan', api((u, r) => giaoDich(u, async (tx, p, ngay, now) => {
  const { khoa } = z.object({ khoa: z.string().max(32).regex(/^(LOP|VIEC):[1-9]\d{0,9}:\d{4}-\d{2}-\d{2}$/) }).strict().parse(r.body);
  const [, id, d] = khoa.split(':');
  k.id.parse(Number(id));
  k.ngay.parse(d);
  return nhanNhac(tx, p, ngay, now, khoa, duocNhac(p, now));
})));
router.post('/nhac/nhan', api((userId, r) => giaoDich(userId, async (tx, p, _, now) => {
  const { id } = z.object({ id: k.id }).strict().parse(r.body);
  await layViec(tx, userId, id);
  const nhan = duocNhac(p, now) && !!(await tx.dashboardTask.updateMany({ where: { id, ...choNhac(userId, now) }, data: { remindedAt: now } })).count;
  return { nhan };
})));
router.post('/nhac/hoan', api((userId, r) => giaoDich(userId, async (tx, _, __, now) => {
  const { phut, id } = z.object({ phut: k.id.max(1440), id: k.id.optional() }).strict().parse(r.body);
  const snoozedUntil = new Date(+now + phut * 60000);
  if (id !== undefined) {
    await tx.dashboardTask.update({ where: { id, userId, archivedAt: null, done: false },
      data: { remindAt: snoozedUntil, remindedAt: null }, select: { id: true } });
  } else {
    await tx.growthProfile.update({ where: { userId }, data: { snoozedUntil } });
  }
  return { snoozedUntil };
})));

router.post('/viec-cu', api((u, r) => giaoDich(u, (tx, p, ngay, now) =>
  chonViecCu(tx, u, p.timezone, ngay, now, k.viecCu.parse(r.body)))));
router.post('/viec-cu/cat-het', api((u, r) => giaoDich(u, (tx, _, ngay, now) =>
  cat(tx, u, ngay, now, z.object({ truocNgay: k.ngay }).strict().parse(r.body)))));
router.post('/viec-cu/hoan-tac', api((u, r) => giaoDich(u, (tx, _, __, now) =>
  hoanTac(tx, u, z.object({ maHoanTac: z.string().uuid() }).strict().parse(r.body).maHoanTac, now))));

router.get('/nhan-vat/:ngay', api((u, r) => giaoDich(u, (tx, p, ngay, now) =>
  xemNhanVat(tx, p, ngay, now, k.ngay.parse(r.params.ngay)))));
router.get('/thu', api(u => giaoDich(u, dsThu)));
router.post('/thu', api((u, r) => hoatDong(u, (tx, p, ngay) => vietThu(tx, p, ngay, k.thu.parse(r.body))), 201));
router.post('/thu/:id/mo', api((u, r) => hoatDong(u, (tx, p, ngay, now) => moThu(tx, p, ngay, now, ma(r)))));
router.delete('/thu/:id', api((userId, r) => hoatDong(userId, tx =>
  tx.growthLetter.delete({ where: { id: ma(r), userId }, select: { id: true } }))));

export default router;
