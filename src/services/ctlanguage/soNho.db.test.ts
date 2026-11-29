/**
 * Sổ nhớ trò chơi trên CSDL THẬT (local) — dùng chung bảng `ctl_so_tu_muc` (loai 'nho'):
 *   WORK_DB_TEST=1 npx tsx --test src/services/ctlanguage/soNho.db.test.ts
 * Đẩy / kéo theo mốc theo TỪNG ngôn ngữ, bản mới hơn thắng, hai máy cùng tài khoản, gộp sổ khách, sổ tay `/so-tu` không
 * thấy thẻ sổ nhớ, xoá tài khoản xoá sạch. Tạo 2 user tạm rồi xoá đúng các user đó. Không có DATABASE_URL ⇒ bỏ qua.
 */
import 'dotenv/config';
import { strict as assert } from 'node:assert';
import { test, after, before } from 'node:test';

const coDb = Boolean(process.env.DATABASE_URL);
const t = coDb ? test : test.skip;

let prisma: typeof import('../../config/database.js').prisma;
let soNho: typeof import('./soNho.js');
let soTu: typeof import('./soTuDongBo.js');
let quyen: typeof import('../dataRights.service.js');
const ids: number[] = [];
let [a, b] = [0, 0];
const BG = new Date('2026-11-29T12:00:00Z');
const o = (k: string, h: number, cap: string, s = 0) => ({ k, h, han: '2026-11-30T00:00:00Z', s, capNhat: cap });

before(async () => {
  if (!coDb) return;
  prisma = (await import('../../config/database.js')).prisma;
  soNho = await import('./soNho.js');
  soTu = await import('./soTuDongBo.js');
  quyen = await import('../dataRights.service.js');
  const tag = `ctlsonho${Date.now().toString(36)}`;
  for (let i = 0; i < 2; i++) ids.push((await prisma.user.create({ data: { username: `${tag}${i}`, email: `${tag}${i}@test.invalid` } })).id);
  [a, b] = ids;
});

after(async () => {
  if (!coDb) return;
  await prisma.user.deleteMany({ where: { id: { in: ids } } });
  await prisma.$disconnect();
});

t('máy 1 đẩy ⇒ máy 2 kéo về đủ, đúng ngôn ngữ; kéo tiếp theo mốc chỉ ra phần mới', async () => {
  const r = await soNho.daySoNho(a, 'ja', [o('t:1:私', 2, '2026-11-29T10:00:00Z', 1), o('t:1:（お）名前', 1, '2026-11-29T10:00:00Z'), { k: 'x|y', h: 1 }], BG);
  assert.equal(r.daGhi, 2);
  assert.equal(r.soLoi, 1);
  await soNho.daySoNho(a, 'en', [o('w:cat', 3, '2026-11-29T10:00:00Z')], BG);
  const ja = await soNho.keoSoNho(a, 'ja', '0');
  assert.deepEqual(ja.muc.map((m) => [m.k, m.h, m.s]).sort(), [['t:1:私', 2, 1], ['t:1:（お）名前', 1, 0]]);
  assert.equal(ja.muc[0]!.han, '2026-11-30T00:00:00.000Z');
  const en = await soNho.keoSoNho(a, 'en', '0');
  assert.deepEqual(en.muc.map((m) => m.k), ['w:cat']);
  // Kéo tiếp từ mốc ⇒ rỗng; sửa một thẻ ⇒ chỉ thẻ đó.
  assert.equal((await soNho.keoSoNho(a, 'ja', ja.moc)).muc.length, 0);
  await soNho.daySoNho(a, 'ja', [o('t:1:私', 3, '2026-11-29T11:00:00Z', 1)], BG);
  const tiep = await soNho.keoSoNho(a, 'ja', ja.moc);
  assert.deepEqual(tiep.muc.map((m) => [m.k, m.h]), [['t:1:私', 3]]);
  // Phân trang.
  const trang = await soNho.keoSoNho(a, 'ja', '0', 1);
  assert.equal(trang.muc.length, 1);
  assert.equal(trang.conNua, true);
});

t('bản cũ hơn (máy offline gửi muộn) KHÔNG đè bản mới; gửi lại y hệt ⇒ bỏ qua', async () => {
  const r = await soNho.daySoNho(a, 'ja', [o('t:1:私', 1, '2026-11-29T09:00:00Z', 5), o('t:1:（お）名前', 1, '2026-11-29T10:00:00Z')], BG);
  assert.equal(r.daGhi, 0);
  assert.equal(r.boQua, 2);
  const m = (await soNho.keoSoNho(a, 'ja', '0')).muc.find((x) => x.k === 't:1:私')!;
  assert.deepEqual([m.h, m.s], [3, 1]);
});

t('gộp sổ khách khi đăng nhập: đẩy cả sổ trên máy, chỉ thẻ mới hơn thắng, không nhân đôi', async () => {
  await soNho.daySoNho(a, 'ja', [o('t:1:私', 5, '2026-11-29T11:30:00Z'), o('t:2:本', 1, '2026-11-29T08:00:00Z')], BG);
  const tat = (await soNho.keoSoNho(a, 'ja', '0')).muc;
  assert.equal(tat.length, 3);
  assert.equal(tat.find((x) => x.k === 't:1:私')!.h, 5);
  assert.equal(await prisma.ctlSoTuMuc.count({ where: { userId: a, loai: 'nho' } }), 4);
});

t('sổ tay /so-tu KHÔNG thấy thẻ sổ nhớ (kéo, trạng thái, trần dòng); người khác không thấy sổ của ta', async () => {
  await soTu.day(a, [{ loai: 'ngay', khoa: '2026-11-29', capNhat: '2026-11-29T10:00:00Z' }], BG);
  const k = await soTu.keo(a, '0');
  assert.deepEqual(k.muc.map((m) => m.loai), ['ngay']);
  const tt = await soTu.trangThai(a);
  assert.deepEqual([tt.soSo, tt.soThe, tt.soNgay], [0, 0, 1]);
  assert.equal(tt.moc, k.moc);
  assert.equal((await soNho.keoSoNho(b, 'ja', '0')).muc.length, 0);
  await assert.rejects(soNho.daySoNho(b, 'xx', []), /không hỗ trợ/);
  await assert.rejects(soNho.daySoNho(b, 'ja', 'x'), /mảng/);
  await assert.rejects(soNho.keoSoNho(b, 'ja', 'abc'), /mốc/);
});

t('xoá tài khoản: sổ nhớ biến mất', async () => {
  await quyen.anonymizeAccount(a);
  assert.equal(await prisma.ctlSoTuMuc.count({ where: { userId: a, loai: 'nho' } }), 0);
});
