import { test } from 'node:test';
import assert from 'node:assert/strict';
import { soNgayProThu, trangThai } from './proThu.ts';

test('Pro dùng thử CT Language: 15 ngày từ lúc kích hoạt, hết hạn không còn, env 0 = tắt', () => {
  delete process.env.CTL_PRO_THU_NGAY;
  assert.equal(soNgayProThu(), 15);
  const bd = new Date('2026-12-02T10:00:00Z');
  assert.deepEqual(trangThai(null, bd), { soNgay: 15, daNhan: false, conHan: false, batDau: null, hetHan: null, conNgay: 0 });
  const t1 = trangThai(bd, new Date('2026-12-03T10:00:00Z'));
  assert.equal(t1.conHan, true); assert.equal(t1.conNgay, 14); assert.equal(t1.hetHan, '2026-12-17T10:00:00.000Z');
  assert.equal(trangThai(bd, new Date('2026-12-17T10:00:01Z')).conHan, false);
  process.env.CTL_PRO_THU_NGAY = '0';
  assert.equal(soNgayProThu(), 0);
  assert.equal(trangThai(bd, new Date('2026-12-03T10:00:00Z')).conHan, false);
  process.env.CTL_PRO_THU_NGAY = '500';
  assert.equal(soNgayProThu(), 90);
  delete process.env.CTL_PRO_THU_NGAY;
});
