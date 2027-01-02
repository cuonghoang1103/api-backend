// npm run test:work-db -- phatTrien
import './work.ctw5b.testenv.js';
import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import type { AddressInfo } from 'node:net';
import type { PrismaClient } from '@prisma/client';
import { doiNgay, gioDiaPhuong, lucDiaPhuong, MUI_GIO, ngayDiaPhuong, thuHai } from '../services/phatTrien/ngay.js';

describe('Phiên bản của mình · HTTP và PostgreSQL', { skip: process.env.WORK_DB_TEST !== '1' }, () => {
  let prisma: PrismaClient, server: import('node:http').Server, base: string;
  const users: number[] = [];
  const tag = 'pt' + randomBytes(5).toString('hex');
  type U = { id: number; token: string };

  async function tao(): Promise<U> {
    const { default: jwt } = await import('jsonwebtoken');
    const { config } = await import('../config/env.js');
    const username = tag + users.length, email = username + '@example.com';
    const { id } = await prisma.user.create({ data: { username, email, password: 'x', emailVerified: true } });
    users.push(id);
    return { id, token: jwt.sign({ userId: id, username, email, roles: [], roleVersion: 0 }, config.jwtSecret) };
  }

  async function goi(u: U | null, method: string, path: string, body?: unknown, loi?: number) {
    const url = base + (/^\/(dashboard|finance)\//.test(path) ? '' : '/phat-trien') + path;
    const r = await fetch(url, { method, headers: { 'Content-Type': 'application/json',
      ...(u ? { Authorization: 'Bearer ' + u.token } : {}) }, body: body === undefined ? undefined : JSON.stringify(body) });
    const json = await r.json() as { success: boolean; data: any };
    if (loi) assert.equal(r.status, loi, path + JSON.stringify(json));
    else assert.ok(r.ok && json.success, method + ' ' + path + ' ' + r.status + JSON.stringify(json));
    return json.data;
  }
  const xong = (u: U, id: number, xong = true) => goi(u, 'POST', '/viec/' + id + '/xong', { xong });
  const hn = () => ngayDiaPhuong(new Date(), MUI_GIO);
  const goal = { title: tag, category: 'WORK', horizon: 'SHORT' };

  before(async () => {
    ({ prisma } = await import('../config/database.js'));
    const { default: express } = await import('express');
    const { errorHandler } = await import('../middleware/errorHandler.js');
    const app = express();
    app.use(express.json());
    app.use('/phat-trien', (await import('./phatTrien.routes.js')).default);
    app.use('/dashboard', (await import('./dashboard.routes.js')).default);
    app.use('/finance', (await import('./finance.routes.js')).default);
    app.use(errorHandler);
    server = app.listen(0, '127.0.0.1');
    await new Promise<void>(resolve => server.once('listening', resolve));
    base = 'http://127.0.0.1:' + (server.address() as AddressInfo).port;
  });
  after(async () => {
    server?.close();
    if (!prisma) return;
    const where = { userId: { in: users } };
    await prisma.debt.deleteMany({ where });
    await prisma.financeFxRate.deleteMany({ where });
    await prisma.wallet.deleteMany({ where });
    await prisma.user.deleteMany({ where: { id: { in: users } } });
    await prisma.$disconnect();
  });

  async function hocTap(u: U) {
    const { commandByName } = await import('../services/work/toolRegistry/index.js');
    const tool = commandByName('hoc_tap')!;
    const ctx = { userId: u.id, agent: null, scopes: ['read', 'write'], tokenId: 1, signal: new AbortController().signal } as const;
    return async (args: Record<string, unknown>) => tool.run({ ...ctx, scopes: [...ctx.scopes] }, tool.input.parse(args)) as Promise<any>;
  }

  it('token chỉ đọc không ghi, agent không đọc hay ghi qua hoc_tap', async () => {
    const a = await tao();
    const { commandByName } = await import('../services/work/toolRegistry/index.js');
    const tool = commandByName('hoc_tap')!;
    const ctx = { userId: a.id, agent: null, scopes: ['read' as const], tokenId: 1, signal: new AbortController().signal };
    const agent = { id: 1, userId: a.id, ownerId: a.id, workspaceId: 1, status: 'ACTIVE', projectIds: null };
    for (const action of ['dash_week', 'dash_learned', 'dash_add', 'dash_edit', 'dash_done', 'dash_undone', 'dash_note', 'dash_review']) {
      const args = { action, who: 'gpt', title: tag, id: 'D12', note: tag };
      if (action !== 'dash_week' && action !== 'dash_learned') await assert.rejects(tool.run(ctx, args), /read-only/);
      await assert.rejects(tool.run({ ...ctx, agent, scopes: ['read', 'write'] }, args), { code: 'WORK_AGENT_FORBIDDEN' });
    }
    assert.equal(await prisma.growthProfile.count({ where: { userId: a.id } }), 0);
  });

  it('sổ hiểu bài lưu khi tích, tìm bỏ dấu, giữ lời nhắn và chỉ hiện cho chủ việc', async () => {
    const a = await tao(), b = await tao(), run = await hocTap(a), khac = await hocTap(b);
    const g = await goi(a, 'POST', '/muc-tieu', { ...goal, title: 'Đại số' });
    const v = await goi(a, 'POST', '/viec', { title: 'Mảng', goalId: g.id, linkUrl: '/hoc-tap' });
    const url = '/viec/' + v.id;
    const ghi = { xong: true, hocDuoc: 'Đổi thứ tự', conMo: 'Chỉ số' };
    const kq = await goi(a, 'POST', url + '/xong', ghi);
    assert.deepEqual([kq.viec.hocDuoc, kq.viec.conMo], [ghi.hocDuoc, ghi.conMo]);
    const doc = () => prisma.dashboardTask.findUniqueOrThrow({ where: { id: v.id } });
    const luc = (await doc()).hocDuocLuc!;
    assert.ok(luc);
    await goi(a, 'POST', url + '/xong', ghi);
    assert.deepEqual((await doc()).hocDuocLuc, luc);
    await goi(a, 'PATCH', url, { conMo: 'a'.repeat(1001) }, 400);
    await goi(a, 'POST', url + '/xong', { xong: true, hocDuoc: 'a'.repeat(4001) }, 400);
    await goi(b, 'PATCH', url, { hocDuoc: 'B' }, 404);
    await goi(b, 'POST', url + '/xong', ghi, 404);
    await run({ action: 'dash_note', id: 'D' + v.id, who: 'gpt', chu: tag });
    const [m] = await goi(a, 'GET', '/so-hieu-bai?q=doi%20thu%20tu&mon=DAI%20SO');
    assert.deepEqual([m.viecId, m.ngay, m.linkUrl, m.loiNhan[0].chu], [v.id, ngayDiaPhuong(luc, MUI_GIO), '/hoc-tap', tag]);
    assert.deepEqual(await goi(b, 'GET', '/so-hieu-bai'), []);
    await goi(b, 'GET', '/so-hieu-bai?truoc=' + v.id, undefined, 404);
    const query = { action: 'dash_learned', date: m.ngay };
    assert.equal((await run(query))[0].viecId, 'D' + v.id);
    assert.deepEqual(await khac(query), []);
    await goi(a, 'PATCH', url, { hocDuoc: null });
    const [conMo] = await run({ action: 'dash_learned', from: doiNgay(m.ngay, -1), to: doiNgay(m.ngay, 1) });
    assert.deepEqual([conMo.hocDuoc, conMo.conMo], [null, ghi.conMo]);
    await goi(a, 'PATCH', url, { conMo: '' });
    assert.deepEqual(await goi(a, 'GET', '/so-hieu-bai'), []);
  });

  it('sổ phân trang 30 mục cùng thời điểm và ôn lại sau một ngày nếu chưa nhớ', async () => {
    const a = await tao(), b = await tao(), ngay = hn();
    const hocDuocLuc = lucDiaPhuong(doiNgay(ngay, -3), '12:00', MUI_GIO);
    const data = { userId: a.id, date: ngay, scope: 'today', title: tag, hocDuoc: 'Ghi chú', hocDuocLuc };
    await prisma.dashboardTask.createMany({ data: Array.from({ length: 31 }, () => data) });
    const ds = await goi(a, 'GET', '/so-hieu-bai');
    assert.equal(ds.length, 30);
    const sau = await goi(a, 'GET', '/so-hieu-bai?truoc=' + ds[29].viecId);
    assert.equal(sau.length, 1);
    assert.ok(!ds.some((x: any) => x.viecId === sau[0].viecId));
    const on = (await goi(a, 'GET', '/hom-nay')).onLai;
    assert.equal(on.viecId, ds[0].viecId);
    const url = '/so-hieu-bai/' + on.viecId + '/on';
    await goi(b, 'POST', url, { nho: true }, 404);
    assert.equal((await goi(a, 'POST', url, { nho: false })).onLaiNgay, doiNgay(ngay, 1));
    assert.equal((await goi(a, 'GET', '/hom-nay')).onLai.viecId, ds[1].viecId);
    const { onLai } = await import('../services/phatTrien/hieuBai.js');
    const p = { userId: a.id, timezone: MUI_GIO };
    assert.equal((await onLai(prisma, p, doiNgay(ngay, 1)))?.viecId, on.viecId);
    await goi(a, 'POST', '/so-hieu-bai/' + ds[1].viecId + '/on', { nho: true });
    assert.equal((await goi(a, 'GET', '/hom-nay')).onLai.viecId, ds[2].viecId);
  });

  it('MCP kiểm đường dẫn, đặt giờ nhắc theo hồ sơ và rút gọn ghi chú trong tuần', async () => {
    const a = await tao(), run = await hocTap(a);
    await goi(a, 'PUT', '/ho-so', { timezone: 'Asia/Tokyo' });
    const date = '2027-01-04', who = 'gpt';
    const v = await run({ action: 'dash_add', who, title: 'Đọc', date, time: '08:30', link: '/hoc-tap' });
    assert.equal(v.linkUrl, '/hoc-tap');
    assert.equal(v.remindAt.toISOString(), '2027-01-03T23:30:00.000Z');
    const edit = { action: 'dash_edit', who, id: v.id };
    await assert.rejects(run({ ...edit, link: 'javascript:alert(1)' }));
    await assert.rejects(run({ ...edit, remind: '24:00' }));
    const sua = await run({ ...edit, remind: '08:00', link: 'https://example.com/a' });
    assert.equal(sua.remindAt.toISOString(), '2027-01-03T23:00:00.000Z');
    assert.equal(sua.linkUrl, 'https://example.com/a');
    assert.deepEqual((await run({ ...edit, remind: '' })).remindAt, v.remindAt);
    await goi(a, 'PATCH', '/viec/' + v.id.slice(1), { hocDuoc: 'Đ'.repeat(81) });
    const text = await run({ action: 'dash_week', date });
    assert.ok(text.includes('Đ'.repeat(80)) && !text.includes('Đ'.repeat(81)));
  });

  it('progress loại môn cũ có nguy cơ 99% và chỉ tính quá hạn của môn còn trong kỳ', async () => {
    const a = await tao(), run = await hocTap(a), userId = a.id;
    const ngay = hn();
    for (const [maMon, le] of [['CU', -21], ['MOI', 0]] as const) {
      const ky = await prisma.hocKy.create({ data: { userId, ten: maMon, batDau: new Date(doiNgay(thuHai(ngay), le)),
        soTuan: 2, tuanThi: 2 } });
      const mon = await prisma.monHocKy.create({ data: { userId, hocKyId: ky.id, maMon, ten: maMon } });
      await prisma.nhiemVuHoc.create({ data: { userId, monId: mon.id, tuan: 1, loai: 'LAB', tieuDe: maMon,
        hanChot: new Date(doiNgay(ngay, -1)) } });
      await prisma.ruiRoHocNgay.create({ data: { userId, monId: mon.id, ngay: new Date(ngay), tyLe: le ? 99 : 30, tienDo: 0 } });
    }
    const bc = await run({ action: 'progress', format: 'json' });
    assert.equal(bc.monKyTruoc, 1);
    assert.deepEqual(bc.mon.map((m: any) => [m.ma, m.quaHan, m.ruiRoTruot]), [['hoc_tap:MOI', 1, 30]]);
    assert.match(bc.baoCao, /1 môn kỳ trước, đã kết thúc/);
    assert.doesNotMatch(bc.baoCao + bc.deXuat.join(' '), /CU|99%/);
  });

  it('MCP nhóm bạn chống trùng đồng thời, chỉ sửa việc và mục tiêu của mình', async () => {
    const a = await tao(), b = await tao(), run = await hocTap(a), khac = await hocTap(b);
    const date = '2027-01-04', who = 'claude-duet';
    const g = await goi(a, 'POST', '/muc-tieu', goal);
    const add = { action: 'dash_add', who, date, title: 'Ôn Kana', time: '20:15', minutes: 30, repeat: 'weekly', goal: 'G' + g.id };
    const [v, lap] = await Promise.all([run(add), run({ ...add, title: ' ôN  KA nA ' })]);
    assert.match(v.id, /^D\d+$/);
    assert.equal(lap.id, v.id);
    assert.equal(await prisma.dashboardTask.count({ where: { userId: a.id } }), 1);
    assert.equal(v.themBoi, who);
    assert.equal(v.batDau, add.time);
    assert.equal(v.goalId, g.id);
    assert.equal((await goi(a, 'GET', '/muc-tieu'))[0].viec[0].themBoi, who);
    const tuan = await run({ action: 'dash_week', date });
    assert.ok(tuan.includes(v.id) && tuan.includes(tag) && tuan.includes('20:15'));
    assert.ok(!(await khac({ action: 'dash_week', date })).includes(tag));
    for (const action of ['dash_edit', 'dash_done', 'dash_undone', 'dash_note']) {
      await assert.rejects(khac({ action, who, id: v.id, title: 'B', chu: 'B' }), { statusCode: 404 });
    }
    await assert.rejects(khac(add), { statusCode: 404 });
    await assert.rejects(run({ ...add, who: undefined }));
    await assert.rejects(run({ ...add, who: 'khac' }));
    const sua = await run({ action: 'dash_edit', who: 'gpt', id: v.id, note: '<b>Chữ</b>', time: '' });
    assert.deepEqual([sua.themBoi, sua.note, sua.batDau], [who, '<b>Chữ</b>', null]);
    for (const action of ['dash_done', 'dash_undone']) {
      assert.equal((await run({ action, who, id: v.id })).done, action === 'dash_done');
    }
    await run({ action: 'dash_review', who, date, nhanXetClaude: tag });
    assert.equal((await goi(a, 'GET', '/tuan?ngay=' + date)).nhanXetClaude, tag);
    assert.equal((await goi(b, 'GET', '/tuan?ngay=' + date)).nhanXetClaude, null);
    await goi(a, 'POST', '/viec', { title: 'Tự thêm', addedBy: 'gpt' }, 400);
  });

  it('tin mới nhất, đánh dấu đọc, xoá đúng chủ và giữ 200 tin sau hai lượt gửi', async () => {
    const a = await tao(), b = await tao(), run = await hocTap(a);
    const data = { userId: a.id, tu: 'gpt', chu: tag };
    await prisma.growthMessage.createMany({ data: Array.from({ length: 200 }, () => data) });
    const cuaB = await prisma.growthMessage.create({ data: { ...data, userId: b.id } });
    const gui = (chu: string) => run({ action: 'dash_note', who: 'cuongmini', chu });
    await assert.rejects(gui('a'.repeat(401)));
    await Promise.all([gui('Tin 1'), gui('Tin 2')]);
    assert.equal(await prisma.growthMessage.count({ where: { userId: a.id } }), 200);
    const ds = await goi(a, 'GET', '/tin');
    assert.equal(ds.length, 20);
    assert.deepEqual(ds.slice(0, 2).map((x: any) => x.chu).sort(), ['Tin 1', 'Tin 2']);
    const { id } = ds[0];
    assert.ok(ds[0].chuaDoc);
    assert.deepEqual((await goi(a, 'GET', '/hom-nay')).tinMoi, ds[0]);
    assert.deepEqual((await goi(b, 'GET', '/tin')).map((t: any) => t.id), [cuaB.id]);
    await goi(b, 'POST', '/tin/da-doc', { id }, 404);
    await goi(b, 'DELETE', '/tin/' + id, undefined, 404);
    assert.equal((await goi(a, 'POST', '/tin/da-doc', { id })).daDoc, 1);
    assert.equal((await goi(a, 'GET', '/tin'))[0].chuaDoc, false);
    assert.equal((await goi(a, 'POST', '/tin/da-doc', {})).daDoc, 199);
    await goi(a, 'DELETE', '/tin/' + id);
    assert.equal((await goi(a, 'GET', '/tin'))[0].id, ds[1].id);
  });

  it('giờ ngủ dùng giờ yên tĩnh, cho phép đặt tới phút và trả về mặc định khi bỏ', async () => {
    const a = await tao();
    const doc = async () => {
      const { gioNgu, gioDay } = (await goi(a, 'GET', '/hom-nay')).hoSo;
      return [gioNgu, gioDay];
    };
    assert.deepEqual(await doc(), ['23:30', '06:30']);
    await prisma.workNotifySetting.create({ data: { userId: a.id, quietStart: 22, quietEnd: 7 } });
    assert.deepEqual(await doc(), ['22:00', '07:00']);
    await goi(a, 'PUT', '/ho-so', { gioNgu: '23:15', gioDay: '06:45' });
    assert.deepEqual(await doc(), ['23:15', '06:45']);
    await goi(a, 'PUT', '/ho-so', { gioNgu: '24:00' }, 400);
    await goi(a, 'PUT', '/ho-so', { gioNgu: null, gioDay: null });
    assert.deepEqual(await doc(), ['22:00', '07:00']);
  });

  it('lịch 7 ngày gộp lớp, thi, việc học và việc lặp, không ghi bản dự kiến', async () => {
    const a = await tao(), b = await tao(), userId = a.id;
    const tu = doiNgay(thuHai(hn()), 7), den = doiNgay(tu, 6), ngay = doiNgay(tu, 1);
    const lop = { userId, subject: 'SWP391', classCode: 'SE2072-NET', weekday: 3, startTime: '08:00', endTime: '09:30' };
    const { id: scheduleId } = await prisma.classSchedule.create({ data: lop });
    await prisma.classSchedule.createMany({ data: [
      { ...lop, subject: 'Hết kỳ', endDate: new Date(tu) },
      { ...lop, subject: 'Chưa tới', startDate: new Date(den) },
      { ...lop, userId: b.id, subject: tag },
    ] });
    await prisma.classAttendance.createMany({ data: [
      { userId, scheduleId, date: new Date(ngay), status: 'co' },
      { userId, scheduleId, date: new Date(doiNgay(ngay, -7)), status: 'vang' },
      { userId, scheduleId, date: new Date(doiNgay(ngay, -14)), status: 'phep' },
    ] });
    await prisma.lichThi.create({ data: { userId, ngay: new Date(ngay), monHoc: 'Thi', loai: 'PE', batDau: '09:30', ketThuc: '10:00' } });
    const ky = await prisma.hocKy.create({ data: { userId, ten: 'Kỳ mới', batDau: new Date(tu) } });
    const mon = await prisma.monHocKy.create({ data: { userId, hocKyId: ky.id, maMon: 'SWP391', ten: 'Dự án' } });
    await prisma.nhiemVuHoc.create({ data: { userId, monId: mon.id, tuan: 1, loai: 'LAB', tieuDe: 'Lab',
      hanChot: new Date(den), gioBatDau: lucDiaPhuong(ngay, '10:00', MUI_GIO) } });
    const v = await goi(a, 'POST', '/viec', { date: tu, title: 'Đọc sách', batDau: '08:30', estimateMinutes: 30, repeat: 'daily' });
    await goi(b, 'POST', '/viec', { date: tu, title: tag });
    const url = '/lich?tu=' + den;
    const l = await goi(a, 'GET', url);
    assert.deepEqual([l.tu, l.den, l.ngay.length], [tu, den, 7]);
    assert.deepEqual(l.nghi, [{ mon: 'SWP391', daVang: 1, conDuoc: 3 }]);
    const [lopHoc, viec, thi, hoc] = l.ngay[1].muc;
    assert.deepEqual([lopHoc.tieuDe, lopHoc.phu, lopHoc.trangThai], ['SWP391', 'SE2072-NET', 'CO']);
    assert.deepEqual([viec.id, viec.batDau, viec.ketThuc], [v.id, '08:30', '09:00']);
    assert.deepEqual([lopHoc, viec, thi, hoc].map(x => x.chongGio), [true, true, false, false]);
    assert.deepEqual([thi.loai, hoc.loai, hoc.phu], ['THI', 'HOC_TAP', 'SWP391']);
    assert.equal(l.ngay[1].muc.length, 4);
    assert.equal(l.ngay.filter((n: any) => n.muc.some((m: any) => m.id === v.id && m.loai === 'VIEC')).length, 7);
    assert.deepEqual(await goi(a, 'GET', url), l);
    assert.equal(await prisma.dashboardTask.count({ where: { userId } }), 1);
    assert.equal(await prisma.nhiemVuHoc.count({ where: { userId } }), 1);
    assert.ok(!JSON.stringify(l).includes(tag));
    assert.ok(!JSON.stringify(await goi(b, 'GET', url)).includes('SWP391'));
    await goi(a, 'GET', '/lich?tu=2027-02-29', undefined, 400);
    await goi(null, 'GET', url, undefined, 401);
  });

  it('giờ theo hồ sơ, đổi ngày giữ giờ, xoá giờ và kiểm chủ việc', async () => {
    const a = await tao(), b = await tao();
    await goi(a, 'PUT', '/ho-so', { timezone: 'America/New_York' });
    const date = '2027-03-13';
    const v = await goi(a, 'POST', '/viec', { date, title: tag, batDau: '23:30' });
    const url = '/viec/' + v.id;
    const luc = async () => (await prisma.dashboardTask.findUniqueOrThrow({ where: { id: v.id } })).batDauAt?.toISOString();
    assert.equal(v.batDau, '23:30');
    assert.equal(await luc(), '2027-03-14T04:30:00.000Z');
    await goi(b, 'PATCH', url, { batDau: null }, 404);
    await goi(a, 'PATCH', url, { date: '2027-03-14', batDau: '02:30' }, 400);
    await goi(a, 'PATCH', url, { batDau: '24:00' }, 400);
    assert.equal((await goi(a, 'PATCH', url, { date: '2027-03-14' })).batDau, '23:30');
    assert.equal(await luc(), '2027-03-15T03:30:00.000Z');
    assert.equal((await goi(a, 'PATCH', url, { batDau: null })).batDau, null);
    assert.equal(await luc(), undefined);
  });

  it('hôm nay có lịch ngày mai, hạn từ -3 tới +7, tối đa 6 dòng và đếm riêng việc quá hạn lâu', async () => {
    const a = await tao(), ngay = hn(), userId = a.id;
    const taoHan = (le: number) => ({ userId, date: ngay, scope: 'today', title: String(le),
      dueAt: lucDiaPhuong(doiNgay(ngay, le), '12:00', MUI_GIO) });
    await prisma.dashboardTask.createMany({ data: [
      ...[-90, -4, -3, 0, 7, 8].map(taoHan), { ...taoHan(-9), done: true }, { ...taoHan(-10), archivedAt: new Date() },
    ] });
    const v = await goi(a, 'POST', '/viec', { title: tag, date: doiNgay(ngay, 1), batDau: '07:00' });
    const h = await goi(a, 'GET', '/hom-nay');
    assert.deepEqual(h.sapHan.map((x: any) => x.con), [-3, 0, 7]);
    assert.equal(h.viecCuKyTruoc, 2);
    assert.equal(h.lich.ngayMai[0].id, v.id);
    assert.equal(h.lich.homNay.length, 7);
    assert.equal(typeof h.denLucNhinTuan, 'boolean');
    await prisma.dashboardTask.createMany({ data: [1, 2, 3, 4].map(taoHan) });
    assert.deepEqual((await goi(a, 'GET', '/hom-nay')).sapHan.map((x: any) => x.con), [-3, 0, 1, 2, 3, 4]);
    assert.equal(await prisma.dashboardTask.count({ where: { userId } }), 13);
  });

  it('đánh giá tuần, giữ câu trả lời từng phần, đóng đồng thời chỉ tạo một việc cho thứ Hai tiếp', async () => {
    const a = await tao(), b = await tao(), userId = a.id;
    const tu = '2026-12-28', url = '/tuan/' + tu, doc = '/tuan?ngay=2027-01-01';
    const task = { userId, scope: 'today', title: tag, date: tu };
    await prisma.dashboardTask.createMany({ data: [
      { ...task, done: true }, { ...task, date: '2027-01-01', postponedCount: 4 },
      { ...task, date: '2026-12-27', done: true }, { ...task, userId: b.id, done: true },
    ] });
    const sk = { userId, title: tag, localDate: '2027-01-01', xp: 0, minutes: 15 };
    await prisma.growthEvent.createMany({ data: [
      { ...sk, sourceType: 'LANGUAGE', sourceKey: 'lang' }, { ...sk, sourceType: 'FOCUS', sourceKey: 'focus' },
      { ...sk, sourceType: 'FOCUS', sourceKey: 'cu', revokedAt: new Date() },
    ] });
    await goi(a, 'PUT', '/tuan/2027-01-01', { dong: true }, 400);
    await goi(a, 'PUT', url, { tuHao: tag, tuanSau: 'Làm lab' });
    const h = await goi(a, 'GET', doc);
    assert.deepEqual([h.tuan, h.den, h.dongLuc], [tu, '2027-01-03', null]);
    assert.deepEqual(h.viec, { dat: 2, xong: 1, truoc: 1 });
    assert.deepEqual([h.phutTapTrung, h.ngoaiNguPhut, h.ngayCoLam], [15, 15, 2]);
    assert.deepEqual(h.lamTot, [tag]);
    assert.equal(h.hayHoan[0].soLan, 4);
    assert.equal(h.theoNgay.length, 7);
    assert.equal(h.theoNgay[4].dat, 1);
    assert.equal((await goi(b, 'GET', doc)).traLoi.tuHao, null);
    const dong = () => goi(a, 'PUT', url, { dong: true, vuong: 'Bận', nhanXetClaude: 'Đã làm' });
    const [mot, hai] = await Promise.all([dong(), dong()]);
    assert.ok(mot.dongLuc);
    assert.equal(mot.dongLuc, hai.dongLuc);
    assert.deepEqual(mot.traLoi, { tuHao: tag, vuong: 'Bận', tuanSau: 'Làm lab' });
    assert.equal(mot.nhanXetClaude, 'Đã làm');
    const ds = await prisma.dashboardTask.findMany({ where: { userId, date: '2027-01-04' } });
    assert.deepEqual(ds.map(v => [v.title, v.priority]), [['Làm lab', 3]]);
  });

  it('nhắc lịch chỉ nhận một lần và trả 404 khi gửi khoá của người khác', async () => {
    const a = await tao(), b = await tao();
    const now = new Date(), ngay = ngayDiaPhuong(now, MUI_GIO);
    await goi(a, 'PUT', '/ho-so', { remindFrom: '00:00', remindTo: '00:00' });
    const v = await goi(a, 'POST', '/viec', { title: tag, date: ngay, batDau: gioDiaPhuong(now, MUI_GIO), estimateMinutes: 60 });
    const ds = await goi(a, 'GET', '/nhac-lich');
    assert.equal(ds[0].id, v.id);
    const nhan = (u: U, loi?: number) => goi(u, 'POST', '/nhac-lich/nhan', { khoa: ds[0].khoa }, loi);
    await nhan(b, 404);
    const kq = await Promise.all([nhan(a), nhan(a)]);
    assert.equal(kq.filter(x => x.nhan).length, 1);
    assert.deepEqual(await goi(a, 'GET', '/nhac-lich'), []);
    assert.equal((await nhan(a)).nhan, false);
    assert.deepEqual(await goi(a, 'GET', '/nhac'), []);
  });

  it('mục tiêu → mốc → việc, vòng và nhật ký, cất việc và xoá mục tiêu', async () => {
    const a = await tao();
    const g = await goi(a, 'POST', '/muc-tieu', goal);
    const m = await goi(a, 'POST', '/muc-tieu/' + g.id + '/cot-moc', { title: 'Bản đầu' });
    const t = await goi(a, 'POST', '/viec', { milestoneId: m.id, title: 'Viết' });
    assert.equal(t.goalId, g.id);
    const k = await xong(a, t.id);
    assert.equal(k.muc.xp, 10);
    assert.deepEqual(k.vong, { xong: 1, tong: 1 });
    assert.equal((await goi(a, 'GET', '/muc-tieu'))[0].tienDo.phanTram, 0);
    await goi(a, 'PATCH', '/cot-moc/' + m.id, { done: true });
    assert.equal((await goi(a, 'GET', '/muc-tieu'))[0].tienDo.phanTram, 100);
    await goi(a, 'DELETE', '/muc-tieu/' + g.id);
    const [v] = (await goi(a, 'GET', '/hom-nay')).viec;
    assert.deepEqual([v.id, v.goalId, v.milestoneId], [t.id, null, null]);
    await goi(a, 'DELETE', '/viec/' + v.id);
    const h = await goi(a, 'GET', '/hom-nay');
    assert.equal(h.viec.length, 0);
    assert.equal(h.muc.xp, 10);
    assert.deepEqual((await goi(a, 'GET', '/phien-ban/' + h.ngay)).moi.map((e: any) => e.loai), ['TASK', 'MILESTONE']);
    assert.equal((await goi(a, 'GET', '/phien-ban?thang=' + h.ngay.slice(0, 7)))[0].soLuong, 2);
  });

  it('10 lần xong song song, mở lại và tích từ app cũ chỉ có một dòng', async () => {
    const a = await tao();
    const t = await prisma.dashboardTask.create({ data: { userId: a.id, scope: 'today', date: hn(), title: tag } });
    const ds = await Promise.all(Array.from({ length: 10 }, () => xong(a, t.id)));
    assert.ok(ds.every(x => x.muc.xp === 10 && x.suKien.id === ds[0].suKien.id));
    assert.equal(await prisma.dashboardUyTinLog.count({ where: { userId: a.id } }), 1);
    assert.equal((await xong(a, t.id, false)).muc.xp, 0);
    const cu = await goi(a, 'PATCH', '/dashboard/tasks/' + t.id, { done: true });
    assert.ok(cu.done && cu.uyTin);
    const sk = await prisma.growthEvent.findMany({ where: { userId: a.id } });
    assert.deepEqual(sk.map(e => [e.id, e.xp, e.revokedAt]), [[ds[0].suKien.id, 10, null]]);
  });

  it('trần ngày khi 18 việc khác nhau chạy cùng lúc, giữ đồ vật sau thu hồi', async () => {
    const a = await tao();
    await prisma.dashboardState.create({ data: { userId: a.id, level: 3, exp: 150 } });
    const ds = await Promise.all(Array.from({ length: 18 }, (_, i) => prisma.dashboardTask.create({
      data: { userId: a.id, date: hn(), scope: 'today', title: tag + i },
    })));
    const ketQua = await Promise.all(ds.map(t => xong(a, t.id)));
    assert.equal(ketQua.reduce((n, v) => n + v.suKien.xp, 0), 150);
    assert.equal((await goi(a, 'GET', '/goc')).muc.xp, 400);
    await xong(a, ketQua.find(v => v.suKien.xp > 0).viec.id, false);
    const g = await goi(a, 'GET', '/goc');
    assert.equal(g.muc.level, 4);
    assert.equal(g.doVat.length, 5);
  });

  it('hai tab sinh đúng một kỳ, dời ngày chỉ đếm chiều tiến, lưu phút thật', async () => {
    const a = await tao();
    const t = await goi(a, 'POST', '/viec', { title: tag, date: doiNgay(hn(), -2), repeat: 'daily', linkUrl: '/hoc-tap',
      priority: 2, category: 'SCHOOL', estimateMinutes: 25 });
    const url = '/viec/' + t.id;
    for (const [le, dem] of [[-1, 1], [-2, 1], [-1, 2]]) {
      assert.equal((await goi(a, 'PATCH', url, { date: doiNgay(hn(), le) })).postponedCount, dem);
    }
    await goi(a, 'POST', url + '/tap-trung', { hanhDong: 'bat-dau' });
    await prisma.dashboardTask.update({ where: { id: t.id }, data: { focusStartedAt: new Date(Date.now() - 310000) } });
    const dung = await goi(a, 'POST', url + '/tap-trung', { hanhDong: 'dung', phut: 5 });
    assert.deepEqual([dung.focusMinutes, dung.done], [5, false]);
    await xong(a, t.id);
    await Promise.all([goi(a, 'GET', '/hom-nay'), goi(a, 'GET', '/hom-nay')]);
    const moi = await prisma.dashboardTask.findMany({ where: { userId: a.id, repeat: 'daily' } });
    assert.equal(moi.length, 1);
    const v = moi[0];
    assert.deepEqual([v.date, v.category, v.estimateMinutes, v.linkUrl, v.done, v.focusMinutes, v.postponedCount],
      [hn(), 'SCHOOL', 25, '/hoc-tap', false, 0, 0]);
  });

  it('hai phía nửa đêm ở Tokyo ghi hai ngày địa phương', async () => {
    const a = await tao();
    await goi(a, 'PUT', '/ho-so', { timezone: 'Asia/Tokyo' });
    const { hoanTatViec } = await import('../services/phatTrien/viec.js');
    for (const [iso, ngay] of [['2026-12-31T14:59:59Z', '2026-12-31'], ['2026-12-31T15:00:00Z', '2027-01-01']]) {
      const t = await goi(a, 'POST', '/viec', { title: tag, date: ngay });
      const k = await prisma.$transaction(tx => hoanTatViec(tx, a.id, t.id, true, {}, new Date(iso)));
      assert.equal(k.suKien?.ngay, ngay);
    }
    assert.equal((await goi(a, 'GET', '/hom-nay?tz=UTC')).hoSo.timezone, 'Asia/Tokyo');
  });

  it('phòng ngoại ngữ và việc dùng một khoá ở cả hai thứ tự, bỏ qua quá khứ xa', async () => {
    const a = await tao();
    const en = await prisma.language.upsert({ where: { code: 'en' }, update: {},
      create: { code: 'en', name: 'Anh', nameEn: 'English', flagEmoji: 'GB' } });
    const tap = (lessonKey: string, lastCompletedAt = new Date()) => prisma.langLessonProgress.create({
      data: { userId: a.id, languageId: en.id, lessonKey, lastCompletedAt, timesCompleted: 1 },
    });
    await tap('vocab:0', new Date(Date.now() - 8 * 86400000));
    await tap('vocab:1');
    await goi(a, 'GET', '/ngoai-ngu');
    for (const i of [1, 2]) {
      const v = await goi(a, 'POST', '/viec', { title: tag, activityKey: 'lang:vocab:' + i, language: 'en', skill: 'VOCAB' });
      await xong(a, v.id);
    }
    await tap('vocab:2');
    assert.equal((await goi(a, 'GET', '/hom-nay')).muc.xp, 20);
    const b = { clientId: tag, language: 'en', skill: 'READ', minutes: 12, title: 'Read' };
    await Promise.all([goi(a, 'POST', '/ngoai-ngu/buoi', b), goi(a, 'POST', '/ngoai-ngu/buoi', b)]);
    const [nn] = await goi(a, 'GET', '/ngoai-ngu');
    assert.deepEqual([nn.soBuoi, nn.phut], [3, 12]);
  });

  it('14 lần hành động nhỏ, người dùng tự xác nhận và xem lại ghi chú', async () => {
    const a = await tao();
    const n = await goi(a, 'POST', '/ghi-chu', { kind: 'IMPROVE', text: tag, smallAction: 'Đọc một trang' });
    const v = await prisma.dashboardTask.findFirstOrThrow({ where: { userId: a.id, growthNoteId: n.id } });
    assert.equal(v.repeat, 'daily');
    await prisma.growthEvent.createMany({ data: Array.from({ length: 13 }, (_, i) => ({
      userId: a.id, sourceType: 'TASK', sourceKey: 'task:old' + i, title: v.title,
      localDate: doiNgay(hn(), -i - 1), xp: 10, noteId: n.id,
    })) });
    assert.equal((await goi(a, 'GET', '/ghi-chu'))[0].hoiLai, false);
    await xong(a, v.id);
    const [note] = await goi(a, 'GET', '/ghi-chu');
    assert.deepEqual([note.hoiLai, note.status], [true, 'ACTIVE']);
    await goi(a, 'PATCH', '/ghi-chu/' + n.id, { status: 'RESOLVED' });
    await goi(a, 'PUT', '/ngay/' + hn(), { energy: 1, answer: tag, learned: 'Từ mới', closed: true });
    const ver = await goi(a, 'GET', '/phien-ban/' + hn());
    assert.equal(ver.daSua[0].title, tag);
    assert.equal(ver.ghiLai.answer, tag);
    assert.ok(ver.ghiLai.closedAt);
    assert.equal((await prisma.dashboardTask.findUniqueOrThrow({ where: { id: v.id } })).repeat, 'none');
  });

  it('hoãn, tắt và hai tab giành nhắc', async () => {
    const a = await tao();
    await goi(a, 'PUT', '/ho-so', { remindFrom: '00:00', remindTo: '00:00' });
    const { id } = await goi(a, 'POST', '/viec', { title: tag, remindAt: new Date(Date.now() - 60000).toISOString() });
    const nhan = () => goi(a, 'POST', '/nhac/nhan', { id });
    await goi(a, 'POST', '/nhac/hoan', { phut: 10 });
    assert.equal((await nhan()).nhan, false);
    await goi(a, 'PUT', '/ho-so', { snoozedUntil: null, remindersOn: false });
    assert.deepEqual(await goi(a, 'GET', '/nhac'), []);
    await goi(a, 'PUT', '/ho-so', { remindersOn: true });
    assert.equal((await goi(a, 'GET', '/nhac'))[0].id, id);
    assert.equal((await Promise.all([nhan(), nhan()])).filter(x => x.nhan).length, 1);
    assert.deepEqual(await goi(a, 'GET', '/nhac'), []);
  });

  it('sửa khoản trả, hoàn theo tỷ giá cũ, tất toán và hoàn lịch, giữ kín thẻ hôm nay', async () => {
    const a = await tao(), b = await tao();
    const { createWallet } = await import('../services/finance/wallet.service.js');
    const { createDebt } = await import('../services/finance/debt.service.js');
    const { setFxRate } = await import('../services/finance/fx.service.js');
    const vi = await createWallet(a.id, { name: tag, balance: 100, currency: 'USD' });
    const soDu = async () => (await prisma.wallet.findUniqueOrThrow({ where: { id: vi.id } })).balance.toNumber();
    await setFxRate(a.id, { vndPerUsd: 25000 });
    const no = (await createDebt(a.id, { lenderName: tag, principal: 500000, termMonths: 2, startDate: hn() }))!;
    const ky = no.schedule[0];
    const url = '/finance/debts/' + no.id + '/schedule/' + ky.id;
    const viTra = { walletId: vi.id };
    await goi(b, 'POST', url + '/pay', {}, 404);
    await goi(b, 'POST', '/finance/debts/' + no.id + '/tat-toan', {}, 404);
    await goi(b, 'DELETE', '/finance/debts/' + no.id, undefined, 404);
    await goi(a, 'POST', url + '/pay', viTra);
    assert.equal(await soDu(), 90);
    await goi(b, 'PATCH', url + '/pay', { actualAmount: 300000 }, 404);
    await goi(b, 'POST', url + '/unpay', {}, 404);
    const sua = await goi(a, 'PATCH', url + '/pay', { actualAmount: 300000 });
    assert.equal(Number(sua.computed.remaining), 250000);
    assert.equal(await soDu(), 88);
    const history = await goi(a, 'GET', '/finance/wallets/' + vi.id + '/history');
    assert.equal(Number(history.rows[0].amount), -12);
    await goi(a, 'PATCH', url + '/pay', { actualAmount: 1 }, 400);
    assert.equal(await soDu(), 88);
    const tien = await goi(a, 'GET', '/tien');
    assert.equal(Number(tien.debtPaidThisMonth), 300000);
    assert.equal(Number(tien.cashflow.find((x: any) => x.date === hn()).debtPaid), 300000);
    await setFxRate(a.id, { vndPerUsd: 20000 });
    const lai = await goi(a, 'POST', url + '/unpay', {});
    assert.equal(await soDu(), 100);
    assert.equal(Number(lai.computed.remaining), 500000);
    assert.equal(Number((await goi(a, 'GET', '/tien')).debtPaidThisMonth), 0);
    const tat = await goi(a, 'POST', '/finance/debts/' + no.id + '/tat-toan', viTra);
    assert.equal(tat.status, 'PAID_OFF');
    assert.equal(await soDu(), 75);
    const cu = await goi(a, 'POST', '/finance/debts/' + no.id + '/schedule/' + tat.schedule[0].id + '/unpay', {});
    assert.deepEqual(cu.schedule.map((k: any) => k.dueDate), no.schedule.map(k => k.dueDate.toISOString()));
    assert.equal(await soDu(), 100);
    await prisma.debtScheduleItem.update({ where: { id: cu.schedule[0].id }, data: { dueDate: new Date(hn()) } });
    await goi(a, 'PUT', '/ho-so', { financeVisible: true });
    const h = await goi(a, 'GET', '/hom-nay');
    assert.deepEqual(h.tien, { soKhoan: 1, ganNhat: hn() });
    for (const s of [tag, '250000', '500000', 'amountDue', 'lenderName']) assert.ok(!JSON.stringify(h).includes(s));
    assert.equal((await goi(b, 'GET', '/hom-nay')).tien, null);
  });

  it('khách bị chặn, người B không đọc, gắn chéo, sửa, nhắc hoặc xoá dữ liệu người A', async () => {
    const a = await tao(), b = await tao();
    await goi(null, 'GET', '/hom-nay', undefined, 401);
    const g = await goi(a, 'POST', '/muc-tieu', goal);
    const m = await goi(a, 'POST', '/muc-tieu/' + g.id + '/cot-moc', { title: tag });
    const n = await goi(a, 'POST', '/ghi-chu', { text: tag, kind: 'IMPROVE', smallAction: tag });
    const v = await goi(a, 'POST', '/viec', { title: tag, goalId: g.id, dueAt: new Date().toISOString() });
    await goi(a, 'PUT', '/ngay/' + hn(), { answer: tag });
    await goi(a, 'POST', '/ngoai-ngu/buoi', { clientId: tag, language: 'ja', skill: 'READ', minutes: 12, title: tag });
    for (const path of ['/hom-nay', '/sap-toi', '/muc-tieu', '/ghi-chu', '/phien-ban', '/phien-ban/' + hn(),
      '/so-sanh', '/goc', '/ngoai-ngu', '/nhac', '/tien', '/goi-y-lien-ket?q=' + tag]) {
      assert.ok(!JSON.stringify(await goi(b, 'GET', path)).includes(tag), path);
    }
    for (const [path, body] of [['/muc-tieu/' + g.id, { title: 'B' }], ['/cot-moc/' + m.id, { done: true }],
      ['/ghi-chu/' + n.id, { text: 'B' }], ['/viec/' + v.id, { title: 'B' }]] as const) {
      await goi(b, 'PATCH', path, body, 404);
      await goi(b, 'DELETE', path, undefined, 404);
    }
    const url = '/viec/' + v.id;
    await goi(b, 'PATCH', '/dashboard/tasks/' + v.id, { done: true }, 404);
    await goi(b, 'POST', '/muc-tieu/' + g.id + '/cot-moc', { title: 'B' }, 404);
    await goi(b, 'POST', url + '/xong', { xong: true }, 404);
    await goi(b, 'POST', url + '/chia-nho', { title: 'B' }, 404);
    await goi(b, 'POST', url + '/tap-trung', { hanhDong: 'bat-dau' }, 404);
    await goi(b, 'POST', '/nhac/nhan', { id: v.id }, 404);
    const rieng = await goi(b, 'POST', '/viec', { title: 'B' });
    for (const ref of [{ goalId: g.id }, { milestoneId: m.id }, { noteId: n.id }]) {
      await goi(b, 'POST', '/viec', { title: 'B', ...ref }, 404);
      await goi(b, 'PATCH', '/viec/' + rieng.id, ref, 404);
    }
    await goi(b, 'PUT', '/ngay/' + hn(), { answer: 'B' });
    assert.equal((await goi(a, 'GET', '/hom-nay')).ngayNay.answer, tag);
  });

  it('40 việc cũ không vào vòng, hạn ngoài ba dòng vẫn gợi ý, cất và hoàn tác đúng nhóm', async () => {
    const a = await tao(), b = await tao();
    const userId = a.id, ngay = hn();
    await prisma.dashboardTask.createMany({ data: Array.from({ length: 40 }, (_, i) => ({
      userId, date: doiNgay(ngay, -1 - i), title: 'Cũ ' + i, scope: 'today',
      dueAt: i === 39 ? new Date(Date.now() - 3600000) : null,
    })) });
    const t = await goi(a, 'POST', '/viec', { title: 'Việc mới' });
    const h = await goi(a, 'GET', '/hom-nay');
    assert.deepEqual(h.vong, { xong: 0, tong: 1 });
    assert.equal(h.viec.length, 1);
    assert.equal(h.viecCu.tong, 40);
    assert.deepEqual(h.viecCu.ds.map((v: any) => v.title), ['Cũ 0', 'Cũ 1', 'Cũ 2']);
    assert.equal(h.viecTiep.viec.title, 'Cũ 39');
    assert.deepEqual((await xong(a, t.id)).vong, { xong: 1, tong: 1 });
    const daCat = await goi(a, 'POST', '/viec-cu/cat-het', { truocNgay: ngay });
    assert.equal(daCat.daCat, 40);
    assert.equal((await goi(a, 'GET', '/hom-nay')).viecCu.tong, 0);
    const ma = { maHoanTac: daCat.maHoanTac };
    await goi(b, 'POST', '/viec-cu/hoan-tac', ma, 404);
    assert.equal((await goi(a, 'POST', '/viec-cu/hoan-tac', ma)).daLayLai, 40);
    await goi(a, 'POST', '/viec-cu/hoan-tac', ma, 404);
    assert.equal((await goi(a, 'GET', '/hom-nay')).viecCu.tong, 40);
    const [mot, hai, ba] = h.viecCu.ds;
    await goi(b, 'POST', '/viec-cu', { id: mot.id, chon: 'CAT' }, 404);
    const cat = await goi(a, 'POST', '/viec-cu', { id: mot.id, chon: 'CAT' });
    await prisma.dashboardTask.update({ where: { id: mot.id }, data: { archivedAt: new Date(Date.now() - 86400001) } });
    await goi(a, 'POST', '/viec-cu/hoan-tac', { maHoanTac: cat.maHoanTac }, 404);
    const doi = await goi(a, 'POST', '/viec-cu', { id: hai.id, chon: 'HOM_NAY' });
    assert.deepEqual([doi.date, doi.postponedCount], [ngay, 1]);
    const hoan = await goi(a, 'POST', '/viec-cu', { id: ba.id, chon: 'DE_SAU' });
    assert.deepEqual([hoan.date, hoan.postponedCount], [doiNgay(ngay, 1), 1]);
    assert.equal(await prisma.dashboardUyTinLog.count({ where: { userId } }), 1);
  });

  it('việc tuần, tháng, đang tập trung và xong hôm nay không bị cất', async () => {
    const a = await tao();
    const { scopeDate } = await import('../utils/dashboard.js');
    const ngay = hn(), cu = doiNgay(ngay, -40);
    const data = { userId: a.id, date: cu, scope: 'today', title: tag };
    await prisma.dashboardTask.createMany({ data: [
      ...(['week', 'month'] as const).map(scope => ({ ...data, scope, date: scopeDate(scope, new Date(ngay)) })),
      { ...data, focusStartedAt: new Date(), category: 'HEALTH' },
      { ...data, done: true, completedAt: new Date(), category: 'SCHOOL' },
    ] });
    const h = await goi(a, 'GET', '/hom-nay');
    assert.deepEqual(h.vong, { xong: 1, tong: 4 });
    assert.equal(h.viecCu.tong, 0);
    assert.deepEqual([h.nhanVat.trangThai, h.nhanVat.dangLam], ['TAP_TRUNG', 'HEALTH']);
    assert.equal((await goi(a, 'POST', '/viec-cu/cat-het', { truocNgay: ngay })).daCat, 0);
  });

  it('việc của riêng hôm nay đứng trước việc tuần và tháng, kể cả ở gợi ý', async () => {
    const a = await tao();
    const { scopeDate } = await import('../utils/dashboard.js');
    for (const scope of ['week', 'month'] as const)
      await prisma.dashboardTask.create({ data: { userId: a.id, scope, date: scopeDate(scope, new Date(hn())), title: scope } });
    await goi(a, 'POST', '/viec', { title: 'mới thêm' });
    const h = await goi(a, 'GET', '/hom-nay');
    assert.deepEqual(h.viec.map((v: { title: string }) => v.title), ['mới thêm', 'week', 'month']);
    assert.equal(h.viecTiep.viec.title, 'mới thêm');
  });

  it('chỉ mở được thư của mình khi tới ngày hoặc đã đạt mức, mở lại giữ thời điểm', async () => {
    const a = await tao(), b = await tao();
    await prisma.dashboardState.create({ data: { userId: a.id, level: 1, exp: 180 } });
    const body = 'Nội dung riêng ' + tag;
    const t = await goi(a, 'POST', '/thu', { body, afterDays: 30 });
    assert.equal(t.openOn, doiNgay(hn(), 30));
    assert.ok(!('body' in t));
    assert.ok(!JSON.stringify(await goi(a, 'GET', '/thu')).includes(body));
    const url = '/thu/' + t.id;
    const res = await fetch(base + '/phat-trien' + url + '/mo', { method: 'POST', headers: { Authorization: 'Bearer ' + a.token } });
    assert.equal(res.status, 409);
    assert.ok(!(await res.text()).includes(body));
    await prisma.growthLetter.update({ where: { id: t.id }, data: { openOn: hn() } });
    await goi(b, 'POST', url + '/mo', {}, 404);
    await goi(b, 'DELETE', url, undefined, 404);
    assert.deepEqual(await goi(b, 'GET', '/thu'), []);
    const mo = await goi(a, 'POST', url + '/mo');
    assert.equal(mo.body, body);
    assert.equal((await goi(a, 'POST', url + '/mo')).openedAt, mo.openedAt);
    const thuMuc = await goi(a, 'POST', '/thu', { body, openLevel: 2 });
    await goi(a, 'POST', '/thu/' + thuMuc.id + '/mo', {}, 409);
    const v = await goi(a, 'POST', '/viec', { title: tag, category: 'WORK' });
    await xong(a, v.id);
    const nv = (await goi(a, 'GET', '/hom-nay')).nhanVat;
    assert.deepEqual([nv.thuToiHan, nv.dangLam], [1, 'WORK']);
    await xong(a, v.id, false);
    assert.equal((await goi(a, 'GET', '/hom-nay')).nhanVat.cao, nv.cao);
    assert.equal((await goi(a, 'POST', '/thu/' + thuMuc.id + '/mo')).body, body);
    assert.equal((await goi(a, 'GET', '/hom-nay')).nhanVat.thuToiHan, 0);
  });

  it('nhân vật và căn phòng ngày cũ vẫn nguyên sau khi đổi thân, trang phục và lên mức', async () => {
    const a = await tao(), userId = a.id;
    const ngay = hn(), dau = doiNgay(ngay, -45);
    await prisma.dashboardState.create({ data: { userId, level: 4, exp: 315 } });
    await goi(a, 'PUT', '/ho-so', { avatarName: 'An', companion: 'kodo', outfit: 'xanh', room: { den: { x: 1, y: 2 } } });
    const truoc = (await goi(a, 'GET', '/hom-nay')).nhanVat;
    await prisma.growthDay.update({ where: { userId_localDate: { userId, localDate: ngay } }, data: { localDate: dau } });
    await goi(a, 'PUT', '/ho-so', { companion: 'lysi', avatarName: 'Minh', outfit: 'do', room: {}, dreamText: 'Viết sách' });
    const g = await goi(a, 'POST', '/muc-tieu', { ...goal, horizon: 'DREAM' });
    await goi(a, 'POST', '/muc-tieu/' + g.id + '/cot-moc', { title: tag, done: true });
    const v = await goi(a, 'POST', '/viec', { title: tag });
    await xong(a, v.id);
    assert.deepEqual(await goi(a, 'GET', '/nhan-vat/' + dau), truoc);
    const { cacBan } = await goi(a, 'GET', '/so-sanh');
    assert.deepEqual(cacBan.map((x: any) => x.ngay), [dau, doiNgay(ngay, -30), ngay]);
    assert.deepEqual(cacBan[0].goc.room, { den: { x: 1, y: 2 } });
    assert.deepEqual(cacBan[2].goc.room, {});
    assert.deepEqual([cacBan[2].nhanVat.chang, cacBan[2].nhanVat.mo.phanTram], [2, 100]);
    assert.ok(cacBan[2].nhanVat.cao > truoc.cao);
  });

  it('xoá nợ đã trả một kỳ giữ nguyên số dư ví', async () => {
    const a = await tao();
    const { createWallet } = await import('../services/finance/wallet.service.js');
    const { createDebt } = await import('../services/finance/debt.service.js');
    const vi = await createWallet(a.id, { name: tag, balance: 1000000 });
    const no = (await createDebt(a.id, { lenderName: tag, principal: 400000, termMonths: 2, startDate: hn() }))!;
    const du = async () => (await prisma.wallet.findUniqueOrThrow({ where: { id: vi.id } })).balance.toNumber();
    const url = '/finance/debts/' + no.id;
    await goi(a, 'POST', url + '/schedule/' + no.schedule[0].id + '/pay', { walletId: vi.id });
    assert.equal(await du(), 800000);
    await goi(a, 'DELETE', url);
    assert.equal(await du(), 800000);
  });

  it('tìm từng từ trên cả bài lẫn khoá công khai, ưu tiên ghi danh trước khi giới hạn 12', async () => {
    const a = await tao(), b = await tao();
    const title = 'First lesson ' + 'x'.repeat(130) + '|||Buổi đầu tiên';
    const khoa = 'Linux ' + tag + '|||Làm quen với Linux';
    const slugs: string[] = [];
    async function taoKhoa(status: string, n: number, isPublished = true) {
      const slug = tag + '-linux-' + slugs.length;
      slugs.push(slug);
      return prisma.course.create({ data: { slug, status, title: khoa, isPublished, sections: { create: {
        title: tag, lessons: { create: [
          ...Array.from({ length: n }, (_, i) => ({ title, isPublished: true, sortOrder: i })),
          { title, isPublished: false, isFreePreview: true },
          { title: 'Chỉ có chữ đầu', isPublished: true },
        ] },
      } } }, include: { sections: { include: { lessons: true } } } });
    }
    const tim = async (u: U, q: string) => (await goi(u, 'GET', '/goi-y-lien-ket?q=' + encodeURIComponent(tag + ' ' + q)))
      .filter((x: any) => x.activityKey?.startsWith('lesson:'));
    try {
      await taoKhoa('COMING_SOON', 1);
      await taoKhoa('ADMIN_ONLY', 1);
      await taoKhoa('PUBLISHED', 1, false);
      const kh = await taoKhoa('PUBLISHED', 1);
      const id = kh.sections[0].lessons.find(l => l.isPublished && l.title === title)!.id;
      const ds = await tim(a, 'bài linux đầu tiên');
      assert.equal(ds.length, 1);
      assert.equal(ds[0].activityKey, 'lesson:' + id);
      assert.equal(ds[0].linkLabel, title);
      assert.equal(ds[0].khoa, khoa);
      assert.equal((await tim(a, 'linux')).length, 2);
      assert.deepEqual(await tim(a, 'linux thiếu'), []);
      const v = await goi(a, 'POST', '/viec', { title: tag, linkLabel: ds[0].linkLabel, linkUrl: ds[0].linkUrl });
      assert.equal(v.linkLabel, title);
      await taoKhoa('PUBLISHED', 13);
      const uuTien = await taoKhoa('PUBLISHED', 1);
      const lessonId = uuTien.sections[0].lessons.find(l => l.isPublished && l.title === title)!.id;
      const { id: enrollmentId } = await prisma.enrollment.create({ data: { userId: a.id, courseId: uuTien.id } });
      const ds2 = await tim(a, 'HỌC khoá KHÓA LINUX đầu tiên');
      assert.equal(ds2.length, 12);
      assert.equal(ds2[0].activityKey, 'lesson:' + lessonId);
      assert.equal((await tim(b, 'linux đầu tiên'))[0].activityKey, 'lesson:' + id);
      await prisma.lessonProgress.create({ data: { enrollmentId, lessonId, isCompleted: true, completedAt: new Date() } });
      assert.equal((await goi(a, 'GET', '/hom-nay')).daLam[0].title, title);
    } finally {
      await prisma.course.deleteMany({ where: { slug: { in: slugs } } });
    }
  });

  it('lưu đủ 600 ký tự nhãn và giữ cả hai nửa của tiêu đề sự kiện dài', async () => {
    const a = await tao();
    const linkLabel = 'E'.repeat(300) + '|||' + 'Đ'.repeat(297);
    const title = 'English ' + 'e'.repeat(235) + '|||Tiếng Việt ' + 'v'.repeat(220);
    const v = await goi(a, 'POST', '/viec', { title, linkLabel });
    assert.equal(v.linkLabel, linkLabel);
    await goi(a, 'PATCH', '/viec/' + v.id, { linkLabel: linkLabel + 'x' }, 400);
    const kq = await xong(a, v.id);
    assert.equal(kq.viec.linkLabel, linkLabel);
    assert.equal(kq.suKien.title.length, 300);
    assert.match(kq.suKien.title, /^English e+[|]{3}Tiếng Việt v+$/);
    assert.equal((await goi(a, 'GET', '/phien-ban/' + hn())).moi[0].title, kq.suKien.title);
  });

  it('đồng bộ tên chủ đề từ vựng và ngày học, không lộ mã trong nhật ký', async () => {
    const a = await tao();
    const ja = await prisma.language.upsert({ where: { code: 'ja' }, update: {},
      create: { code: 'ja', name: 'Tiếng Nhật', nameEn: 'Japanese', flagEmoji: 'JP' } });
    const c = await prisma.langVocabCategory.create({ data: { languageId: ja.id, name: 'Food|||Đồ ăn' } });
    try {
      const lessonKey = 'vocab:' + c.id;
      await prisma.langLessonProgress.create({ data: { userId: a.id, languageId: ja.id, lessonKey, lastCompletedAt: new Date() } });
      await prisma.ieltsProgress.create({ data: { userId: a.id, stage: 'nentang1', kind: 'bai', muc: 'a0d1-nghe-hieu' } });
      const h = await goi(a, 'GET', '/hom-nay');
      assert.deepEqual(h.daLam.map((x: any) => x.title).sort(), [
        'English foundations: day 1|||Nền tảng tiếng Anh: ngày 1', 'Japanese vocabulary: Food|||Từ vựng tiếng Nhật: Đồ ăn',
      ]);
      const localDate = doiNgay(h.ngay, -15);
      await prisma.growthEvent.create({ data: { userId: a.id, localDate, sourceType: 'LANGUAGE', language: 'ja',
        sourceKey: 'lang:' + lessonKey + ':' + localDate, title: 'Tiếng Nhật · ' + lessonKey, skill: 'VOCAB', xp: 10 } });
      assert.equal((await goi(a, 'GET', '/phien-ban/' + localDate)).totHon[0].title,
        'Japanese vocabulary: Food|||Từ vựng tiếng Nhật: Đồ ăn');
    } finally {
      await prisma.langVocabCategory.delete({ where: { id: c.id } });
    }
  });

  it('chi tiết chỉ số đúng hai kỳ, đúng người, mới trước và tối đa 100 mỗi kỳ', async () => {
    const a = await tao(), b = await tao(), ngay = hn();
    const dong = (key: string, i: number) => ({ userId: a.id, sourceKey: key, sourceType: 'TASK',
      title: key, category: 'WORK', xp: 0, localDate: doiNgay(ngay, -i) });
    await prisma.growthEvent.createMany({ data: [
      ...[0, 30].flatMap(d => Array.from({ length: 101 }, (_, i) => ({
        ...dong(d + '-' + i, d + (i === 0 ? 29 : 0)), createdAt: new Date(Date.now() - (101 - i) * 1000),
      }))),
      dong('ngoài kỳ', 60), { ...dong('thu hồi', 0), revokedAt: new Date() },
      { ...dong('tập trung', 0), sourceType: 'FOCUS' }, { ...dong('khác', 0), category: 'HEALTH' },
      { ...dong('học', 30), sourceType: 'LESSON', category: 'SCHOOL' },
    ] });
    const tong = await goi(a, 'GET', '/so-sanh');
    assert.deepEqual(tong.chiSo.find((x: any) => x.ma === 'WORK'), { ma: 'WORK', nay: 101, truoc: 101 });
    const { nay, truoc } = await goi(a, 'GET', '/so-sanh/WORK');
    for (const [ds, d] of [[nay, 0], [truoc, 30]] as const) {
      assert.deepEqual(ds.map((x: any) => x.title), Array.from({ length: 100 }, (_, i) => d + '-' + (100 - i)));
    }
    const tatCa = await goi(a, 'GET', '/so-sanh/DISCIPLINE');
    assert.equal(tatCa.nay[0].title, 'khác');
    assert.equal(tatCa.truoc[0].title, 'học');
    assert.deepEqual(await goi(b, 'GET', '/so-sanh/DISCIPLINE'), { nay: [], truoc: [] });
    await goi(a, 'GET', '/so-sanh/CUSTOM', undefined, 400);
  });

  it('hoãn một nhắc đã nhận, việc khác vẫn đến hạn, người khác không hoãn được', async () => {
    const a = await tao(), b = await tao();
    await goi(a, 'PUT', '/ho-so', { remindFrom: '00:00', remindTo: '00:00' });
    const taoNhac = () => goi(a, 'POST', '/viec', { title: tag, remindAt: new Date(Date.now() - 60000).toISOString() });
    const { id } = await taoNhac(), khac = await taoNhac();
    assert.equal((await goi(a, 'POST', '/nhac/nhan', { id })).nhan, true);
    await goi(b, 'POST', '/nhac/hoan', { id, phut: 5 }, 404);
    const truoc = Date.now();
    const { snoozedUntil } = await goi(a, 'POST', '/nhac/hoan', { id, phut: 10 });
    assert.ok(Date.parse(snoozedUntil) >= truoc + 600000 && Date.parse(snoozedUntil) <= Date.now() + 600000);
    const v = await prisma.dashboardTask.findUniqueOrThrow({ where: { id } });
    assert.equal(v.remindAt?.toISOString(), snoozedUntil);
    assert.equal(v.remindedAt, null);
    assert.equal((await prisma.growthProfile.findUniqueOrThrow({ where: { userId: a.id } })).snoozedUntil, null);
    assert.deepEqual((await goi(a, 'GET', '/nhac')).map((x: any) => x.id), [khac.id]);
  });
});
