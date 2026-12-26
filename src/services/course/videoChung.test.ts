/** npx tsx --test src/services/course/videoChung.test.ts */
import assert from 'node:assert/strict';
import { it } from 'node:test';
import { baiGiuVideo } from './videoChung.js';

const b = (id: number, thuTuChuong: number, thuTu: number) => ({ id, title: `Bài ${id}`, thuTuChuong, thuTu });

it('bài sau được chỉ về bài đứng trước; bài đứng trước thì không báo gì', () => {
  const nhom = [b(7915, 1, 5), b(16251, 1, 0), b(367, 0, 3)];
  assert.deepEqual(baiGiuVideo(7915, nhom), { id: 367, title: 'Bài 367' });
  assert.deepEqual(baiGiuVideo(16251, nhom), { id: 367, title: 'Bài 367' });
  assert.equal(baiGiuVideo(367, nhom), null);
});
it('không ai dùng chung, hoặc bài đang mở không thuộc nhóm (bài nháp) ⇒ không báo', () => {
  assert.equal(baiGiuVideo(1, [b(1, 0, 0)]), null);
  assert.equal(baiGiuVideo(1, []), null);
  assert.equal(baiGiuVideo(9, [b(1, 0, 0), b(2, 0, 1)]), null);
});
