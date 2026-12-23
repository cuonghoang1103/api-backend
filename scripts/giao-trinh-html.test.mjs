/** Trang giáo trình và mục "Đọc từng bài" (24/12/2026): canonical, tiêu đề, robots theo luật, dữ liệu có cấu trúc đúng thứ đang hiện. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { canFe, datDuong, goiMayChu, goiTrang, goiTrinhDuyet } from './lib/codelab-dung-thu.mjs';

const mc = await goiMayChu();
const { TrangGiaoTrinh, theGiaoTrinh, TrangGiaoTrinhVi, theGiaoTrinhVi } = await goiTrang();
const params = { slug: 'docker', bai: 'dk-1-2-image' };
const BAI = {
  id: 77, slug: 'dk-1-2-image', so: '1.2', ten: 'Images', tenPhu: 'what a layer is', videoGiay: 600, khoa: { slug: 'docker', ten: 'Docker' }, chuong: 'Chapter 1', xem: false,
  nenHocTruoc: [], dungLaiO: [], baiSau: null, coNoiDung: true, dangSoan: false, ngonNgu: 'en', moTa: '', khoaPhan: ['lenh'],
  lienTruoc: { slug: 'dk-1-1-a', ten: 'First' }, lienSau: { slug: 'dk-1-3-c', ten: 'Third' }, seo: { ten: '1.2 — Images|||1.2 — Image', chuong: 'Chapter 1|||Chương 1', loai: 'VIDEO', mienPhi: true, ban: { en: { soChu: 2000, dangSoan: false }, vi: { soChu: 2000, dangSoan: false } } },
  moDau: 'An <code>image</code> is a stack of read-only layers &amp; metadata.', lienTuong: null, hinh: null, noiLienTuong: null, chuyenThat: [], khaiNiem: [], nguon: [], cauHoi3: [], thucHanh: null,
  namDuoc: ['Layers are <b>shared</b> between images.', 'Order your COPY lines.'],
};
const dat = (t, ma, d, cookie = '') => {
  const that = globalThis.fetch; globalThis.__yeuCau = { cookie, headers: {} };
  globalThis.fetch = async () => { if (!ma) throw new Error('timeout'); return new Response(JSON.stringify({ data: d }), { status: ma }); };
  t.after(() => { globalThis.fetch = that; delete globalThis.__yeuCau; });
};

test('bài đủ điều kiện: index, canonical theo slug dù mở bằng số, tiêu đề tên bài + khoá + CuongThai', async (t) => {
  dat(t, 200, BAI);
  for (const bai of ['dk-1-2-image', '77']) {
    const m = await theGiaoTrinh({ params: { ...params, bai } });
    assert.equal(m.alternates.canonical, 'https://cuongthai.com/courses/docker/giao-trinh/dk-1-2-image');
    assert.equal(m.title.absolute, 'Images: what a layer is · Docker | CuongThai');
    assert.equal(m.description, 'An image is a stack of read-only layers & metadata.');
    assert.deepEqual(m.robots, { index: true, follow: true });
  }
});

test('không đủ điều kiện ⇒ noindex nhưng vẫn follow; 404 ⇒ noindex; lỗi tạm ⇒ KHÔNG noindex; canonical không bao giờ là /courses', async (t) => {
  for (const sua of [{ seo: { ...BAI.seo, ban: { en: { soChu: 900, dangSoan: false } } } }, { seo: { ...BAI.seo, ban: { vi: BAI.seo.ban.vi } } }, { seo: { ...BAI.seo, mienPhi: false } }, { seo: { ...BAI.seo, loai: 'QUIZ' } }, { seo: { ...BAI.seo, ban: { en: { soChu: 2000, dangSoan: true } } } }, { khoa: { slug: 'khoa-chua-xong', ten: 'X' } }, { seo: undefined }]) {
    dat(t, 200, { ...BAI, ...sua }); assert.deepEqual((await theGiaoTrinh({ params })).robots, { index: false, follow: true }, JSON.stringify(sua));
  }
  dat(t, 404, null); let m = await theGiaoTrinh({ params });
  assert.deepEqual(m.robots, { index: false, follow: false }); await assert.rejects(() => TrangGiaoTrinh({ params }), /NEXT_NOT_FOUND/);
  for (const ma of [0, 500, 503]) { dat(t, ma, null); m = await theGiaoTrinh({ params }); assert.equal(m.robots, undefined, String(ma)); assert.match(m.alternates.canonical, /\/giao-trinh\/dk-1-2-image$/); await TrangGiaoTrinh({ params }); }
});

test('HTML: một h1, link khoá + bài trước + bài sau; dữ liệu có cấu trúc chỉ nói thứ đang hiện', async (t) => {
  const html = mc.ve('giao-trinh', { d: BAI, ngon: 'en', diaChi: 'en' }, { pathname: '/courses/docker/giao-trinh/dk-1-2-image' });
  assert.equal(html.match(/<h1[\s>]/g)?.length, 1);
  for (const h of ['/courses/docker', '/courses/docker/giao-trinh/dk-1-1-a', '/courses/docker/giao-trinh/dk-1-3-c']) assert.ok(html.includes(`href="${h}"`), h);
  assert.match(html, /Sign in to run/); // khách thấy đúng thứ Google thấy, kể cả lời mời đăng nhập
  dat(t, 200, BAI);
  const el = await TrangGiaoTrinh({ params });
  const ld = JSON.parse(el.props.children[0].props.dangerouslySetInnerHTML.__html);
  assert.equal(ld['@type'], 'LearningResource'); assert.equal(ld.isPartOf['@type'], 'Course'); assert.equal(ld.inLanguage, 'en');
  const chu = html.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&');
  for (const c of [ld.description, ...ld.teaches, ld.isPartOf.name === 'Docker' ? 'Images' : '']) assert.ok(chu.includes(c), c);
});

test('trang khoá: "Đọc từng bài (N)" là mục mở được, link thật tới từng bài', () => {
  const bai = Array.from({ length: 30 }, (_, i) => ({ slug: `dk-${i}`, ten: `Lesson ${i}|||Bài ${i}`, chuong: `Chapter ${i % 3}|||Chương ${i % 3}`, en: true, vi: i > 0 }));
  const html = mc.ve('doc-tung-bai', { khoa: 'docker', bai }, { pathname: '/courses/docker' });
  assert.match(html, /^<details[\s\S]*Read lesson by lesson \(30\)/);
  for (const b of bai) assert.ok(html.includes(`href="/courses/docker/giao-trinh/${b.slug}"`));
  assert.equal(mc.ve('doc-tung-bai', { khoa: 'docker', bai: [] }, { pathname: '/x' }), '');
});

// ─── Địa chỉ tiếng Việt ───
const VI = { ...BAI, ten: 'Image', tenPhu: 'lớp là gì', ngonNgu: 'vi', khoa: { slug: 'docker', ten: 'Docker cơ bản' }, moDau: 'Một image là chồng các lớp chỉ đọc.', namDuoc: ['Các lớp được dùng chung.'], lienTruoc: { slug: 'dk-1-1-a', ten: 'Bài đầu' }, lienSau: { slug: 'dk-1-3-c', ten: 'Bài ba' } };
const DUONG_VI = '/vi/courses/docker/giao-trinh/dk-1-2-image';
const DUONG_EN = '/courses/docker/giao-trinh/dk-1-2-image';
/** Backend giả theo đúng ?lang=; ghi lại ngôn ngữ đã hỏi. */
const datHaiThu = (t, cookie) => {
  dat(t, 200, null, cookie); const hoi = [];
  globalThis.fetch = async (u) => { const l = /lang=(\w+)/.exec(u)[1]; hoi.push(l); return new Response(JSON.stringify({ data: l === 'vi' ? VI : BAI })); };
  return hoi;
};

