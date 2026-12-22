import assert from 'node:assert/strict';
import { it } from 'node:test';
import { chonBaiHocThu, NGOAI_LE, SO_BAI_HOC_THU, type BaiXetHocThu } from './hocThu.js';

const bai = (id: number, x: Partial<BaiXetHocThu> = {}): BaiXetHocThu => ({ id, slug: `b-${id}`, lessonType: 'VIDEO', isPublished: true, coNoiDung: true, ...x });

it('mặc định: 2 bài đầu có nội dung; bỏ nháp, quiz, đáp án, bài khung, tài liệu tham khảo, chương khoá', () => {
  assert.equal(SO_BAI_HOC_THU, 2);
  assert.deepEqual(chonBaiHocThu('k', [
    bai(1, { slug: 'pro192-tai-lieu-tham-khao' }), bai(2, { isPublished: false }), bai(3, { lessonType: 'QUIZ' }), bai(4, { coNoiDung: false }),
    bai(5, { chuongKhoa: true }), bai(6), bai(7, { lessonType: 'solution' }), bai(8, { lessonType: 'DOCUMENT' }), bai(9),
  ]), [6, 8]);
});
it('khoá 1 bài ⇒ 1; khoá toàn bài "sắp có" / rỗng ⇒ không bài nào', () => {
  assert.deepEqual(chonBaiHocThu('k', [bai(1)]), [1]);
  assert.deepEqual(chonBaiHocThu('k', [bai(1, { coNoiDung: false }), bai(2, { coNoiDung: false })]), []);
  assert.deepEqual(chonBaiHocThu('k', []), []);
});
it('ngoại lệ: số bài khác, 0 = không cho thử, danh sách slug (vẫn không mở bài nháp)', () => {
  const ds = [bai(1), bai(2), bai(3), bai(4, { isPublished: false })];
  assert.deepEqual(chonBaiHocThu('a', ds, { a: 1 }), [1]);
  assert.deepEqual(chonBaiHocThu('a', ds, { a: 0 }), []);
  assert.deepEqual(chonBaiHocThu('a', ds, { a: ['b-3', 'b-4'] }), [3]);
});
it('bảng ngoại lệ thật không mở quá tay', () => {
  for (const [k, v] of Object.entries(NGOAI_LE)) assert.ok((typeof v === 'number' ? v : v.length) <= 4, k);
});
