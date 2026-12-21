import assert from 'node:assert/strict';
import test from 'node:test';
import { chonNgonNgu } from './ngonNguChung';

test('lựa chọn riêng thắng; chưa chọn thì theo cookie chung; không có gì thì tiếng Anh như cả web', () => {
  assert.equal(chonNgonNgu('VI', 'locale=en'), 'vi');
  assert.equal(chonNgonNgu('EN', 'locale=vi'), 'en');
  assert.equal(chonNgonNgu(null, 'a=1; locale=vi; b=2'), 'vi');
  assert.equal(chonNgonNgu(null, 'locale=en'), 'en');
  assert.equal(chonNgonNgu('hỏng', ''), 'en');
  assert.equal(chonNgonNgu(null, 'xlocale=vi'), 'en');
});
