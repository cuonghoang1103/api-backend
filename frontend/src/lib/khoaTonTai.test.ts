import assert from 'node:assert/strict';
import test from 'node:test';
import { coCookiePhien, kiemKhoa, slugTrangKhoa, trangThaiTuMa } from './khoaTonTai';

const tra = (status: number) => (async () => new Response('{}', { status })) as unknown as typeof fetch;

test('chỉ 404 mới là "không có"; 5xx / 429 / quá giờ là "không rõ"', async () => {
  for (const [ma, kq] of [[200, 'co'], [404, 'khong-co'], [429, 'khong-ro'], [500, 'khong-ro'], [502, 'khong-ro'], [503, 'khong-ro']] as const) assert.equal(trangThaiTuMa(ma), kq);
  assert.equal(await kiemKhoa('hong', 'http://x', (async () => { throw new Error('ECONNREFUSED'); }) as unknown as typeof fetch), 'khong-ro');
});

test('khoá có: nhớ 5 phút; khoá không có: hỏi lại mỗi lần', async () => {
  assert.equal(await kiemKhoa('a', 'http://x', tra(200), 0), 'co');
  assert.equal(await kiemKhoa('a', 'http://x', tra(404), 60_000), 'co');
  assert.equal(await kiemKhoa('a', 'http://x', tra(404), 6 * 60_000), 'khong-co');
  assert.equal(await kiemKhoa('a', 'http://x', tra(200), 6 * 60_000 + 1), 'co');
});

test('chỉ xét đúng trang /courses/<slug>', () => {
  assert.equal(slugTrangKhoa('/courses/docker'), 'docker');
  for (const p of ['/courses', '/courses/docker/learn', '/courses/docker/opengraph-image', '/my-courses', '/courses/%E0%A4%A']) assert.equal(slugTrangKhoa(p), null, p);
});

test('coCookiePhien', () => {
  for (const c of ['backend_token=a', 'x=1; __Secure-authjs.session-token=a', 'authjs.session-token.0=a']) assert.ok(coCookiePhien(c), c);
  for (const c of ['', 'locale=vi', 'backend_token=', 'backend_token=; a=1']) assert.ok(!coCookiePhien(c), c);
});
