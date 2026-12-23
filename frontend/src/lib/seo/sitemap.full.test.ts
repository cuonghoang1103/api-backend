/**
 * Chạy TRỌN hàm kê trang + ba tuyến sitemap với fetch giả. Cần alias "@/" nên chạy với tsconfig của frontend:
 *   npx tsx --tsconfig frontend/tsconfig.json --test frontend/src/lib/seo/sitemap.full.test.ts
 */
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import sitemap from './sitemapTrang';
import { GET as mucLuc } from '@/app/sitemap.xml/route';
import { GET as tepTrang } from '@/app/sitemap-trang.xml/route';
import { GET as tepGiaoTrinh } from '@/app/sitemap-giao-trinh.xml/route';

const that = globalThis.fetch;
const goi: string[] = [];
let hong = false;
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
      : p === '/courses/giao-trinh/chi-muc' ? (hong ? null : { data: (u.searchParams.get('khoa') ?? '').split(',').flatMap((k) => [
          { khoa: k, slug: `${k}-bai`, ten: '1.1 — A & B|||1.1 — A', chuong: 'Chapter 1|||Chương 1', loai: 'VIDEO', mienPhi: true, ban: { en: { soChu: 1500, dangSoan: false }, vi: { soChu: 1500, dangSoan: false } } },
          { khoa: k, slug: `${k}-chi-vi`, ten: '1.2 — B', chuong: 'c', loai: 'VIDEO', mienPhi: true, ban: { en: { soChu: 10, dangSoan: false }, vi: { soChu: 2000, dangSoan: false } } },
          { khoa: k, slug: `${k}-ngan`, ten: 'x', chuong: 'c', loai: 'VIDEO', mienPhi: true, ban: { en: { soChu: 1499, dangSoan: false }, vi: { soChu: 1499, dangSoan: false } } }]) })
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

test('mục lục trỏ đúng hai tệp có tuyến thật; tệp trang giữ nguyên số URL và thoát ký tự', async () => {
  const xml = await mucLuc().text();
  assert.match(xml, /^<\?xml[^>]*\?>\n<sitemapindex /);
  assert.deepEqual([...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]), ['https://cuongthai.com/sitemap-trang.xml', 'https://cuongthai.com/sitemap-giao-trinh.xml']);
  const r = await tepTrang(); const than = await r.text();
  assert.match(r.headers.get('content-type')!, /xml/);
  assert.equal(than.match(/<loc>/g)!.length, (await sitemap()).length);
  assert.ok(!/&(?!amp;|lt;|gt;|quot;|apos;)/.test(than));
  assert.ok(!/\/code-lab\/[^<]+\/[^<]+<\/loc>/.test(than), 'chưa nộp bài Code Lab');
});

test('tệp giáo trình: chỉ bài đủ điều kiện của khoá đã soạn xong; backend hỏng ⇒ 503, không phải tệp rỗng', async () => {
  const xml = await (await tepGiaoTrinh()).text();
  const muc = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => ({
    url: /<loc>([^<]+)/.exec(m[1])![1], cap: Object.fromEntries([...m[1].matchAll(/hreflang="([^"]+)" href="([^"]+)"/g)].map((x) => [x[1], x[2]])),
  }));
  const theo = new Map(muc.map((m) => [m.url, m]));
  assert.ok(muc.length > 150); assert.equal(theo.size, muc.length);
  assert.ok(!xml.includes('-ngan<'));
  let doi = 0;
  for (const m of muc) {
    if (m.url.endsWith('-chi-vi')) { assert.match(m.url, /\.com\/vi\//); assert.deepEqual(m.cap, {}); continue; }
    // Trỏ qua lại: có chính mình, bản kia cũng nằm trong sitemap, và bản kia kê đúng cùng một bộ.
    assert.deepEqual(Object.keys(m.cap).sort(), ['en', 'vi', 'x-default']); assert.ok([m.cap.en, m.cap.vi].includes(m.url));
    assert.equal(m.cap['x-default'], m.cap.en); assert.equal(m.cap.vi, m.cap.en.replace('.com/', '.com/vi/'));
    for (const kia of [m.cap.en, m.cap.vi]) assert.deepEqual(theo.get(kia)?.cap, m.cap, kia);
    doi++;
  }
  assert.ok(doi > 100 && doi % 2 === 0);
  hong = true;
  try { const r = await tepGiaoTrinh(); assert.equal(r.status, 503); assert.ok(r.headers.get('retry-after')); } finally { hong = false; }
});
