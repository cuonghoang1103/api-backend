/** Middleware cho /code-lab (24/12/2026). Từ gốc repo: npx tsx --tsconfig frontend/tsconfig.json --test frontend/src/middleware.codelab.test.ts */
import assert from 'node:assert/strict';
import test from 'node:test';
import { NextRequest } from 'next/server';
import { getMiddlewareMatchers } from 'next/dist/build/analysis/get-page-static-info';
import { config, middleware } from './middleware';
import { DUONG_KHONG_CO } from './lib/khoaTonTai';

const goc = 'https://cuongthai.com';

test('/code-lab: không có ⇒ 404 thật; lỗi máy chủ hoặc đã đăng nhập ⇒ cho qua; sai môn ⇒ 308 giữ truy vấn', async (t) => {
  const that = globalThis.fetch; t.after(() => { globalThis.fetch = that; });
  let soLan = 0;
  const di = async (duong: string, ma: number, than: unknown = {}, cookie = '') => {
    globalThis.fetch = (async () => { soLan++; return new Response(JSON.stringify(than), { status: ma }); }) as typeof fetch;
    return middleware(new NextRequest(`${goc}${duong}`, { headers: { cookie } }));
  };
  for (const d of ['/code-lab/mon-khong-co-that', '/code-lab/python/khong-co-that-123']) {
    assert.equal((await di(d, 404)).headers.get('x-middleware-rewrite'), goc + DUONG_KHONG_CO, d);
    for (const ma of [429, 500, 503]) assert.equal((await di(d, ma)).headers.get('x-middleware-next'), '1', `${d} ${ma}`);
    soLan = 0;
    assert.equal((await di(d, 404, {}, 'backend_token=x')).headers.get('x-middleware-next'), '1');
    assert.equal(soLan, 0, 'đã đăng nhập thì không hỏi thừa');
  }
  soLan = 0;
  assert.equal((await di('/code-lab/phong-van', 404)).headers.get('x-middleware-next'), '1');
  assert.equal(soLan, 0);
  const sai = await di('/code-lab/sai-mon/bai-that?bai=1.1&khoa=c', 200, { data: { track: { slug: 'c' } } });
  assert.equal(sai.status, 308);
  assert.equal(sai.headers.get('location'), `${goc}/code-lab/c/bai-that?bai=1.1&khoa=c`);
  assert.equal((await di('/code-lab/c/bai-that', 200, { data: { track: { slug: 'c' } } })).headers.get('x-middleware-next'), '1');
});

test('matcher (biên dịch bằng hàm của Next): khớp môn + bài, bỏ qua ảnh xem trước và điều hướng trong app', () => {
  const m = getMiddlewareMatchers(config.matcher as never, {} as never).filter((x: { originalSource: string }) => x.originalSource.startsWith('/code-lab/'));
  assert.equal(m.length, 2);
  const khop = (d: string) => m.some((x: { regexp: string }) => new RegExp(x.regexp).test(d));
  for (const d of ['/code-lab/python', '/code-lab/c/anagram-checker', '/code-lab/khong-co']) assert.ok(khop(d), d);
  for (const d of ['/code-lab', '/code-lab/c/anagram/opengraph-image', '/api/v1/code-lab/tracks/c']) assert.ok(!khop(d), d);
  for (const x of m) assert.deepEqual(x.missing, [{ type: 'header', key: 'rsc' }]);
});
