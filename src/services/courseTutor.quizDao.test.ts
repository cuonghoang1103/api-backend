/** Quiz bài học đảo đáp án mỗi lượt ⇒ gia sư không được gọi đáp án bằng chữ cái (22/12/2026). */
import assert from 'node:assert/strict';
import { it } from 'node:test';
import { buildQuizBlock } from './courseTutor.service.js';

const cau = [{ n: 1, prompt: 'Vì sao?', options: ['Đĩa', 'Mạng', 'JSON'], correctIndexes: [1] }];

it('quiz bài học: không A/B/C, đáp án đúng trích nguyên văn, có dặn thứ tự khác', () => {
  const s = buildQuizBlock(cau, true);
  assert.match(s, /Đáp án đúng: "Mạng"/);
  assert.doesNotMatch(s, /^\s*[A-C]\. /m);
  assert.match(s, /THỨ TỰ ĐÁP ÁN TRÊN MÀN HÌNH NGƯỜI HỌC KHÁC/);
});

it('câu do client gửi (phòng luyện): giữ chữ cái như cũ', () => {
  const s = buildQuizBlock(cau);
  assert.match(s, /B\. Mạng/);
  assert.match(s, /Đáp án đúng: B/);
});
