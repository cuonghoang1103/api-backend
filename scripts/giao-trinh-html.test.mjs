/** Trang giáo trình và mục "Đọc từng bài" (24/12/2026): canonical, tiêu đề, robots theo luật, dữ liệu có cấu trúc đúng thứ đang hiện. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { goiMayChu, goiTrang } from './lib/codelab-dung-thu.mjs';

const mc = await goiMayChu();
const { TrangGiaoTrinh, theGiaoTrinh } = await goiTrang();
const params = { slug: 'docker', bai: 'dk-1-2-image' };
const BAI = {
  id: 77, slug: 'dk-1-2-image', so: '1.2', ten: 'Images', tenPhu: 'what a layer is', videoGiay: 600, khoa: { slug: 'docker', ten: 'Docker' }, chuong: 'Chapter 1', xem: false,
  nenHocTruoc: [], dungLaiO: [], baiSau: null, coNoiDung: true, dangSoan: false, ngonNgu: 'en', moTa: '', khoaPhan: ['lenh'],
  lienTruoc: { slug: 'dk-1-1-a', ten: 'First' }, lienSau: { slug: 'dk-1-3-c', ten: 'Third' }, seo: { ten: '1.2 — Images|||1.2 — Image', chuong: 'Chapter 1|||Chương 1', loai: 'VIDEO', mienPhi: true, soChu: 2000 },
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
  for (const sua of [{ seo: { ...BAI.seo, soChu: 900 } }, { seo: { ...BAI.seo, mienPhi: false } }, { seo: { ...BAI.seo, loai: 'QUIZ' } }, { dangSoan: true }, { khoa: { slug: 'khoa-chua-xong', ten: 'X' } }, { seo: undefined }]) {
    dat(t, 200, { ...BAI, ...sua }); assert.deepEqual((await theGiaoTrinh({ params })).robots, { index: false, follow: true }, JSON.stringify(sua));
  }
  dat(t, 404, null); let m = await theGiaoTrinh({ params });
  assert.deepEqual(m.robots, { index: false, follow: false }); await assert.rejects(() => TrangGiaoTrinh({ params }), /NEXT_NOT_FOUND/);
  for (const ma of [0, 500, 503]) { dat(t, ma, null); m = await theGiaoTrinh({ params }); assert.equal(m.robots, undefined, String(ma)); assert.match(m.alternates.canonical, /\/giao-trinh\/dk-1-2-image$/); await TrangGiaoTrinh({ params }); }
});

test('HTML: một h1, link khoá + bài trước + bài sau; dữ liệu có cấu trúc chỉ nói thứ đang hiện', async (t) => {
  const html = mc.ve('giao-trinh', BAI, { pathname: '/courses/docker/giao-trinh/dk-1-2-image' });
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
  const bai = Array.from({ length: 30 }, (_, i) => ({ slug: `dk-${i}`, ten: `Lesson ${i}|||Bài ${i}`, chuong: `Chapter ${i % 3}|||Chương ${i % 3}` }));
  const html = mc.ve('doc-tung-bai', { khoa: 'docker', bai }, { pathname: '/courses/docker' });
  assert.match(html, /^<details[\s\S]*Read lesson by lesson \(30\)/);
  for (const b of bai) assert.ok(html.includes(`href="/courses/docker/giao-trinh/${b.slug}"`));
  assert.equal(mc.ve('doc-tung-bai', { khoa: 'docker', bai: [] }, { pathname: '/x' }), '');
});
