/**
 * HTML máy chủ của Code Lab (24/12/2026): có đủ chữ + liên kết cho Google, KHÔNG có lời giải / gợi ý / bộ kiểm / mã khởi đầu,
 * hydrate không lệch. Soát và vẽ thật TOÀN BỘ đề trong content/codelab (hơn 5.000 đề, khoảng 15 giây).
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { canFe, datDuong, goiMayChu, goiTrang, goiTrinhDuyet } from './lib/codelab-dung-thu.mjs';

const GOC = fileURLToPath(new URL('../content/codelab', import.meta.url));
const mc = await goiMayChu();

/** Mọi đề đã soạn, đúng hình dạng hàng trong CSDL (chưa lọc gì). */
const DE = [];
for (const mon of fs.readdirSync(GOC)) {
  const d = path.join(GOC, mon);
  if (mon === '_chung' || !fs.statSync(d).isDirectory()) continue;
  for (const f of fs.readdirSync(d)) {
    if (!f.endsWith('.json') || f.startsWith('_')) continue;
    const j = JSON.parse(fs.readFileSync(path.join(d, f), 'utf8'));
    if (!Array.isArray(j.exercises)) continue;
    for (const [i, e] of j.exercises.entries()) {
      DE.push({
        ...e, id: DE.length + 1, slug: `de-${DE.length + 1}`, sortOrder: i, moduleId: 1, trackId: 1, status: 'PUBLISHED',
        module: { id: 1, name: j.moduleSlug, slug: j.moduleSlug },
        track: { id: 1, name: j.trackSlug, slug: j.trackSlug, language: e.language ?? 'text', color: null, groupId: 1, status: 'PUBLISHED' },
      });
    }
  }
}
const chuanCach = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();
const goThe = (h) => chuanCach(h.replace(/<!--[\s\S]*?-->/g, '').replace(/<\/?[a-z][^>]*>/gi, ' ').replace(/&nbsp;|&#160;/g, ' ').replace(/&times;/g, '×').replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'));
/** Mọi chuỗi trong một giá trị, nối lại. */
const gomChu = (v) => chuanCach(typeof v === 'string' ? v : v && typeof v === 'object' ? Object.values(v).map(gomChu).join(' ') : '');
const duong = (e) => ({ params: { trackSlug: e.track.slug, exerciseSlug: e.slug } });
const KE = [{ slug: 'bai-truoc', title: 'A' }, null, { slug: 'bai-sau', title: 'C' }];
const anhEm = (e) => KE.map((k, i) => ({ difficulty: 'EASY', sortOrder: i, ...(k ?? { slug: e.slug, title: e.title }) }));

test('đọc đủ kho đề', () => assert.ok(DE.length > 5000, String(DE.length)));

test('MỌI đề: trường nào ngoài danh sách trắng đều không lọt (cài mốc vào từng chỗ kín)', () => {
  // Cài mốc vào mọi chuỗi của các trường kín + một trường API có thể thêm sau này; rồi tìm mốc trong đúng thứ gửi kèm trang.
  const MOC = '\u00A7MOC-KIN\u00A7';
  const caiMoc = (v) => (typeof v === 'string' ? MOC + v : Array.isArray(v) ? v.map(caiMoc) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, caiMoc(x)])) : v);
  const KIN = ['hintsJson', 'mistakesJson', 'solutionCodeJson', 'solutionExplanationHtml', 'solutionExplanationHtmlVi', 'aiExplanationJson', 'demoHtml'];
  for (const e of DE) {
    const tho = { ...e, truongMoiCuaApi: MOC, author: { username: MOC }, aiExplanationJson: { a: MOC } };
    for (const k of KIN) tho[k] = caiMoc(tho[k]);
    tho.starterCodeJson = (e.starterCodeJson ?? []).map((b) => ({ ...b, code: MOC + b.code }));
    if (e.testsJson) {
      const { loai, thangDiem, daNgon, chayTaiMay, ...con } = e.testsJson;
      tho.testsJson = { ...caiMoc(con), loai, chayTaiMay, thangDiem: thangDiem?.map((t) => ({ ...t, moTa: MOC })), daNgon: daNgon && { ...caiMoc(daNgon), ngon: daNgon.ngon } };
    }
    const ra = JSON.stringify(mc.rutDe(tho));
    assert.ok(!ra.includes(MOC), `${e.track.slug} › ${e.title}: ${ra.slice(Math.max(0, ra.indexOf(MOC) - 120), ra.indexOf(MOC) + 60)}`);
  }
});

