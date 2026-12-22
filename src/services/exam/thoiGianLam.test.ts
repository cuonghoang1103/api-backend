/** npx tsx --test src/services/exam/thoiGianLam.test.ts */
import assert from 'node:assert/strict';
import { it } from 'node:test';
import { thoiGianLamGiay } from './thoiGianLam.js';

const bd = new Date('2026-12-22T05:00:00Z');
const sau = (s: number) => new Date(bd.getTime() + s * 1000);

it('tính từ lúc bắt đầu lượt, tải lại trang không làm mất', () => {
  assert.equal(thoiGianLamGiay({ startedAt: bd, expiresAt: sau(3600) }, sau(27)), 27);
});
it('nộp sau hạn (máy ngủ, tự nộp trễ, AI chấm lâu) ⇒ chặn ở hạn giờ', () => {
  assert.equal(thoiGianLamGiay({ startedAt: bd, expiresAt: sau(3600) }, sau(9000)), 3600);
});
it('phòng không tính giờ (CuongMini, luyện) ⇒ không chặn', () => {
  assert.equal(thoiGianLamGiay({ startedAt: bd, expiresAt: null }, sau(9000)), 9000);
});
it('đồng hồ lệch ngược ⇒ không âm', () => {
  assert.equal(thoiGianLamGiay({ startedAt: bd }, sau(-5)), 0);
});