test('/vi/: ngôn ngữ theo ĐỊA CHỈ dù cookie là EN; canonical là chính nó; tiêu đề, mô tả, dữ liệu có cấu trúc tiếng Việt', async (t) => {
  for (const cookie of ['', 'locale=en', 'locale=vi']) {
    const hoi = datHaiThu(t, cookie);
    const m = await theGiaoTrinhVi({ params });
    assert.equal(m.title.absolute, 'Image: lớp là gì · Docker cơ bản | CuongThai');
    assert.equal(m.description, 'Một image là chồng các lớp chỉ đọc.');
    assert.equal(m.alternates.canonical, `https://cuongthai.com${DUONG_VI}`); assert.equal(m.openGraph.locale, 'vi_VN'); assert.equal(m.robots.index, true);
    const el = await TrangGiaoTrinhVi({ params });
    const ld = JSON.parse(el.props.children[0].props.dangerouslySetInnerHTML.__html);
    assert.equal(ld.inLanguage, 'vi'); assert.equal(ld.url, `https://cuongthai.com${DUONG_VI}`);
    assert.deepEqual([...new Set(hoi)], ['vi'], cookie);
  }
  // Địa chỉ cũ + cookie VI: vẫn đọc tiếng Việt tại chỗ, canonical không đổi.
  datHaiThu(t, 'locale=vi'); const m = await theGiaoTrinh({ params });
  assert.match(m.title.absolute, /lớp là gì/); assert.equal(m.alternates.canonical, `https://cuongthai.com${DUONG_EN}`);
});

