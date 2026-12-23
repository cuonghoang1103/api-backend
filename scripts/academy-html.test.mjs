/** HTML máy chủ của /academy, sơ đồ môn và chân trang (24/12/2026): đủ chữ + link thấy được, hydrate không lệch, lỗi API thì như cũ. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { canFe, datDuong, goiMayChu, goiTrang, goiTrinhDuyet } from './lib/codelab-dung-thu.mjs';

const mc = await goiMayChu();
const mayChu = await goiTrang();

const KY = Array.from({ length: 9 }, (_, i) => ({ id: 20 + i, name: i === 5 ? 'Kỳ 6 — Thực tập' : `Kỳ ${i + 1}`, code: `KY${i + 1}`, ordinal: i + 1, description: null, isActive: true, createdAt: 'x' }));
const MA = ['PRF192', 'PRO192', 'CSD201', 'SDN302', 'SWP391', 'AAA101', 'BBB102'];
const mon = (k) => MA.map((ma, i) => ({
  id: k * 100 + i, slug: `${ma.toLowerCase()}-${k}`, title: `${ma} subject|||Môn ${ma}`, courseCode: k === 20 ? ma : `${ma}K${k}`, thumbnailUrl: null, totalLessons: i * 3 + 1, isFree: true,
  semesterId: k, level: i % 2 ? 'BEGINNER' : 'INTERMEDIATE', price: 0, totalStudents: 0,
  shortDescription: `Ngắn ${ma}`, description: `MÔ TẢ DÀI ${ma} `.repeat(50) + (i === 6 ? 'Lessons are not written yet' : ''),
}));
const traLoi = (u) => {
  if (u.includes('academy/semesters')) return KY;
  const k = /courses\/semester\/(\d+)/.exec(u);
  return k ? mon(Number(k[1])) : null;
};
const datMang = (t, { ma = 200, hong = null, cookie = '' } = {}) => {
  const that = globalThis.fetch; const goi = [];
  globalThis.__yeuCau = { cookie, headers: {} };
  globalThis.fetch = async (u, o) => { goi.push([u, o]); const m = hong && u.includes(hong) ? 503 : ma; return new Response(JSON.stringify(m === 200 ? { data: traLoi(u) } : {}), { status: m }); };
  t.after(() => { globalThis.fetch = that; delete globalThis.__yeuCau; });
  return goi;
};
const chu = (h) => h.replace(/<!--[\s\S]*?-->/g, '').replace(/<\/?[a-z][^>]*>/gi, ' ').replace(/\s+/g, ' ').trim();

test('gói máy chủ: đủ 9 kỳ, bỏ mô tả dài, không cookie; lỗi một kỳ hoặc đã đăng nhập ⇒ trang tự tải như cũ', async (t) => {
  const goi = datMang(t);
  const san = await mayChu.layAcademy();
  assert.equal(san.queries.length, 10);
  assert.ok(!JSON.stringify(san).includes('MÔ TẢ DÀI'));
  assert.ok(san.queries.every((q) => q.state.dataUpdatedAt === 1), 'phải đánh dấu cũ để trình duyệt tải bản đủ');
  for (const [, o] of goi) { assert.equal(o.next.revalidate, 300); assert.ok(!Object.keys(o.headers).some((k) => /cookie/i.test(k))); }
  datMang(t, { hong: 'semester/24' }); assert.equal(await mayChu.layAcademy(), undefined);
  datMang(t, { ma: 500 }); assert.equal(await mayChu.layAcademy(), undefined);
  const g = datMang(t, { cookie: 'backend_token=x' }); assert.equal(await mayChu.layAcademy(), undefined); assert.equal(g.length, 0);
});

test('/academy và sơ đồ môn: h1, chữ, mục "All subjects" có link tới MỌI môn; không khối link ẩn', async (t) => {
  datMang(t); const san = await mayChu.layAcademy();
  for (const [loai, pathname, search] of [['academy', '/academy', ''], ['so-do', '/academy/so-do-mon-hoc', ''], ['so-do', '/academy/so-do-mon-hoc', 'faculty=it&major=se&combo=react-nodejs']]) {
    const html = mc.ve(loai, san, { pathname, search });
    assert.equal(html.match(/<h1[\s>]/g)?.length, 1, loai);
    assert.ok(chu(html).length > 2000, `${loai}: ${chu(html).length}`);
    const muc = /<details[\s\S]*?<\/details>/.exec(html)?.[0] ?? '';
    assert.match(chu(muc), /^All subjects by term \(63\)/);
    for (const k of KY) for (const m of mon(k.id)) assert.ok(muc.includes(`href="/courses/${m.slug}"`), m.slug);
    assert.ok(!/<(ul|nav|section)[^>]* hidden=""/.test(html));
  }
});

test('chân trang dựng ở máy chủ: có link thật tới /courses, /academy, /about; trang ứng dụng thì không', () => {
  const html = mc.ve('chan-trang', null, { pathname: '/courses/docker' });
  for (const h of ['/courses', '/academy', '/code-lab', '/about']) assert.ok(html.includes(`href="${h}"`), h);
  assert.equal(mc.ve('chan-trang', null, { pathname: '/feed' }), '');
});

test('hydrate trong jsdom: không lệch HTML, kể cả khách đã chọn ngành và trang 404 viết lại đường', async (t) => {
  datMang(t); const san = await mayChu.layAcademy();
  const { JSDOM, VirtualConsole } = canFe('jsdom'); const ma = await goiTrinhDuyet();
  const NGANH = { 'cuong-academy-profile-v1': JSON.stringify({ isStudent: true, faculty: 'it', major: 'se', combo: 'react-nodejs', chosenAt: '2026-01-01T00:00:00Z' }) };
  const ca = [
    { ten: 'khách mới', loai: 'academy', banDau: san, duong: { pathname: '/academy' } },
    { ten: 'khách đã chọn ngành', loai: 'academy', banDau: san, duong: { pathname: '/academy' }, nho: NGANH },
    { ten: 'không có gói máy chủ', loai: 'academy', banDau: undefined, duong: { pathname: '/academy' } },
    { ten: 'API hỏng sau khi trang đã có chữ', loai: 'academy', banDau: san, duong: { pathname: '/academy' }, hong: true },
    { ten: 'sơ đồ môn', loai: 'so-do', banDau: san, duong: { pathname: '/academy/so-do-mon-hoc', search: 'faculty=it&major=se&combo=react-nodejs' } },
    { ten: 'chân trang', loai: 'chan-trang', duong: { pathname: '/academy' } },
    { ten: 'chân trang ở trang 404', loai: 'chan-trang', duong: { pathname: '/khong-tim-thay/khoa-hoc' }, duongTrinhDuyet: { pathname: '/courses/khong-co' } },
  ];
  for (const c of ca) {
    await t.test(c.ten, async (tt) => {
      const loi = []; const vc = new VirtualConsole();
      vc.on('error', (...a) => { const s = a.map(String).join(' '); if (/hydrat|did not match|server HTML|server rendered/i.test(s)) loi.push(s); });
      const w = new JSDOM(`<!doctype html><html class="ui-v2"><body><div id="goc">${mc.ve(c.loai, c.banDau, c.duong)}</div></body></html>`, { url: `https://cuongthai.com${(c.duongTrinhDuyet ?? c.duong).pathname}`, runScripts: 'outside-only', pretendToBeVisual: true, virtualConsole: vc }).window;
      tt.after(() => w.close()); // không đóng thì đồng hồ của jsdom giữ tiến trình sống mãi
      w.matchMedia ??= () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
      for (const x of ['scrollTo', 'scrollBy', 'scrollIntoView']) w.Element.prototype[x] = () => {}; // jsdom không có
      for (const x of ['ResizeObserver', 'IntersectionObserver']) w[x] ??= class { observe() {} unobserve() {} disconnect() {} };
      for (const [k, v] of Object.entries(c.nho ?? {})) w.localStorage.setItem(k, v);
      datDuong(c.duongTrinhDuyet ?? c.duong, w);
      w.__api = async (_pt, u) => { const d = c.hong ? null : traLoi(u); if (!d) throw Object.assign(new Error('503'), { response: { status: 503 } }); return { data: { success: true, data: w.JSON.parse(JSON.stringify(d)) } }; };
      w.eval(ma); w.__gan(c.loai, c.banDau && w.JSON.parse(JSON.stringify(c.banDau)), loi);
      const g = w.document.getElementById('goc');
      // Chờ theo điều kiện (tối đa 20 giây), không theo giờ cố định: máy bận thì 400 ms chưa vẽ xong.
      const xong = () => (c.loai === 'chan-trang' ? g.querySelector('footer a[href="/courses"]') : g.querySelectorAll('h1').length === 1 && !g.querySelector('[data-ac-cho]') && g.querySelectorAll('details a[href^="/courses/"]').length === 63);
      await new Promise((r) => setTimeout(r, 400));
      for (let i = 0; i < 200 && !xong(); i++) await new Promise((r) => setTimeout(r, 100));
      assert.deepEqual(loi, []);
      if (c.loai === 'chan-trang') assert.ok(g.querySelector('footer a[href="/courses"]'));
      else {
        assert.equal(g.querySelectorAll('h1').length, 1);
        assert.equal(g.querySelectorAll('details a[href^="/courses/"]').length, 63);
        assert.equal(g.querySelector('[data-ac-cho]'), null, 'trang phải mở kín sau khi chạy');
      }
    });
  }
});
