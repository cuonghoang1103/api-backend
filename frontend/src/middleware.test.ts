import assert from 'node:assert/strict';
import { it } from 'node:test';
import { NextRequest } from 'next/server';
import { config, middleware } from './middleware';

const di = async (cookie?: string) => {
  const r = await middleware(new NextRequest('https://cuongthai.com/my-courses', { headers: cookie ? { cookie } : {} }));
  return r.headers.get('location');
};

it('/my-courses: khách ⇒ /login?callbackUrl=/my-courses ngay ở middleware', async () => {
  assert.ok(config.matcher.includes('/my-courses'));
  assert.equal(await di(), 'https://cuongthai.com/login?callbackUrl=%2Fmy-courses');
  assert.equal(await di('locale=vi; backend_token='), 'https://cuongthai.com/login?callbackUrl=%2Fmy-courses');
});

it('/my-courses: còn cookie phiên nào ⇒ cho qua (JWT hết hạn để client tự làm mới)', async () => {
  for (const c of ['backend_token=abc', 'locale=vi; __Secure-authjs.session-token=x', 'authjs.session-token.0=x', 'next-auth.session-token=x']) {
    assert.equal(await di(c), null, c);
  }
});
