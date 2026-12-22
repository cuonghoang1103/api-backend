import assert from 'node:assert/strict';
import { it } from 'node:test';
import { buildCourseReceiptEmail, buildCourseRefundEmail } from '../services/email.service.js';
import { tieuDeVi } from './songNgu.js';

it('tieuDeVi', () => {
  assert.equal(tieuDeVi('0.1 — What Redis solves|||0.1 — Redis giải quyết gì'), '0.1 — Redis giải quyết gì');
  assert.equal(tieuDeVi('Docker|||'), 'Docker');
  assert.equal(tieuDeVi('Một thứ tiếng'), 'Một thứ tiếng');
  assert.equal(tieuDeVi(null), '');
});

it('thư biên nhận / hoàn tiền khoá: không in chuỗi song ngữ thô ở tiêu đề lẫn thân thư', () => {
  const chung = { orderCode: 'X1', courseTitle: 'Redis in depth|||Redis chuyên sâu' };
  for (const t of [
    buildCourseReceiptEmail({ ...chung, courseSlug: 'redis', amount: 1000, paidAt: new Date(0) }),
    buildCourseRefundEmail({ ...chung, refundAmount: 1000, originalAmount: 1000, reason: 'r', refundedAt: new Date(0) }),
  ]) {
    for (const s of [t.subject, t.html, t.text]) {
      assert.ok(s.includes('Redis chuyên sâu'));
      assert.ok(!s.includes('|||') && !s.includes('Redis in depth'));
    }
  }
});
