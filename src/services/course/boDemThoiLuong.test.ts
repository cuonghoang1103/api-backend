/** npx tsx --test src/services/course/boDemThoiLuong.test.ts — bộ đệm đo ffprobe (scripts/thoi-luong-video.lib.mjs). */
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { it } from 'node:test';
// @ts-expect-error — script .mjs không có khai báo kiểu
import { docBoDem, ghiBoDem, giayCua, khoaCoBam, khoaR2 } from '../../../scripts/thoi-luong-video.lib.mjs';

const K = 'videos/bai-giang/git/01-bai-d96ea2df.mp4';

it('cùng một tệp qua mọi dạng link ⇒ một khoá; YouTube không bao giờ vào bộ đệm', () => {
  for (const u of [`https://media.cuongthai.com/${K}`, `https://pub-x.r2.dev/${K}?X-Amz-Signature=abc`, `/${K}`, K]) assert.equal(khoaR2(u), K);
  for (const u of ['https://youtu.be/abcdefghijk', 'https://www.youtube-nocookie.com/embed/abcdefghijk', '', null]) assert.equal(khoaR2(u), null);
});
it('video đổi (tên băm khác) mà chưa đo ⇒ null, không lấy số của tệp cũ', () => {
  const dem = { [K]: { giay: 525 } };
  assert.equal(giayCua(dem, `https://media.cuongthai.com/${K}`), 525);
  assert.equal(giayCua(dem, `https://media.cuongthai.com/${K.replace('d96ea2df', '00000000')}`), null);
  assert.deepEqual([khoaCoBam(K), khoaCoBam('videos/lesson/a.mp4')], [true, false]);
});
it('ghi rồi đọc lại đúng, xếp theo khoá, một dòng một video', () => {
  const thu = mkdtempSync(path.join(tmpdir(), 'tl-'));
  try {
    const tep = path.join(thu, 'a.json');
    ghiBoDem(tep, { b: { giay: 2 }, a: { giay: 1 } });
    assert.deepEqual(docBoDem(tep), { a: { giay: 1 }, b: { giay: 2 } });
    assert.equal(readFileSync(tep, 'utf8'), '{\n"a": {"giay":1},\n"b": {"giay":2}\n}\n');
    assert.deepEqual(docBoDem(path.join(thu, 'khong-co.json')), {});
  } finally { rmSync(thu, { recursive: true, force: true }); }
});
it('mọi video "Bộ công cụ" đều có thời lượng đã đo — thiếu là bài mang 0 giây và trang ghi 86/87 video', () => {
  const goc = path.resolve(import.meta.dirname, '../../..');
  const dem = docBoDem(path.join(goc, 'content/course-videos/_thoi-luong.json'));
  const video = JSON.parse(readFileSync(path.join(goc, 'content/bo-cong-cu/video.json'), 'utf8')) as Record<string, { url: string }>;
  assert.deepEqual(Object.keys(video).filter((ma) => !giayCua(dem, video[ma].url)), []);
});
