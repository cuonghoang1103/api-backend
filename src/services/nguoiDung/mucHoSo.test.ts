/** npx tsx --test src/services/nguoiDung/mucHoSo.test.ts */
import assert from 'node:assert/strict';
import { it } from 'node:test';
import { batHieuUng, tinhMuc } from './mucHoSo.js';

const luc = new Date('2026-12-23T10:00:00Z'), con = new Date('2027-01-01'), het = new Date('2026-12-01');
it('mức theo vai trò rồi tới gói; hết hạn và người thường không có gì', () => {
  const m = (o: Parameters<typeof tinhMuc>[0]) => tinhMuc(o, luc);
  assert.deepEqual(m({}), {});
  assert.deepEqual(m({ isPro: true, proExpiresAt: con }), { muc: 'pro' });
  assert.deepEqual(m({ isPro: true, proExpiresAt: null }), { muc: 'vinh-vien' });
  assert.deepEqual(m({ isPro: true, proExpiresAt: het }), {});
  assert.deepEqual(m({ isPro: false, proExpiresAt: null }), {});
  assert.deepEqual(m({ vaiTro: ['ROLE_ADMIN'], isPro: true, proExpiresAt: null }), { muc: 'quan-tri' });
  assert.deepEqual(m({ vaiTro: ['ROLE_USER', 'INSTRUCTOR'], isPro: true, proExpiresAt: con }), { muc: 'giang-vien' });
  assert.deepEqual(m({ vaiTro: ['ROLE_USER'] }), {});
});
it('tắt hiệu ứng chỉ thêm cờ, không mất mức; không lộ hạn gói', () => {
  assert.deepEqual(tinhMuc({ isPro: true, proExpiresAt: con, hieuUng: false }, luc), { muc: 'pro', tinh: true });
  assert.deepEqual(tinhMuc({ hieuUng: false }, luc), {});
  assert.equal(batHieuUng(null), true); assert.equal(batHieuUng({ ui: {} }), true); assert.equal(batHieuUng({ ui: { hieuUngTen: false } }), false);
});
