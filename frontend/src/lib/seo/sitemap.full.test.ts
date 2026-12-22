/**
 * Chạy TRỌN hàm app/sitemap.ts với fetch giả. Cần alias "@/" của frontend nên không nằm trong `npm test`:
 *   npx tsx --tsconfig frontend/tsconfig.json --test frontend/src/lib/seo/sitemap.full.test.ts
 */
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import sitemap from '@/app/sitemap';

const that = globalThis.fetch;
const goi: string[] = [];
const khoa = (tien: string, n: number) => Array.from({ length: n }, (_, i) => ({ slug: `${tien}-${i}`, status: 'PUBLISHED', isPublished: true, updatedAt: '2026-12-21T19:05:00Z' }));

/** Bắt chước API thật: `size` mới có tác dụng, `limit` bị lờ đi (mặc định 12). */
function trang(ds: unknown[], u: URL) {
  const size = Number(u.searchParams.get('size') ?? 12), page = Number(u.searchParams.get('page') ?? 1);
  return { success: true, data: ds.slice((page - 1) * size, page * size), pagination: { total: ds.length, totalPages: Math.ceil(ds.length / size) } };
}

before(() => {
  globalThis.fetch = (async (input: string) => {
    const u = new URL(String(input));
    goi.push(u.pathname + u.search);
    const p = u.pathname.replace('/api/v1', '');
    const ra = p === '/courses' ? trang(u.searchParams.get('academy') ? khoa('fpt', 130) : [...khoa('khoa', 137), { slug: 'nang-cap-ban-than', status: 'ADMIN_ONLY', isPublished: false }], u)
      : p === '/projects' ? trang(khoa('du-an', 42), u)
      : p === '/tech-trends/articles' ? { data: [{ slug: 'bai-1', publishedAt: '2026-07-30T06:47:00Z', updatedAt: '2026-12-21T00:00:00Z' }] }
      : p === '/tu-dien-lenh/slugs' ? { data: { lenh: ['ls'], nhom: ['tep'] } }
      : null;
    return new Response(JSON.stringify(ra), { status: ra ? 200 : 404 });
  }) as typeof fetch;
});
after(() => { globalThis.fetch = that; });

test('đủ khoá công khai + dự án, không có khoá riêng admin, không lastmod bịa', async () => {
  const bat = Date.now();
  const ds = await sitemap();
  const url = ds.map((x) => x.url);
  const dem = (re: RegExp) => url.filter((u) => re.test(u)).length;
  assert.equal(dem(/\/courses\/khoa-/), 137);
  assert.equal(dem(/\/courses\/fpt-/), 0, 'môn Academy cố ý không nộp');
  assert.equal(dem(/\/projects\/du-an-/), 42);
  assert.ok(!url.some((u) => u.includes('nang-cap-ban-than')));
  assert.equal(new Set(url).size, url.length, 'URL trùng');

  const coNgay = ds.filter((x) => x.lastModified);
  assert.deepEqual(coNgay.map((x) => x.url), ['https://cuongthai.com/tech-trends/bai-1']);
  assert.equal(new Date(coNgay[0].lastModified!).toISOString(), '2026-07-30T06:47:00.000Z');
  for (const x of coNgay) assert.ok(new Date(x.lastModified!).getTime() < bat);
  assert.ok(goi.filter((g) => g.startsWith('/api/v1/courses')).every((g) => g.includes('gon=1')));
});