test('MỌI đề: số gợi ý, số kiểm, ngôn ngữ của bản máy chủ khớp bản đủ ⇒ giao diện không nhảy khi tải xong', () => {
  for (const e of DE) {
    const de = mc.rutDe(e);
    assert.equal(de.soGoiY, (e.hintsJson ?? []).filter(Boolean).length);
    assert.deepEqual(de.ngonLam, ['java', 'python'].filter((n) => mc.coDaNgon(e.testsJson, n)), e.title);
    assert.ok(de.problemHtml.length > 20 && de.problemHtml === e.problemHtml);
  }
});

test('MỌI đề, vẽ thật: h1, đề, vào/ra, ví dụ, liên kết; không có khối nào của lời giải', () => {
  const hong = [];
  for (const e of DE) {
    const banDau = { de: mc.rutDe(e), anhEm: anhEm(e) };
    const html = mc.ve('bai', banDau, duong(e));
    const chu = goThe(html); const can = (dung, vi) => { if (!dung) hong.push(`${e.track.slug} › ${e.title}: ${vi}`); };
    can(html.match(/<h1[\s>]/g)?.length === 1, 'phải có đúng một h1');
    const than = goThe(e.problemHtml).slice(0, 60);
    can(chu.includes(than), `thiếu đề bài`);
    for (const h of ['bai-truoc', 'bai-sau']) can(html.includes(`href="/code-lab/${e.track.slug}/${h}"`), `thiếu ${h}`);
    can(html.includes(`href="/code-lab/${e.track.slug}"`), `thiếu link trang môn`);
    if (!e.kind || e.kind === 'practice') {
      if (e.inputSpec) can(chu.includes(chuanCach(e.inputSpec.split('|||')[0])), `thiếu đầu vào`);
      if (e.outputSpec) can(chu.includes(chuanCach(e.outputSpec.split('|||')[0])), `thiếu đầu ra`);
      for (const v of e.examplesJson ?? []) if (v.output) can(chu.includes(chuanCach(v.output.split('|||')[0])), `thiếu ví dụ`);
    }
    // Nguyên khối lời giải không được có trong HTML lẫn dữ liệu kèm, TRỪ khi chính đề bài đã in sẵn đoạn đó (vd tệp kết quả mẫu).
    const kem = gomChu(banDau);
    const san = `${goThe(`${e.problemHtml} ${e.problemHtmlVi ?? ''}`)} ${gomChu([e.examplesJson, e.inputSpec, e.outputSpec, e.constraints])}`;
    for (const b of e.solutionCodeJson ?? []) {
      const ma = chuanCach(b.code);
      if (ma.length < 40 || san.includes(ma)) continue;
      can(!chu.includes(ma) && !kem.includes(ma), `LỘ lời giải ${b.name}`);
    }
  }
  assert.deepEqual(hong, []);
});

const MON = () => {
  const ds = DE.filter((e) => e.track.slug === 'fer202-practice');
  const modules = [...new Set(ds.map((e) => e.module.slug))].map((slug, i) => ({
    id: i + 1, trackId: 1, name: slug, slug, level: 'BEGINNER', sortOrder: i, hasLesson: false,
    exercises: ds.filter((e) => e.module.slug === slug).map((e) => ({ ...e, solutionCodeJson: undefined, viewCount: 9 })),
  }));
  return { ds, tho: { id: 1, groupId: 1, name: 'FER202', slug: 'fer202-practice', language: 'javascript', level: 'BEGINNER', sortOrder: 0, status: 'PUBLISHED', group: { id: 1, name: 'FPTU', slug: 'fptu' }, modules } };
};

test('trang môn: h1 + mục "Tất cả đề" mở được, có link tới TỪNG đề; không có khối link ẩn', () => {
  const { ds, tho } = MON();
  const html = mc.ve('mon', mc.rutMon(tho), { params: { trackSlug: tho.slug } });
  assert.equal(html.match(/<h1[\s>]/g)?.length, 1);
  const muc = /<details[\s\S]*?<\/details>/.exec(html)?.[0] ?? '';
  assert.match(goThe(muc), new RegExp(`^All problems in this track \\(${ds.length}\\)`));
  for (const e of ds) assert.ok(muc.includes(`href="/code-lab/${tho.slug}/${e.slug}"`), e.title);
  assert.ok(!/<(ul|nav|section)[^>]* hidden=""/.test(html), 'link để ẩn cho riêng máy đọc bị coi là spam');
});

test('không có bản máy chủ (đã đăng nhập, app desktop, backend lỗi) ⇒ HTML y như trước: chỉ vòng quay', () => {
  for (const [l, p] of [['bai', { trackSlug: 'c', exerciseSlug: 'x' }], ['mon', { trackSlug: 'c' }]]) {
    const html = mc.ve(l, null, { params: p });
    assert.match(html, /^<div class="flex justify-center py-24"><svg/);
    assert.equal(goThe(html), '');
  }
});

