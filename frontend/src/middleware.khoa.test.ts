/** Chạy từ thư mục frontend (cần alias `@/`): npx tsx --test src/middleware.khoa.test.ts */
import assert from 'node:assert/strict';
import test from 'node:test';
import { NextRequest } from 'next/server';
import { config, middleware } from './middleware';
import { DUONG_KHONG_CO } from './lib/khoaTonTai';

const tra = (status: number) => (async () => new Response('{}', { status })) as unknown as typeof fetch;

test('middleware: khoá không có ⇒ viết lại sang đường không tồn tại (404 thật); lỗi máy chủ hoặc đã đăng nhập ⇒ cho qua', async (t) => {
  const that = globalThis.fetch;
  t.after(() => { globalThis.fetch = that; });
  const di = async (duong: string, ma: number, cookie = '') => {
    globalThis.fetch = tra(ma);
    return (await middleware(new NextRequest(`https://cuongthai.com${duong}`, { headers: { cookie } }))).headers.get('x-middleware-rewrite');
  };
  assert.equal(await di('/courses/khong-co-that', 404), `https://cuongthai.com${DUONG_KHONG_CO}`);
  assert.equal(await di('/courses/khong-co-that', 503), null);
  assert.equal(await di('/courses/khong-co-that', 404, 'backend_token=x'), null);
  assert.equal(await di('/courses/co-that', 200), null);
  assert.ok(config.matcher.some((m) => typeof m === 'object' && m.source === '/courses/:slug'));
});
