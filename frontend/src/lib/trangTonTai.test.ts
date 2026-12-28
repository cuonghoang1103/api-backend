/** Từ gốc repo: npx tsx --tsconfig frontend/tsconfig.json --test frontend/src/lib/trangTonTai.test.ts */
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { NextRequest } from 'next/server';
import { accumulateMetadata } from 'next/dist/lib/metadata/resolve-metadata';
import { getMiddlewareMatchers } from 'next/dist/build/analysis/get-page-static-info';
import { config, middleware } from '../middleware';
import { DUONG_KHONG_CO } from './khoaTonTai';
import { MIEN_404, NHO, cauHoiCho, kiemTrang } from './trangTonTai';

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../app');
/** Mọi thư mục có page.tsx dưới app/, dạng `blog/[slug]`. */
function trang(dir = APP, goc = '', khac = false): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((d) =>
    d.isDirectory() ? trang(path.join(dir, d.name), goc ? `${goc}/${d.name}` : d.name, khac) : khac ? (/^route\.ts$/.test(d.name) ? [goc] : /^(opengraph|twitter)-image\.(tsx|png|jpg)$/.test(d.name) ? [`${goc}/${d.name.split('.')[0]}`] : []) : /^page\.(tsx|ts|jsx)$/.test(d.name) ? [goc] : []);
}
const TRANG = trang().map((t) => t.replace(/\([^)]*\)\//g, ''));
const DONG = TRANG.filter((t) => t.includes('['));
const mienVi = (t: string) => Object.keys(MIEN_404).find((k) => (k.endsWith('/page') ? `${t}/page` === k : k.endsWith('/') ? `${t}/`.startsWith(k) : t === k || t.startsWith(`${k}/`)));
const BIA = 'khong-co-that-xyz';
/** Địa chỉ bịa cho một thư mục trang. Tiếng bịa để cả cây /language/<tiếng>/… cũng phải 404. */
const diaChiBia = (t: string) => `/${t.replace(/\[[^\]]+\]/g, BIA)}`;

const matchers = getMiddlewareMatchers(config.matcher as never, {} as never) as Array<{ regexp: string; missing?: unknown; originalSource: string }>;
const khop = (d: string) => matchers.some((x) => new RegExp(x.regexp).test(d));

test('MỌI trang động dưới app/: hoặc có luật 404 + có trong matcher, hoặc nằm trong danh sách miễn kèm lý do', () => {
  assert.ok(DONG.length > 100, `quét được ${DONG.length} trang`);
  const thieu = DONG.filter((t) => !mienVi(t) && (cauHoiCho(diaChiBia(t)) === null || !khop(diaChiBia(t))));
  assert.deepEqual(thieu, [], 'thêm vào LUAT + matcher, hoặc MIEN_404');
  const thua = Object.keys(MIEN_404).filter((k) => !DONG.some((t) => mienVi(t) === k || (k.endsWith('/page') ? `${t}/page` === k : `${t}/`.startsWith(k.replace(/\/?$/, '/')))));
  assert.deepEqual(thua, [], 'mục miễn không còn trang nào');
});

test('trang TĨNH không bao giờ bị hỏi', () => {
  // `(auth)`… đã bỏ ngoặc; trang tĩnh đứng cạnh đoạn động (blog/…, /language/app…) phải có tên trong `tinh`.
  for (const t of TRANG.filter((x) => x && !x.includes('['))) assert.equal(cauHoiCho(`/${t}`), null, t);
  for (const t of trang(APP, '', true).filter((x) => !x.includes('['))) assert.equal(cauHoiCho(`/${t}`), null, t); // route.ts, ảnh xem trước
  for (const t of ['/language/en', '/language/ja/ch', '/language/zh/vocab', '/exam/123', '/tech-trends/rss.xml', '/blog/a/opengraph-image', '/courses/docker']) assert.equal(cauHoiCho(t), null, t);
});

test('hỏi đúng tuyến backend; mã sai dạng thì khỏi hỏi', () => {
  const api = (d: string) => cauHoiCho(d);
  assert.deepEqual(api('/projects/labflow-ai/'), { api: 'projects/labflow-ai' });
  assert.deepEqual(api('/vi/courses/postgresql/giao-trinh/b-1'), { api: 'courses/postgresql/bai/b-1/giao-trinh?lang=vi' });
  assert.deepEqual(api('/courses/postgresql/giao-trinh/12'), { api: 'courses/postgresql/bai/12/giao-trinh?lang=en' });
  assert.deepEqual(api('/language/en/podcast/x'), { api: 'ctlanguage/podcast/en/x' });
  assert.deepEqual(api('/language/ko/vocab'), { api: 'my-language/ko' });
  assert.deepEqual(api('/academy/courses/fer202/learn'), { api: 'courses/fer202?gon=1' });
  assert.deepEqual(api('/repos/tag/ai'), { api: 'repos/tags', trong: 'ai' });
  assert.deepEqual(api('/roadmap/a%20b'), { api: 'roadmaps/a%20b' }); // giải mã rồi mã lại đúng một lần
  for (const d of ['/forum/abc', '/forum/0', '/repos/abc', '/code-lab/su-co/1x', '/exam/1abc']) assert.equal(api(d), 'khong-co', d);
  assert.equal(api('/blog/%E0%A4%A'), null, 'địa chỉ hỏng để Next tự xử lý');
  // Tuyến nào đếm lượt xem thì phải kèm dem=0; tuyến còn lại dựa vào UA "bot" (projects) hoặc không đếm.
  for (const d of ['/blog/a', '/tech-trends/a', '/exp-hub/a', '/code-lab/su-co/1']) assert.match((api(d) as { api: string }).api, /[?&]dem=0$/, d);
});

const tra = (ma: number, than: unknown = {}) => (async () => new Response(JSON.stringify(than), { status: ma })) as unknown as typeof fetch;
test('chỉ 404 mới là "không có"; 5xx, 429, quá giờ, JSON hỏng ⇒ "không rõ"; danh sách hỏng cũng vậy', async () => {
  const k = (c: Parameters<typeof kiemTrang>[0], goi: typeof fetch, luc = 0) => kiemTrang(c, 'http://b', 'http://n', {}, goi, luc);
  for (const ma of [400, 401, 403, 429, 500, 502, 503]) assert.equal(await k({ api: `x${ma}` }, tra(ma)), 'khong-ro', String(ma));
  assert.equal(await k({ api: 'rot' }, (async () => { throw new Error('ECONNREFUSED'); }) as unknown as typeof fetch), 'khong-ro');
  const ds = { data: [{ slug: 'ai' }, { slug: 'web' }] };
  assert.equal(await k({ api: 't', trong: 'ai' }, tra(200, ds)), 'co'); assert.equal(await k({ api: 't', trong: 'zz' }, tra(200, ds)), 'khong-co');
  for (const g of [tra(200, { data: [] }), tra(200, {}), tra(404), tra(500), (async () => new Response('<html>', { status: 200 })) as unknown as typeof fetch]) assert.equal(await k({ api: 't2', trong: 'zz' }, g), 'khong-ro', 'danh sách hỏng ≠ mục không có');
  let url = ''; let ua = ''; await kiemTrang({ noiBo: 'loai=sach&ma=a' }, 'http://b', 'http://n', {}, (async (u: string, o: RequestInit) => { url = u; ua = (o.headers as Record<string, string>)['user-agent']!; return new Response('{}'); }) as unknown as typeof fetch);
  assert.equal(url, 'http://n/api/ton-tai?loai=sach&ma=a'); assert.match(ua, /bot/);
});

test('bộ nhớ: "có" 5 phút, "không có" 30 giây, lỗi không nhớ; hỏi cùng lúc thì gộp một; quá 800 ms thì cho qua', async () => {
  let soLan = 0; let ma = 200;
  const goi = (async () => { soLan++; await new Promise((x) => setTimeout(x, 5)); return new Response('{}', { status: ma }); }) as unknown as typeof fetch;
  const k = (api: string, luc: number, g = goi) => kiemTrang({ api }, 'http://nho', 'http://n', {}, g, luc);
  // Có: nhớ 5 phút, rồi hỏi lại.
  assert.equal(await k('co', 0), 'co'); ma = 404; assert.equal(await k('co', NHO.coMs - 1), 'co'); assert.equal(soLan, 1); assert.equal(await k('co', NHO.coMs + 1), 'khong-co'); assert.equal(soLan, 2);
  // Không có: 30 giây; bài vừa đăng thì tối đa 30 giây sau mở được.
  soLan = 0; assert.equal(await k('moi', 0), 'khong-co'); ma = 200; assert.equal(await k('moi', NHO.khongMs - 1), 'khong-co'); assert.equal(soLan, 1); assert.equal(await k('moi', NHO.khongMs + 1), 'co');
  // Lỗi: không nhớ gì, và không đè lên điều đang nhớ.
  soLan = 0; ma = 503; assert.equal(await k('loi', 0), 'khong-ro'); assert.equal(await k('loi', 1), 'khong-ro'); assert.equal(soLan, 2); ma = 200; assert.equal(await k('loi', 2), 'co');
  // 50 khách cùng lúc ⇒ một câu hỏi; xong thì lượt sau lại hỏi được.
  soLan = 0; ma = 503; assert.ok((await Promise.all(Array.from({ length: 50 }, () => k('gop', 0)))).every((x) => x === 'khong-ro')); assert.equal(soLan, 1); await k('gop', 1); assert.equal(soLan, 2);
  // Bot thử hơn 5.000 địa chỉ bịa: ngăn "không có" không phình, trang có thật vẫn còn trong bộ nhớ.
  const nhanh = (st: number) => (async () => { soLan++; return new Response('{}', { status: st }); }) as unknown as typeof fetch;
  await k('that', 0, nhanh(200)); for (let i = 0; i < NHO.toiDa + 10; i++) await k(`bia${i}`, 0, nhanh(404));
  soLan = 0; await k('that', 1, nhanh(200)); await k(`bia${NHO.toiDa}`, 1, nhanh(404)); assert.equal(soLan, 0); await k('bia0', 1, nhanh(404)); assert.equal(soLan, 1, 'mục cũ nhất đã bị đẩy ra');
  // API chậm 1 giây: khách đầu chờ 800 ms rồi qua, câu hỏi chạy nốt nên khách sau có ngay câu trả lời.
  const cham = (async () => { soLan++; await new Promise((x) => setTimeout(x, 1000)); return new Response('{}'); }) as unknown as typeof fetch;
  soLan = 0; assert.equal(await k('cham', 0, cham), 'khong-ro'); await new Promise((x) => setTimeout(x, 300)); assert.equal(await k('cham', 1, cham), 'co'); assert.equal(soLan, 1);
  // Máy chủ treo.
  const treo = ((_u: string, o: RequestInit) => new Promise((_x, loi) => o.signal!.addEventListener('abort', () => loi(o.signal!.reason)))) as unknown as typeof fetch;
  const giu = setInterval(() => {}, 100); // đồng hồ của AbortSignal.timeout không giữ tiến trình sống
  const dau = Date.now(); assert.equal(await k('treo', 0, treo), 'khong-ro'); const mat = Date.now() - dau; clearInterval(giu); assert.ok(mat >= NHO.choMs - 20 && mat < 2400, `${mat} ms`);
});

test('middleware: khách + 404 ⇒ trang 404 thật; backend lỗi ⇒ cho qua; đã đăng nhập ⇒ không hỏi', async (t) => {
  const that = globalThis.fetch; t.after(() => { globalThis.fetch = that; });
  let soLan = 0; const goc = 'https://cuongthai.com';
  const di = async (duong: string, ma: number, cookie = '') => {
    globalThis.fetch = (async () => { soLan++; return new Response('{"data":[{"slug":"co-that"}]}', { status: ma }); }) as typeof fetch;
    return middleware(new NextRequest(`${goc}${duong}`, { headers: { cookie } }));
  };
  for (const [i, t2] of DONG.filter((x) => !mienVi(x)).entries()) {
    const d = diaChiBia(t2).replaceAll(BIA, `${BIA}-${i}`); // vài trang hỏi cùng một API, mà "không có" thì nhớ 30 giây
    const saiDang = cauHoiCho(d) === 'khong-co';
    if (!saiDang) for (const ma of [429, 500, 503]) assert.equal((await di(d, ma)).headers.get('x-middleware-next'), '1', `${d} ${ma}`); // lỗi trước: 404 thì nhớ 30 giây
    assert.equal((await di(d, 404)).headers.get('x-middleware-rewrite'), t2 === 'repos/tag/[slug]' ? null : goc + DUONG_KHONG_CO, d);
    soLan = 0; assert.equal((await di(d, 404, 'backend_token=x')).headers.get('x-middleware-next'), '1', d); assert.equal(soLan, 0);
  }
  assert.equal((await di('/repos/tag/khong-co', 200)).headers.get('x-middleware-rewrite'), goc + DUONG_KHONG_CO);
  assert.equal((await di('/repos/tag/co-that', 200)).headers.get('x-middleware-next'), '1');
});

test('matcher mới: chỉ lượt tải trang (thiếu header rsc), không dính ảnh xem trước và API', () => {
  for (const d of ['/blog/a/opengraph-image', '/projects/a/twitter-image', '/api/v1/blog/posts', '/blog', '/roadmap', '/tech-trends/rss.xml', '/books/01.html']) assert.ok(!khop(d), d);
  for (const x of matchers.filter((y) => /:muc|giao-trinh|gop-y|:tieng|:loai|academy/.test(y.originalSource))) assert.deepEqual(x.missing, [{ type: 'header', key: 'rsc' }], x.originalSource);
});

test('trang 404: Next gộp metadata layout gốc + not-found ⇒ không còn thẻ `index, follow`; trang có thật giữ nguyên', async () => {
  const goc = { robots: { index: true, follow: true, googleBot: { index: true, follow: true } } };
  const gop = async (...ds: object[]) => (await accumulateMetadata(ds.map((d) => [d, null]) as never, { urlPathname: '/x', trailingSlash: false, isStandaloneMode: false } as never)).robots as { basic?: string } | null;
  assert.match(readFileSync(path.join(APP, 'not-found.tsx'), 'utf8'), /metadata: Metadata = \{[^}]*\n  robots: null,\n/); // import thẳng thì kéo theo tệp .css
  assert.equal(await gop(goc, { title: '404', robots: null }), null, 'chỉ còn đúng thẻ noindex do Next tự gắn cho mã 404');
  assert.equal((await gop(goc, { title: 'Trang thật' }))?.basic, 'index, follow');
});

test('/api/ton-tai: component AI có thật ⇒ 200, bịa ⇒ 404, hỏi sai ⇒ 400; đường trong catalog và câu hỏi của middleware khớp nhau', async () => {
  const { GET } = await import('../app/api/ton-tai/route'); const { TYPES, detailHref } = await import('./ai-templates/catalog'); const { getRecords } = await import('./ai-templates/data.server');
  const hoi = (q: string) => GET(new NextRequest(`http://x/api/ton-tai?${q}`)).status;
  let n = 0;
  for (const t of TYPES) for (const r of getRecords(t.slug)) {
    const c = cauHoiCho(detailHref(t.slug, r.path, r.category)); if (!c || c === 'khong-co' || !('noiBo' in c)) continue; // đường không đủ 3 đoạn thì middleware không xét
    if (n++ % 40 === 0) assert.equal(hoi(c.noiBo), 200, r.path);
  }
  assert.ok(n > 1000, `${n} component`);
  assert.equal(hoi('loai=ai-templates&ma=agents&nhom=x&ten=y'), 404); assert.equal(hoi('loai=ai-templates&ma=x&nhom=x&ten=y'), 404); assert.equal(hoi('loai=sach&ma=..%2Fx'), 404); assert.equal(hoi('loai=la'), 400);
});

test('địa chỉ bài viết có DẤU CHẤM cũng phải được hỏi (28/12/2026: /blog/x.php từng trả 200)', () => {
  // Mẫu `[^/.]+` bỏ qua mọi địa chỉ có dấu chấm ⇒ middleware không chạy ⇒ trang mỏng trả 200.
  for (const muc of ['blog', 'tech-trends']) for (const ma of ['abc.php', '.cau-hinh', 'a.b.c', 'bai-that-1.5']) {
    assert.ok(khop(`/${muc}/${ma}`), `/${muc}/${ma} phải vào middleware`);
    assert.ok(cauHoiCho(`/${muc}/${ma}`), `/${muc}/${ma} phải có câu hỏi`);
  }
  assert.equal(cauHoiCho('/tech-trends/rss.xml'), null, 'nguồn tin RSS là trang thật');
  assert.equal(cauHoiCho('/blog/opengraph-image-1a2b'), null);
});
