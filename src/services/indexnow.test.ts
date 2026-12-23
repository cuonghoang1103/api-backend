/** IndexNow đọc được sitemap.xml dạng mục lục (24/12/2026) — trước chỉ rút <loc> của đúng một tệp. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { submitSitemapToIndexNow, urlTrongSitemap } from './indexnow.service.js';

const G = 'https://cuongthai.com';
test('chỉ lấy <loc> của site, bỏ ảnh', () => {
  assert.deepEqual(urlTrongSitemap(`<url><loc>${G}/a</loc><image:image><image:loc>${G}/x.png</image:loc></image:image></url><loc>https://khac.com/b</loc>`), [`${G}/a`]);
});

test('mục lục ⇒ mở từng tệp con, một tệp hỏng không làm hỏng cả lượt, không nộp chính địa chỉ tệp con', async (t) => {
  const that = globalThis.fetch; t.after(() => { globalThis.fetch = that; });
  let nop: string[] = [];
  globalThis.fetch = (async (u: string, o?: RequestInit) => {
    if (o?.method === 'POST') { nop = JSON.parse(String(o.body)).urlList; return new Response('', { status: 200 }); }
    if (u.endsWith('/sitemap.xml')) return new Response(`<sitemapindex xmlns="x"><sitemap><loc>${G}/sitemap-trang.xml</loc></sitemap><sitemap><loc>${G}/sitemap-giao-trinh.xml</loc></sitemap></sitemapindex>`);
    if (u.endsWith('/sitemap-trang.xml')) return new Response(`<urlset><url><loc>${G}/</loc></url><url><loc>${G}/courses</loc></url><url><loc>${G}/</loc></url></urlset>`);
    return new Response('', { status: 503 });
  }) as typeof fetch;
  const r = await submitSitemapToIndexNow();
  assert.equal(r.ok, true); assert.deepEqual(nop, [`${G}/`, `${G}/courses`]);
});
