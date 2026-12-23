import assert from 'node:assert/strict';
import test from 'node:test';
import { diaChiTheoNgon, duongGiaoTrinh, ngonBatBuoc } from './diaChiNgonNgu';

test('chỉ /vi/courses/<khoá>/giao-trinh/<bài> bắt buộc tiếng Việt', () => {
  assert.equal(ngonBatBuoc('/vi/courses/docker/giao-trinh/dk-1'), 'vi');
  for (const d of ['/courses/docker/giao-trinh/dk-1', '/vi', '/vi/', '/vi/courses/docker', '/vi/courses/docker/learn', '/video/x', '/', null, undefined]) assert.equal(ngonBatBuoc(d), null, String(d));
});

test('đổi địa chỉ hai chiều là khứ hồi; trang không có địa chỉ riêng ⇒ null (nút ngôn ngữ như cũ)', () => {
  const en = duongGiaoTrinh('docker', 'dk-1-2'); const vi = duongGiaoTrinh('docker', 'dk-1-2', 'vi');
  assert.deepEqual([en, vi], ['/courses/docker/giao-trinh/dk-1-2', '/vi/courses/docker/giao-trinh/dk-1-2']);
  for (const d of [en, vi, `${en}/`, `${vi}/`]) { assert.equal(diaChiTheoNgon(d, 'en'), en); assert.equal(diaChiTheoNgon(d, 'vi'), vi); }
  for (const d of ['/courses/docker', '/courses/docker/learn', '/courses', '/feed', '/courses/a/giao-trinh/b/c']) assert.equal(diaChiTheoNgon(d, 'vi'), null, d);
});
