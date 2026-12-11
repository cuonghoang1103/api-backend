/**
 * Kho Prisma của bot Messenger trên Postgres THẬT (cục bộ) — chỉ chạy khi WORK_DB_TEST=1:
 *   WORK_DB_TEST=1 DATABASE_URL=postgresql://…localhost…/csdl_test npx tsx --test src/services/fbBot/kho.db.test.ts
 * Chặn host không phải cục bộ. Dọn dữ liệu của chính mình sau khi chạy.
 */
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { khoPrisma, trangThaiMoi } from './kho.js';

const BAT = process.env.WORK_DB_TEST === '1';
const host = (() => { try { return new URL(process.env.DATABASE_URL ?? '').hostname; } catch { return ''; } })();
const CUC_BO = ['localhost', '127.0.0.1', '::1', 'postgres'].includes(host);
const opts = { skip: !BAT ? 'cần WORK_DB_TEST=1' : !CUC_BO ? `từ chối host "${host}"` : false };

const PSID = `test_fb_${process.pid}_${Date.now()}`;
const NGAY = '2001-01-01'; // ngày giả, không lẫn với số đếm thật

after(async () => {
  if (opts.skip) return;
  const { prisma } = await import('../../config/database.js');
  await prisma.fbBotThread.deleteMany({ where: { psid: PSID } });
  await prisma.fbBotDailyUsage.deleteMany({ where: { day: new Date(`${NGAY}T00:00:00.000Z`) } });
  await prisma.$disconnect();
});

test('kho Prisma: lấy mới ⇒ mặc định; lưu rồi lấy lại ⇒ giữ nguyên (cắt lịch sử 10 tin)', opts, async () => {
  const s = await khoPrisma.lay(PSID);
  assert.deepEqual(s, trangThaiMoi(PSID));
  s.pausedUntil = new Date('2030-01-01T00:00:00.000Z');
  s.pauseReason = 'ADMIN';
  s.history = Array.from({ length: 14 }, (_, i) => ({ r: 'u' as const, t: `tin ${i}`, at: new Date(0).toISOString() }));
  s.botMids = ['m1', 'm2'];
  s.hourCount = 3;
  s.hourWindowStart = new Date('2026-12-11T00:00:00.000Z');
  await khoPrisma.luu(s);
  s.hourCount = 4;
  await khoPrisma.luu(s); // lần hai = update
  const l = await khoPrisma.lay(PSID);
  assert.equal(l.pauseReason, 'ADMIN');
  assert.equal(l.pausedUntil?.toISOString(), '2030-01-01T00:00:00.000Z');
  assert.equal(l.history.length, 10);
  assert.equal(l.history[0]!.t, 'tin 4');
  assert.deepEqual(l.botMids, ['m1', 'm2']);
  assert.equal(l.hourCount, 4);
});

test('kho Prisma: đếm ngày nguyên tử, dừng đúng ở trần (kể cả gọi song song)', opts, async () => {
  const kq = await Promise.all(Array.from({ length: 8 }, () => khoPrisma.tangNgay(NGAY, 5)));
  assert.equal(kq.filter(Boolean).length, 5);
  assert.equal(await khoPrisma.tangNgay(NGAY, 5), false);
});