test('hydrate trong jsdom: không lệch HTML; tải xong thì khung làm bài hiện ra; API hỏng thì đề vẫn ở lại', async (t) => {
  const { JSDOM, VirtualConsole } = canFe('jsdom');
  const ma = await goiTrinhDuyet();
  const { tho } = MON();
  const e = DE.find((x) => x.testsJson?.loai === 'js' && x.testsJson.daNgon && x.hintsJson?.length);
  const lon = DE.find((x) => x.kind === 'lab' && !/<h1/i.test(x.problemHtml) && x.testsJson?.loai === 'js');
  const ca = [
    { ten: 'đề thường', loai: 'bai', banDau: { de: mc.rutDe(e), anhEm: anhEm(e) }, duong: duong(e), full: e },
    { ten: 'đề lớn', loai: 'bai', banDau: { de: mc.rutDe(lon), anhEm: anhEm(lon) }, duong: duong(lon), full: lon },
    // Khách quay lại: đã chọn đọc bản VI, và kho đăng nhập còn nhớ tài khoản trong khi cookie phiên đã hết.
    { ten: 'nhớ bản VI + tài khoản cũ', loai: 'bai', banDau: { de: mc.rutDe(e), anhEm: anhEm(e) }, duong: duong(e), full: e, nho: { 'codelab.lessonLang': 'vi', 'codelab.tyLeCot': '60', 'auth-storage': JSON.stringify({ state: { user: { id: 1, username: 'a', roles: [] }, isAuthenticated: true }, version: 0 }) } },
    { ten: 'API hỏng', loai: 'bai', banDau: { de: mc.rutDe(e), anhEm: anhEm(e) }, duong: duong(e), full: null },
    // WEB-65: giao diện theo cookie; HTML máy chủ luôn tiếng Anh nên lượt gắn không được lệch, gắn xong mới sang tiếng Việt.
    { ten: 'giao diện tiếng Việt, đề', loai: 'bai', banDau: { de: mc.rutDe(e), anhEm: anhEm(e) }, duong: duong(e), full: e, vi: /Chạy thử[\s\S]*Nộp/ },
    { ten: 'giao diện tiếng Việt, môn', loai: 'mon', banDau: mc.rutMon(tho), duong: { params: { trackSlug: tho.slug } }, full: tho, vi: /^(?=[\s\S]*Các bài học)(?=[\s\S]*Tất cả đề của môn)/ },
    { ten: 'trang môn', loai: 'mon', banDau: mc.rutMon(tho), duong: { params: { trackSlug: tho.slug } }, full: tho },
    { ten: 'trang môn, API hỏng', loai: 'mon', banDau: mc.rutMon(tho), duong: { params: { trackSlug: tho.slug } }, full: null },
  ];
  for (const c of ca) {
    await t.test(c.ten, async (tt) => {
      const loi = []; const vc = new VirtualConsole();
      vc.on('error', (...a) => { const s = a.map(String).join(' '); if (/hydrat|did not match|server HTML|server rendered/i.test(s)) loi.push(s); });
      const html = mc.ve(c.loai, c.banDau, c.duong);
      const w = new JSDOM(`<!doctype html><html><body><div id="goc">${html}</div></body></html>`, { url: 'https://cuongthai.com/', runScripts: 'outside-only', pretendToBeVisual: true, virtualConsole: vc }).window;
      tt.after(() => w.close()); // không đóng thì đồng hồ của jsdom giữ tiến trình sống mãi
      w.matchMedia ??= () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
      w.ResizeObserver ??= class { observe() {} unobserve() {} disconnect() {} };
      w.IntersectionObserver ??= class { observe() {} unobserve() {} disconnect() {} };
      datDuong(c.duong, w);
      if (c.vi) w.document.cookie = 'locale=vi; path=/';
      if (c.nho) for (const [k, v] of Object.entries(c.nho)) w.localStorage.setItem(k, v);
      const goi = [];
      w.__api = async (_pt, u) => { goi.push(u); if (!c.full) throw Object.assign(new Error('503'), { response: { status: 503 } }); return { data: { success: true, data: w.JSON.parse(JSON.stringify({ ...c.full, testsJson: c.full.testsJson && { ...c.full.testsJson, soKiem: c.full.testsJson.kiem?.length } })) } }; };
      w.eval(ma);
      w.__gan(c.loai, w.JSON.parse(JSON.stringify(c.banDau)), loi);
      // Chờ theo điều kiện, không theo giờ cố định: máy đang tải nặng thì 400 ms chưa đủ để vẽ xong đề lớn.
      const sau = w.document.getElementById('goc');
      const xong = () => goi.length > 0 && (c.loai !== 'bai' || (c.full ? sau.querySelector('.cl-ws-actions') : /The workspace could not be loaded/.test(sau.textContent))) && (!c.vi || c.vi.test(sau.textContent));
      for (let i = 0; i < 200 && !xong(); i++) await new Promise((r) => setTimeout(r, 100));
      await new Promise((r) => setTimeout(r, 400));
      assert.deepEqual(loi, []);
      assert.equal(sau.querySelectorAll('h1').length, 1);
      if (c.vi) assert.match(sau.textContent, c.vi);
      else if (c.loai === 'bai' && c.full) { const nut = sau.querySelector('.cl-ws-actions').textContent; assert.match(nut, /Run tests[\s\S]*Submit/); assert.doesNotMatch(nut, /[ạảấầậắặẹếềệịọốồộớờợụứừựđ]/); }
      if (c.loai === 'bai') {
        assert.equal(goi.filter((u) => u.includes('/tracks/')).length, 0, 'đã có sẵn bài trước/sau thì không tải lại cả môn');
        assert.equal(!!sau.querySelector('.cl-ws-actions'), !!c.full);
        if (!c.full) assert.match(sau.textContent, /The workspace could not be loaded/);
      }
    });
  }
});

