/** Cuộc trò chuyện được ghi vào: đúng chủ, mã tạm đổi thành mã thật. Không CSDL thật, không mạng. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

process.env.STORAGE_SANDBOX ??= '1'; process.env.JWT_SECRET ??= 'gia-gia-gia-gia-gia-gia-gia-gia-1234567890';
const { prisma } = await import('../../config/database.js');
const KHO: Record<string, { userId: number | null }> = { cuaA: { userId: 1 }, khach: { userId: null }, local_1: { userId: 1 }, local_2: { userId: 2 } };
Object.defineProperty(prisma, 'chatSession', { configurable: true, value: { findUnique: async ({ where }: { where: { id: string } }) => KHO[where.id] ?? null } });
const { phienDuocGhi, taoMaPhien } = await import('./phienChat.js');

test('không có mã thì không lưu; mã tạm của cuộc mới thành mã thật', async () => {
  for (const x of [undefined, null, '', 5, {}, ['cuaA']]) assert.equal(await phienDuocGhi(x, 1), undefined);
  assert.match((await phienDuocGhi('local_1766000000000', 1))!, /^sess_\d+_[\w-]{16}$/);
  assert.equal(await phienDuocGhi('ma-app-tu-dat', 1), 'ma-app-tu-dat');
  assert.match((await phienDuocGhi('x'.repeat(500), 1))!, /^sess_/);
});

test('cuộc của mình, cuộc của khách, cuộc cũ dưới mã tạm thì ghi tiếp', async () => {
  assert.equal(await phienDuocGhi('cuaA', 1), 'cuaA');
  assert.equal(await phienDuocGhi('khach', undefined), 'khach');
  assert.equal(await phienDuocGhi('local_1', 1), 'local_1');
});

test('cuộc của người khác thì mở cuộc mới, kể cả khi chưa đăng nhập', async () => {
  for (const [ma, ai] of [['cuaA', 2], ['cuaA', undefined], ['cuaA', null], ['local_2', 1]] as const) {
    const r = await phienDuocGhi(ma, ai); assert.notEqual(r, ma); assert.match(r!, /^sess_/);
  }
  assert.notEqual(taoMaPhien(), taoMaPhien());
});
