import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { ROBOT_BI_CHAN, ROBOTS_DISALLOW, robotsRules } from './robotsRules';
import { khoaCongKhai, layMoiTrang, ngayThat } from './sitemapData';

test('robots: mọi nhóm user-agent cấm ĐÚNG cùng một danh sách', () => {
  for (const shop of [true, false]) {
    const rules = robotsRules(shop);
    assert.ok(Array.isArray(rules));
    assert.deepEqual(rules.map((r) => r.userAgent), ['*', ROBOT_BI_CHAN, 'Googlebot']);
    for (const r of rules) assert.deepEqual(r.disallow, r.userAgent === ROBOT_BI_CHAN ? '/' : ROBOTS_DISALLOW);
  }
  for (const d of ['/admin/', '/api/', '/messages', '/wallet', '/llm-key', '/checkout']) assert.ok(ROBOTS_DISALLOW.includes(d), d);
});

test('robots: danh sách chặn ở robots.txt và ở nginx là MỘT, và không dính người đọc thật', () => {
  const conf = readFileSync(new URL('../../../../nginx/nginx.conf', import.meta.url), 'utf8');
  const khoi = conf.match(/map \$http_user_agent \$robot_bi_chan \{[^}]*"~\*\(([^)]+)\)" 1;/);
  assert.ok(khoi, 'nginx.conf thiếu map $robot_bi_chan');
  assert.deepEqual(khoi[1].split('|'), ROBOT_BI_CHAN);
  const re = new RegExp(khoi[1], 'i');
  for (const ua of [
    'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)', 'Mozilla/5.0 (compatible; bingbot/2.0)',
    'Mozilla/5.0 (Macintosh) Applebot/0.1', 'facebookexternalhit/1.1', 'Twitterbot/1.0', 'ChatGPT-User/1.0', 'OAI-SearchBot/1.0', 'PerplexityBot/1.0',
    'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',
    'Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Zalo',
  ]) assert.ok(!re.test(ua), ua);
  assert.ok(re.test('Mozilla/5.0 (compatible; Amazonbot/0.1; +https://developer.amazon.com/support/amazonbot)'));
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
