/**
 * KHÁM PHÁ CÙNG CUONGMINI — bộ kiểm dữ liệu `content/kham-pha/`.
 *
 *   npx tsx --test src/services/khamPha/khamPha.test.ts
 *
 * Đọc THẲNG tệp nội dung thật (không phải bản chép tay): slug trùng, danh mục lạ, chương không tăng dần, khoá học liên
 * quan không tồn tại… đều đỏ ở đây trước khi lên web. Và hai chốt an toàn của `chuanHoaKho` (co-video thiếu URL ⇒ hạ
 * về sap-ra; sap-ra không được mang URL — CDN cache cả 404) có phép kiểm riêng.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { chuanHoaKho, deXuatCho, layYoutubeId, tomTat } from './khamPha.js';

const GOC = path.resolve('content/kham-pha/index.mjs');
const thuc = async () => ((await import(pathToFileURL(GOC).href)) as { default: unknown }).default;

/** Trang tĩnh (không phải khoá học) mà `khoa[].href` được phép trỏ tới — phải có `page.tsx` thật. */
function coTrangWeb(href: string): boolean {
  const app = path.resolve('frontend/src/app');
  const m = /^\/courses\/([a-z0-9-]+)$/.exec(href);
  if (m) return fs.existsSync(path.resolve('content/courses', `${m[1]}.mjs`));
  return fs.existsSync(path.join(app, ...href.split('/').filter(Boolean), 'page.tsx'));
}

test('dữ liệu thật: không có lỗi nào', async () => {
  const { loi } = chuanHoaKho(await thuc());
  assert.deepEqual(loi, []);
});

test('da-ra.mjs: mọi slug đều khớp một chủ đề (gõ nhầm ⇒ video thật không bao giờ hiện)', async () => {
  const m = (await import(pathToFileURL(GOC).href)) as { daRaMoCoi: string[] };
  assert.deepEqual(m.daRaMoCoi, []);
});

test('dữ liệu thật: ≥ 30 chủ đề, mọi danh mục đều có video, mọi liên kết trỏ tới trang có thật', async () => {
  const { kho } = chuanHoaKho(await thuc());
  assert.ok(kho.video.length >= 30, `mới có ${kho.video.length} chủ đề`);
  for (const d of kho.danhMuc) assert.ok(kho.video.some((v) => v.danhMuc === d.ma), `danh mục ${d.ma} chưa có video`);
  const hong = kho.video.flatMap((v) => v.khoa.filter((k) => !coTrangWeb(k.href)).map((k) => `${v.slug} → ${k.href}`));
  assert.deepEqual(hong, []);
  for (const v of kho.video) {
    // Dàn ý (sap-ra) nhắm 9–16 phút; video đã ra mắt mang thời lượng THẬT (máy chủ chỉ chặn ngoài 1–60 phút).
    if (v.danhMuc === 'phim') assert.ok(v.thoiLuong >= 120 && v.thoiLuong <= 480, `${v.slug}: phim ngắn nên dài 2–8 phút`);
    else if (v.trangThai === 'sap-ra') assert.ok(v.thoiLuong >= 540 && v.thoiLuong <= 960, `${v.slug}: video khám phá nên dài 9–16 phút`);
    assert.ok(v.chuong.length >= 5, `${v.slug}: dàn ý cần ≥ 5 chương`);
    assert.ok(v.diemNhan.length >= 3, `${v.slug}: cần ≥ 3 điểm nhấn`);
    assert.ok(v.cauHoi.length >= 2, `${v.slug}: cần ≥ 2 câu hỏi gợi ý cho CuongMini`);
  }
});

const mau = (v: Record<string, unknown>) => ({
  danhMuc: [{ ma: 'ai', ten: 'AI', bieuTuong: '🤖', mau: ['#000000', '#ffffff'], thuTu: 1, moTa: '' }],
  video: [{
    slug: 'thu', so: 1, tieuDe: 'Thử', moTa: 'Một mô tả đủ dài để vượt qua ngưỡng bốn mươi ký tự tối thiểu.',
    danhMuc: 'ai', thoiLuong: 600, chuong: [{ t: 0, ten: 'Mở' }], khoa: [{ href: '/courses/llm-apps', ten: 'x' }], ...v,
  }],
});

