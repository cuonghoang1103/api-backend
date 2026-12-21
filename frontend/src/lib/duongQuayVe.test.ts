import assert from 'node:assert/strict';
import { it } from 'node:test';
import { duongNoiBo, duongQuayVe, kemQuayVe } from './duongQuayVe';

it('nhận đường nội bộ, giữ query', () => {
  assert.equal(duongNoiBo('/my-courses'), '/my-courses');
  assert.equal(duongNoiBo('/courses/a/learn?lessonId=1'), '/courses/a/learn?lessonId=1');
});
it('chặn mọi đường ra ngoài', () => {
  for (const x of ['https://evil.com', '//evil.com', '/\\evil.com', '/\\/evil.com', '/.//evil.com', '/a/..//evil.com', '/\t/evil.com', 'javascript:alert(1)', 'evil.com', '', null]) {
    assert.equal(duongNoiBo(x), null, String(x));
  }
});
it('không quay về chính vòng đăng nhập', () => {
  for (const x of ['/login', '/login?callbackUrl=/a', '/oauth-callback', '/register']) assert.equal(duongNoiBo(x), null);
});
it('đọc callbackUrl trước, redirect sau; ghép lại đúng mã hoá', () => {
  assert.equal(duongQuayVe(new URLSearchParams('callbackUrl=//evil.com&redirect=/feed')), '/feed');
  assert.equal(kemQuayVe('/login', '/a?b=1'), '/login?callbackUrl=%2Fa%3Fb%3D1');
  assert.equal(kemQuayVe('/login', null), '/login');
});
