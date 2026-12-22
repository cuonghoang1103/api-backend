// So hai bản đề + giữ mã câu khi seed (WEB-47). Chạy: node --test scripts/exam-lich-su.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { ghepCau, hoanViCuaSeed, soSanhCau, soSanhDe } from './_exam-lich-su.mjs';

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
  assert.equal(soSanhCau(a, c(a.prompt, ['let', 'const', 'var', 'final'], [1])), 'p');
  const dai = ['The loop runs exactly 5 times and then stops', 'It throws a TypeError at the first line', 'Nothing is printed because it hangs', 'It prints undefined once'];
  assert.equal(soSanhCau(c(a.prompt, dai), c(a.prompt, [dai[0].replace('exactly', 'just'), ...dai.slice(1)])), null, 'sửa chữ');
  assert.equal(soSanhCau(c(a.prompt, dai), c(a.prompt, [dai[0].replace('5', '6'), ...dai.slice(1)])), 'p', 'đổi con số là đổi ý');
  assert.equal(soSanhCau(a, c(a.prompt, ['one', 'two', 'three', 'four'], [1])), 0);
  // Chép thêm phần đề bị thiếu: vẫn là câu đó khi đề cũ còn nguyên và phương án y hệt; phương án khác thì không.
  const thieu = c('A migration file starts with these two lines: SET lock_timeout', dai);
  const du = c(`${thieu.prompt}. A colleague argues the first line is pointless because the statement itself is metadata-only and finishes in milliseconds. What is the counter-argument here?`, dai);
  assert.equal(soSanhCau(thieu, du), null);
  assert.equal(soSanhCau(thieu, { ...du, options: dai.map((x) => `${x} indeed`) }), 0);
  // "<" và "\\le" chuẩn hoá thành một: đổi chỗ hai phương án đó vẫn phải thấy là đổi chỗ.
  assert.deepEqual(soSanhCau(c(a.prompt, ['$x<5$', '$x\\le 5$'], [0]), c(a.prompt, ['$x\\le 5$', '$x<5$'], [1])), [1, 0]);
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
  // Vừa chèn đầu đề vừa sửa câu cuối: câu cuối không được bị xoá rồi tạo lại (mất bookmark).
  const D = q('Câu cuối nói về giao thức TCP và cách bắt tay ba bước', 'SYN', 'ACK', 'FIN');
  assert.deepEqual(ghepCau([A, B, D], [M, A, B, q('Câu cuối nói về giao thức TCP và cách bắt tay ba bước của nó', 'SYN', 'ACK', 'RST')]), [-1, 0, 1, 2]);
  // Chép thêm một câu và bỏ một câu cùng khuôn: bản chép là câu mới, không nhận mã của câu vừa bỏ.
  assert.deepEqual(ghepCau([A, D, B], [A, A, B]), [0, -1, 2]);
  // Đề bài chung chung giống hệt nhau: phân biệt bằng phương án, không lấy câu đầu tiên gặp.
  const X = q('Chọn câu đúng', 'mèo', 'chó', 'gà'); const Y = q('Chọn câu đúng', 'bàn', 'ghế', 'tủ');
  assert.deepEqual(ghepCau([X, Y], [q('Chọn câu đúng', 'bàn', 'ghế', 'giường')]), [1]);
});

test('soSanhDe: câu cùng khuôn hỏi bị dịch chỗ không được tưởng là sửa chữ', () => {
  const k = (x, key) => c(`Choose the best word to fill in the blank of sentence ${x}`, ['a', 'b', 'c', 'd'], [key]);
  const [A, B, C, D] = [k('one', 0), k('two', 0), k('three', 0), k('four', 0)];
  assert.deepEqual(soSanhDe([A, B, C, D], [A, B, C, D]), {});
  assert.deepEqual(soSanhDe([A, B, C, D], [B, C, D]), { 0: 0, 1: 0, 2: 0 });
  assert.deepEqual(soSanhDe([A, B, C, D], [A, C, B, D]), { 1: 0, 2: 0 });
  assert.deepEqual(soSanhDe([A, B, C, D], [A, B, k('three (fixed)', 0), D]), {});
});

test('hoanViCuaSeed: sửa chính tả đề bài cùng lúc đổi thứ tự phương án vẫn phải đổi chỉ số lượt cũ', () => {
  const a = c('Which keyword declares a constant in JavaScript?', ['let', 'const', 'var', 'static'], [1]);
  assert.deepEqual(hoanViCuaSeed(a, c('Which keyword declares a constant in JavaScript code?', ['const', 'let', 'var', 'static'], [0])), [1, 0, 2, 3]);
  assert.equal(hoanViCuaSeed(a, a), null);
  // Hai câu khác nhau cùng bộ Đúng/Sai đảo chỗ: không phải đổi thứ tự.
  assert.equal(hoanViCuaSeed(c('HTTP is stateless', ['True', 'False'], [0]), c('A process owns its threads', ['False', 'True'], [1])), null);
});
