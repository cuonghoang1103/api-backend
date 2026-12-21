import assert from 'node:assert/strict';
import test from 'node:test';
import { duongHocTiep, trangThaiHoc } from './hocTiep';
import { moTaTheoNgonNgu } from './moTaBai';

const e = { courseSlug: 'redis', progressPercent: 0, status: 'ACTIVE' };

test('duongHocTiep: slug trước, id sau, chưa mở bài nào thì về trang khoá', () => {
  assert.equal(duongHocTiep({ ...e, lastLessonSlug: 'rd-0-1-van-de', lastLessonId: 9 }), '/courses/redis/learn?lessonSlug=rd-0-1-van-de');
  assert.equal(duongHocTiep({ ...e, lastLessonId: 9 }), '/courses/redis/learn?lessonId=9');
  assert.equal(duongHocTiep(e), '/courses/redis');
});

test('trangThaiHoc: đã mở bài mà 0% không phải "chưa bắt đầu"', () => {
  assert.equal(trangThaiHoc(e), 'chua');
  assert.equal(trangThaiHoc({ ...e, lastLessonTitle: 'x' }), 'da-mo');
  assert.equal(trangThaiHoc({ ...e, lastLessonId: 1, progressPercent: 3 }), 'dang');
  assert.equal(trangThaiHoc({ ...e, lastLessonId: 1, progressPercent: 100 }), 'xong');
});

test('moTaTheoNgonNgu: song ngữ thì tách; chỉ có tiếng Việt thì chế độ tiếng Anh không in', () => {
  assert.equal(moTaTheoNgonNgu('Why|||Vì sao', 'en'), 'Why');
  assert.equal(moTaTheoNgonNgu('Why|||Vì sao', 'vi'), 'Vì sao');
  assert.equal(moTaTheoNgonNgu('Con số làm Redis đáng tồn tại', 'en'), '');
  assert.equal(moTaTheoNgonNgu('Con số làm Redis đáng tồn tại', 'vi'), 'Con số làm Redis đáng tồn tại');
  assert.equal(moTaTheoNgonNgu('Plain English — naïve café', 'en'), 'Plain English — naïve café');
  assert.equal(moTaTheoNgonNgu(null, 'en'), '');
});
