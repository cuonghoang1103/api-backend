/** Chạy từ thư mục frontend (cần alias `@/`): npx tsx --test src/middleware.khoa.test.ts */
import assert from 'node:assert/strict';
import test from 'node:test';
import { NextRequest } from 'next/server';
import { getMiddlewareMatchers } from 'next/dist/build/analysis/get-page-static-info';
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
});

test('matcher biên dịch bằng CHÍNH hàm của Next: khớp trang khoá, không khớp trang con', () => {
  // Bản trước chỉ so chuỗi `source` nên xanh trong khi prod không bao giờ chạy: Next nối `(.json)?` sau `:slug`.
  const m = getMiddlewareMatchers(config.matcher as never, {} as never).find((x: { originalSource: string }) => x.originalSource.startsWith('/courses/'))!;
  const re = new RegExp(m.regexp);
  for (const d of ['/courses/redis', '/courses/khong-co-that', '/courses/java-core-chuyen-sau/']) assert.ok(re.test(d), d);
  for (const d of ['/courses', '/courses/redis/learn', '/api/v1/courses/redis']) assert.ok(!re.test(d), d);
});