test('hreflang: hai trang kê ĐÚNG cùng một bộ, có chính mình; thiếu một bản thì không trang nào kê', async (t) => {
  datHaiThu(t, '');
  const [en, vi] = [await theGiaoTrinh({ params }), await theGiaoTrinhVi({ params })];
  assert.deepEqual(en.alternates.languages, vi.alternates.languages);
  assert.deepEqual(en.alternates.languages, { vi: vi.alternates.canonical, en: en.alternates.canonical, 'x-default': en.alternates.canonical });
  dat(t, 200, { ...BAI, seo: { ...BAI.seo, ban: { ...BAI.seo.ban, en: { soChu: 100, dangSoan: false } } } });
  const [e2, v2] = [await theGiaoTrinh({ params }), await theGiaoTrinhVi({ params })];
  assert.deepEqual([e2.robots.index, v2.robots.index], [false, true]); assert.equal(e2.alternates.languages, undefined); assert.equal(v2.alternates.languages, undefined);
});

test('/vi/ chung luật 404 và lỗi tạm với trang chính', async (t) => {
  dat(t, 404, null); await assert.rejects(() => TrangGiaoTrinhVi({ params }), /NEXT_NOT_FOUND/); assert.equal((await theGiaoTrinhVi({ params })).robots.index, false);
  dat(t, 503, null); const m = await theGiaoTrinhVi({ params }); assert.equal(m.robots, undefined); assert.equal(m.alternates.canonical, `https://cuongthai.com${DUONG_VI}`);
});

test('HTML /vi/: cả trang lẫn chân trang tiếng Việt; bài trước/sau và link đăng nhập ở lại /vi/; có link thật sang bản kia', () => {
  const html = mc.ve('giao-trinh', { d: VI, ngon: 'vi', diaChi: 'vi' }, { pathname: DUONG_VI });
  assert.match(html, /<main[^>]* lang="vi"/); assert.match(html, /Bài sau/); assert.ok(!/Next lesson|Sign in/.test(html));
  for (const b of ['dk-1-1-a', 'dk-1-3-c']) { assert.ok(html.includes(`href="/vi/courses/docker/giao-trinh/${b}"`), b); assert.ok(!html.includes(`href="/courses/docker/giao-trinh/${b}"`), b); }
  assert.ok(html.includes(encodeURIComponent(DUONG_VI)), 'đăng nhập xong phải về đúng /vi/');
  assert.match(html, new RegExp(`href="${DUONG_EN}" hrefLang="en"|hrefLang="en"[^>]*href="${DUONG_EN}"`));
  const en = mc.ve('giao-trinh', { d: BAI, ngon: 'en', diaChi: 'en' }, { pathname: DUONG_EN });
  assert.ok(en.includes(`href="${DUONG_VI}"`)); assert.ok(en.includes('href="/courses/docker/giao-trinh/dk-1-1-a"'));
  // App desktop không truyền diaChi ⇒ không có link /vi/ nào.
  assert.ok(!mc.ve('giao-trinh', { d: BAI, ngon: 'en' }, { pathname: DUONG_EN }).includes('/vi/'));
});

