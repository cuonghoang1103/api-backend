import assert from 'node:assert/strict';
import test from 'node:test';
import { ROBOTS_DISALLOW, robotsRules } from './robotsRules';
import { khoaCongKhai, layMoiTrang, ngayThat } from './sitemapData';

test('robots: mọi nhóm user-agent cấm ĐÚNG cùng một danh sách', () => {
  for (const shop of [true, false]) {
    const rules = robotsRules(shop);
    assert.ok(Array.isArray(rules));
    assert.deepEqual(rules.map((r) => r.userAgent), ['*', 'Googlebot']);
    for (const r of rules) assert.deepEqual(r.disallow, ROBOTS_DISALLOW);
  }
  for (const d of ['/admin/', '/api/', '/messages', '/wallet', '/llm-key', '/checkout']) assert.ok(ROBOTS_DISALLOW.includes(d), d);
});

test('robots: /shop/ chỉ được mời khi cửa hàng bật', () => {
  const googlebot = (shop: boolean) => (robotsRules(shop) as Array<{ userAgent?: unknown; allow?: unknown }>).find((r) => r.userAgent === 'Googlebot');
  assert.deepEqual(googlebot(true)?.allow, ['/', '/shop/']);
  assert.deepEqual(googlebot(false)?.allow, ['/']);
});

test('ngayThat: lấy ngày đầu tiên hợp lệ, không có thì undefined — không bao giờ bịa giờ hiện tại', () => {
  assert.equal(ngayThat(null, '', 'hỏng', '2026-07-18T00:00:00Z')?.toISOString(), '2026-07-18T00:00:00.000Z');
  assert.equal(ngayThat(undefined, null, ''), undefined);
});

test('layMoiTrang: 97 khoá, API ép 12 mỗi trang ⇒ vẫn đủ 97', async () => {
  const tatCa = Array.from({ length: 97 }, (_, i) => i);
  const goi: number[] = [];
  const ra = await layMoiTrang(async (t) => {
    goi.push(t);
    return { data: tatCa.slice((t - 1) * 12, t * 12), totalPages: 9 };
  });
  assert.deepEqual(ra, tatCa);
  assert.equal(goi.length, 9);
});

test('layMoiTrang: trang đầu hỏng ⇒ rỗng; trang giữa hỏng ⇒ chỉ thiếu trang đó', async () => {
  assert.deepEqual(await layMoiTrang(async () => null), []);
  assert.deepEqual(await layMoiTrang(async (t) => (t === 2 ? null : { data: [t], totalPages: 3 })), [1, 3]);
});

test('khoaCongKhai: loại khoá riêng admin, sắp ra mắt, chưa xuất bản, slug trùng', () => {
  const ra = khoaCongKhai([
    { slug: 'a', status: 'PUBLISHED', isPublished: true },
    { slug: 'a', status: 'PUBLISHED', isPublished: true },
    { slug: 'rieng', status: 'ADMIN_ONLY', isPublished: true },
    { slug: 'sap', status: 'COMING_SOON', isPublished: true },
    { slug: 'nhap', isPublished: false },
    { status: 'PUBLISHED' },
    { slug: 'b' },
  ]);
  assert.deepEqual(ra.map((c) => c.slug), ['a', 'b']);
});
