/**
 * Mức hồ sơ lấy từ CSDL thật (câu SQL viết tay) và bình luận phòng thi, bảng xếp hạng trả đúng mức, không lộ hạn gói.
 *   WORK_DB_TEST=1 npx tsx --test src/services/nguoiDung/mucHoSo.db.test.ts
 */
import '../../routes/work.ctw5b.testenv.js';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { after, before, describe, it } from 'node:test';
import { prisma } from '../../config/database.js';
import { getEnhancedPublicProfile } from '../follow.service.js';
import { ganMuc, layMuc } from './mucHoSo.js';

const tag = `muc${randomBytes(3).toString('hex')}`;
describe('mức hồ sơ từ CSDL', { skip: process.env.WORK_DB_TEST !== '1' }, () => {
  const id: Record<string, number> = {};
  before(async () => {
    const sau = new Date(Date.now() + 9e8), truoc = new Date(Date.now() - 9e8);
    const tao = async (k: string, d: object, vai?: string) => {
      const role = vai ? await prisma.role.upsert({ where: { name: vai }, update: {}, create: { name: vai } }) : null;
      const u = await prisma.user.create({ data: { username: `${tag}${k}`, email: `${tag}${k}@test.local`, ...d, ...(role ? { roles: { create: { roleId: role.id } } } : {}) } });
      id[k] = u.id;
    };
    await tao('thuong', {}); await tao('pro', { isPro: true, proExpiresAt: sau }); await tao('het', { isPro: true, proExpiresAt: truoc });
    await tao('vinh', { isPro: true, preferences: { ui: { hieuUngTen: false } } }); await tao('admin', { isPro: true }, 'ROLE_ADMIN');
  });
  after(async () => { await prisma.user.deleteMany({ where: { username: { startsWith: tag } } }); await prisma.$disconnect(); });

  it('đúng mức từng người, một câu truy vấn; danh sách rỗng và id lạ không lỗi', async () => {
    const m = await layMuc([...Object.values(id), id.pro, null, undefined, 2_000_000_000]);
    assert.deepEqual(m.get(id.pro), { muc: 'pro' }); assert.deepEqual(m.get(id.vinh), { muc: 'vinh-vien', tinh: true }); assert.deepEqual(m.get(id.admin), { muc: 'quan-tri' });
    assert.equal(m.has(id.thuong), false); assert.equal(m.has(id.het), false); assert.equal((await layMuc([])).size, 0);
  });
  it('gắn vào tác giả tại chỗ; hồ sơ công khai có mức, không có ngày hết hạn hay tuỳ chọn', async () => {
    const t: Array<{ id: number; muc?: string } | null> = [{ id: id.pro }, { id: id.thuong }, null]; await ganMuc(t);
    assert.deepEqual(t, [{ id: id.pro, muc: 'pro' }, { id: id.thuong }, null]);
    const p = await getEnhancedPublicProfile(id.vinh) as unknown as Record<string, unknown>;
    assert.equal(p.muc, 'vinh-vien'); assert.equal(p.tinh, true);
    for (const k of ['proExpiresAt', 'proSince', 'proSource', 'preferences']) assert.ok(!(k in p), k);
  });
});