/** Phần tử React ⇒ `banDau` đưa cho component client (trang bài bọc thêm thẻ <script> nhỏ). */
const banDauCua = (el) => ('banDau' in el.props ? el.props.banDau : el.props.children.find((c) => c.props?.banDau !== undefined).props.banDau);

test('page.tsx: có thật ⇒ dữ liệu công khai; 404 ⇒ notFound + noindex; lỗi tạm ⇒ trang tự tải, KHÔNG noindex; đã đăng nhập ⇒ như cũ', async (t) => {
  const { TrangMon, TrangBai, theMon, theBai } = await goiTrang();
  const that = globalThis.fetch; t.after(() => { globalThis.fetch = that; delete globalThis.__yeuCau; });
  const { tho } = MON(); const e = DE.find((x) => x.track.slug === tho.slug);
  const params = { trackSlug: tho.slug, exerciseSlug: e.slug };
  let goi = [];
  const dat = (ma, cookie = '') => {
    goi = [];
    globalThis.__yeuCau = { cookie, headers: { 'x-real-ip': '1.2.3.4', cookie } };
    globalThis.fetch = async (u, o) => { goi.push([u, o]); if (ma === 0) throw new Error('timeout'); return new Response(JSON.stringify(ma === 200 ? { data: u.includes('/tracks/') ? tho : e } : {}), { status: ma }); };
  };

  dat(200);
  assert.equal(banDauCua(await TrangMon({ params })).slug, tho.slug);
  const b = banDauCua(await TrangBai({ params }));
  assert.equal(b.de.slug, e.slug); assert.ok(b.anhEm.some((x) => x.slug === e.slug)); assert.equal(b.de.solutionCodeJson, undefined);
  assert.ok(goi.some(([u]) => u.endsWith('?dem=0')), 'máy chủ dựng HTML không được tính lượt xem');
  for (const [u, o] of goi) assert.ok(!Object.keys(o.headers).some((k) => /cookie|authorization/i.test(k)), u);
  const the = await theBai({ params });
  assert.equal(the.alternates.canonical, `https://cuongthai.com/code-lab/${tho.slug}/${e.slug}`); assert.equal(the.robots, undefined);
  assert.equal((await theBai({ params: { ...params, trackSlug: 'mon-khac' } })).alternates.canonical, the.alternates.canonical);

  dat(404);
  for (const T of [TrangMon, TrangBai]) await assert.rejects(() => T({ params }), /NEXT_NOT_FOUND/);
  for (const f of [theMon, theBai]) assert.deepEqual((await f({ params })).robots, { index: false, follow: false });

  for (const ma of [0, 429, 500, 503]) {
    dat(ma);
    for (const T of [TrangMon, TrangBai]) assert.equal(banDauCua(await T({ params })), null, String(ma));
    for (const f of [theMon, theBai]) { const m = await f({ params }); assert.equal(m.robots, undefined); assert.match(m.alternates.canonical, /^https:\/\/cuongthai\.com\/code-lab\//); }
  }
  for (const ma of [200, 404]) { dat(ma, 'backend_token=x'); for (const T of [TrangMon, TrangBai]) assert.equal(banDauCua(await T({ params })), null); }
});
