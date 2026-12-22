// So hai bản đề + giữ mã câu khi seed (WEB-47). Chạy: node --test scripts/exam-lich-su.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { ghepCau, soSanhCau } from './_exam-lich-su.mjs';

const c = (prompt, options, key = [0]) => ({ kind: 'MCQ', prompt, options, key });

test('soSanhCau: giữ nguyên, thêm bản dịch, đổi thứ tự, sửa đáp án, câu khác', () => {
  const a = c('Which keyword declares a constant in JavaScript?', ['let', 'const', 'var', 'static'], [1]);
  assert.equal(soSanhCau(a, a), null);
  const trung = c('Find the truth values of the two propositions', ['(M) T, (N) F', '(M) T (N) F', 'x'], [0]);
  assert.equal(soSanhCau(trung, { ...trung }), null);
  assert.equal(soSanhCau(a, c(`${a.prompt}|||Từ khoá nào khai báo hằng?`, ['let', 'const', 'var', 'static'], [1])), null);
  assert.deepEqual(soSanhCau(a, c(a.prompt, ['const', 'static', 'let', 'var'], [0])), [2, 0, 3, 1]);
  assert.equal(soSanhCau(a, c(a.prompt, a.options, [2])), 'k');
  assert.equal(soSanhCau(a, c('What does TCP stand for in networking?', a.options, [1])), 0);
  assert.equal(soSanhCau(a, c(a.prompt, ['let', 'const', 'var', 'final'], [1])), 0);
});

const q = (prompt, ...o) => ({ prompt, options: o.map((text) => ({ text })) });
test('ghepCau: chèn, bỏ, đổi chỗ câu mà mã câu đi theo nội dung', () => {
  const A = q('Câu A', '1', '2'); const B = q('Câu B', '1', '2'); const C = q('Câu C', '1', '2'); const M = q('Câu mới', 'x', 'y');
  assert.deepEqual(ghepCau([A, B, C], [A, B, C]), [0, 1, 2]);
  assert.deepEqual(ghepCau([A, B, C], [M, A, B, C]), [-1, 0, 1, 2]);
  assert.deepEqual(ghepCau([A, B, C], [B, C]), [1, 2]);
  assert.deepEqual(ghepCau([A, B, C], [C, B, A]), [2, 1, 0]);
  assert.deepEqual(ghepCau([A, B, C], [A, q('Câu B viết lại hẳn', '1', '2'), C]), [0, 1, 2]);
  assert.deepEqual(ghepCau([A, A], [A, A]), [0, 1]);
  assert.deepEqual(ghepCau([], [A]), [-1]);
});