test('co-video thiếu videoUrl ⇒ hạ về sap-ra (không dựng trình phát trỏ vào hư không)', () => {
  const { kho, loi } = chuanHoaKho(mau({ trangThai: 'co-video' }));
  assert.equal(kho.video[0]!.trangThai, 'sap-ra');
  assert.ok(loi.some((l) => l.includes('hạ về sap-ra')));
});

test('sap-ra bị gỡ videoUrl/phuDeUrl (CDN cache cả 404 — không GET trước khi tệp lên R2)', () => {
  const { kho } = chuanHoaKho(mau({ trangThai: 'sap-ra', videoUrl: 'https://media.cuongthai.com/videos/kham-pha/thu.mp4', phuDeUrl: 'https://media.cuongthai.com/x.vtt' }));
  assert.equal(kho.video[0]!.videoUrl, undefined);
  assert.equal(kho.video[0]!.phuDeUrl, undefined);
});

test('chỉ nhận URL trên CDN của mình; liên kết khoá phải là đường nội bộ', () => {
  const { kho, loi } = chuanHoaKho(mau({
    trangThai: 'co-video', videoUrl: 'https://ke-xau.example/v.mp4',
    khoa: [{ href: '//ke-xau.example', ten: 'x' }, { href: 'https://ke-xau.example', ten: 'y' }, { href: '/courses/git', ten: 'Git' }],
  }));
  assert.equal(kho.video[0]!.trangThai, 'sap-ra');
  assert.deepEqual(kho.video[0]!.khoa.map((k) => k.href), ['/courses/git']);
  assert.ok(loi.length >= 3);
});

test('youtubeId: nhận id hoặc mọi dạng link ⇒ co-video; link lạ bị từ chối; sap-ra bị gỡ', () => {
  assert.equal(layYoutubeId('dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  assert.equal(layYoutubeId('https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=30s'), 'dQw4w9WgXcQ');
  assert.equal(layYoutubeId('https://youtu.be/dQw4w9WgXcQ?si=abc'), 'dQw4w9WgXcQ');
  assert.equal(layYoutubeId('https://www.youtube.com/shorts/dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  assert.equal(layYoutubeId('https://ke-xau.example/watch?v=dQw4w9WgXcQ'), undefined);
  assert.equal(layYoutubeId('dQw4w9WgXcQ"><script>'), undefined);
  const co = chuanHoaKho(mau({ youtubeId: 'https://youtu.be/dQw4w9WgXcQ', trangThai: 'co-video' }));
  assert.equal(co.kho.video[0]!.trangThai, 'co-video');
  assert.equal(co.kho.video[0]!.youtubeId, 'dQw4w9WgXcQ');
  assert.deepEqual(co.loi, []);
  const hong = chuanHoaKho(mau({ youtubeId: 'khong-phai-id', trangThai: 'co-video' }));
  assert.equal(hong.kho.video[0]!.trangThai, 'sap-ra');
  assert.ok(hong.loi.some((l) => l.includes('youtubeId')));
  const sapRa = chuanHoaKho(mau({ youtubeId: 'dQw4w9WgXcQ', trangThai: 'sap-ra' }));
  assert.equal(sapRa.kho.video[0]!.youtubeId, undefined);
});

test('chương không tăng dần / vượt thời lượng bị loại và báo lỗi', () => {
  const { kho, loi } = chuanHoaKho(mau({ chuong: [{ t: 0, ten: 'A' }, { t: 0, ten: 'B' }, { t: 900, ten: 'C' }, { t: 100, ten: 'D' }] }));
  assert.deepEqual(kho.video[0]!.chuong.map((c) => c.ten), ['A', 'D']);
  assert.equal(loi.filter((l) => l.includes('chương')).length, 2);
});

test('đề xuất: cùng danh mục lên trước, không chứa chính nó, tóm tắt không kèm chương', async () => {
  const { kho } = chuanHoaKho(await thuc());
  const goc = kho.video[0]!;
  const dx = deXuatCho(kho, goc.slug, 6);
  assert.equal(dx.length, 6);
  assert.ok(!dx.some((v) => v.slug === goc.slug));
  const cungDm = kho.video.filter((v) => v.danhMuc === goc.danhMuc && v.slug !== goc.slug).length;
  assert.ok(dx.slice(0, Math.min(cungDm, 6)).every((v) => v.danhMuc === goc.danhMuc));
  assert.equal('chuong' in tomTat(goc), false);
});