test('trình duyệt: cookie, nút ngôn ngữ và hydrate', async (t) => {
  const { JSDOM, VirtualConsole } = canFe('jsdom'); const ma = await goiTrinhDuyet();
  const ca = [
    // [tên, đường, cookie trước, bấm ngôn ngữ, cookie sau, chuyển tới, lang sau khi mở]
    ['đã chọn EN, mở /vi/: vẫn tiếng Việt, cookie giữ EN', DUONG_VI, 'en', null, 'en', null, 'vi'],
    ['khách mới mở /vi/: nhớ tiếng Việt', DUONG_VI, null, null, 'vi', null, 'vi'],
    ['cookie VI ở địa chỉ cũ: đọc tiếng Việt, KHÔNG chuyển hướng', DUONG_EN, 'vi', null, 'vi', null, 'vi'],
    ['khách mới ở địa chỉ cũ: như trước, không ghi cookie', DUONG_EN, null, null, null, null, 'en'],
    ['bấm English ở /vi/', DUONG_VI, 'vi', 'en', 'en', DUONG_EN, null],
    ['bấm Tiếng Việt ở địa chỉ cũ', DUONG_EN, 'en', 'vi', 'vi', DUONG_VI, null],
  ];
  for (const [ten, duong, cookie, bam, cookieSau, toi, lang] of ca) {
    await t.test(ten, async (tt) => {
      const diaChi = duong === DUONG_VI ? 'vi' : 'en'; const ngon = diaChi === 'vi' || cookie === 'vi' ? 'vi' : 'en';
      const goi = { d: ngon === 'vi' ? VI : BAI, ngon, diaChi };
      const loi = []; const vc = new VirtualConsole();
      vc.on('error', (...a) => { const s = a.map(String).join(' '); if (/hydrat|did not match|server HTML|server rendered/i.test(s)) loi.push(s); });
      const w = new JSDOM(`<!doctype html><html lang="en" class="ui-v2"><body><div id="goc">${mc.ve('giao-trinh', goi, { pathname: duong })}</div></body></html>`, { url: `https://cuongthai.com${duong}`, runScripts: 'outside-only', pretendToBeVisual: true, virtualConsole: vc }).window;
      tt.after(() => w.close());
      w.matchMedia ??= () => ({ matches: false, addEventListener() {}, removeEventListener() {} }); w.ResizeObserver ??= class { observe() {} disconnect() {} };
      if (cookie) w.document.cookie = `locale=${cookie}; path=/`;
      datDuong({ pathname: duong }, w); w.__day = [];
      const hoi = []; w.__api = async (_pt, u) => { const l = /lang=(\w+)/.exec(u)[1]; hoi.push(l); return { data: { data: w.JSON.parse(JSON.stringify(l === 'vi' ? VI : BAI)) } }; };
      w.eval(ma); w.__gan('giao-trinh', w.JSON.parse(JSON.stringify(goi)), loi);
      // Chờ tối thiểu 200 ms, rồi chờ tiếp tới khi đủ điều kiện (tối đa 20 giây): máy bận thì giờ cố định không đủ.
      const cho = async (du = () => true) => { await new Promise((r) => setTimeout(r, 200)); for (let i = 0; i < 200 && !du(); i++) await new Promise((r) => setTimeout(r, 100)); };
      const cookieLa = () => /locale=(\w+)/.exec(w.document.cookie)?.[1] ?? null;
      await cho(() => bam || (hoi.length > 0 && w.document.documentElement.lang === lang));
      assert.deepEqual(loi, []);
      if (bam) { w.document.querySelector(`main a[hreflang="${bam}"]`).dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true })); await cho(() => cookieLa() === cookieSau && w.__day.length >= (toi ? 1 : 0)); }
      else { assert.equal(w.document.querySelector('h1').textContent, lang === 'vi' ? 'Image' : 'Images'); assert.equal(w.document.documentElement.lang, lang); assert.deepEqual([...new Set(hoi)], [ngon]); }
      assert.equal(/locale=(\w+)/.exec(w.document.cookie)?.[1] ?? null, cookieSau);
      assert.deepEqual([...w.__day], toi ? [toi] : []);
    });
  }
});
