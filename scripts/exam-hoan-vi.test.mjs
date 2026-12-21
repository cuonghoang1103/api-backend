// Đổi thứ tự phương án mà lượt thi cũ vẫn đúng (WEB-23). Chạy: node --test scripts/exam-hoan-vi.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { doiLuot, ghiChuBinhLuan, timHoanVi } from './_exam-hoan-vi.mjs';

const o = (...a) => a.map((text) => ({ text }));

test('timHoanVi: chỉ nhận cùng bộ chữ khác thứ tự', () => {
  assert.deepEqual(timHoanVi(o('a', 'b', 'c'), o('c', 'a', 'b')), [1, 2, 0]);
  assert.equal(timHoanVi(o('a', 'b'), o('a', 'b')), null);
  assert.equal(timHoanVi(o('a', 'b'), o('b', 'x')), null);
  assert.equal(timHoanVi(o('a', 'a'), o('a', 'a')), null);
  assert.equal(timHoanVi(null, o('a')), null);
});

test('doiLuot: đổi answers + feedback của đúng câu, giữ câu khác và câu CODE', () => {
  const l = { answers: { 1: [0, 2], 2: [1], 3: 'code' }, feedback: { correctCount: 1, perQuestion: [{ questionId: 1, correct: true, selected: [0, 2] }, { questionId: 2, selected: [1] }, { questionId: 3, kind: 'CODE' }] } };
  const m = doiLuot(l, new Map([[1, [2, 1, 0]]]));
  assert.deepEqual(m.answers, { 1: [0, 2], 2: [1], 3: 'code' });
  const m2 = doiLuot(l, new Map([[1, [3, 0, 1, 2]]]));
  assert.deepEqual(m2.answers[1], [1, 3]);
  assert.deepEqual(m2.feedback.perQuestion.map((p) => p.selected), [[1, 3], [1], undefined]);
  assert.equal(m2.feedback.correctCount, 1);
  assert.deepEqual(l.answers[1], [0, 2]);
  assert.equal(doiLuot({ answers: { 9: [1] }, feedback: null }, new Map([[1, [1, 0]]])), null);
});

test('ghiChuBinhLuan: thêm một lần, gộp khi đổi tiếp, bỏ khi về thứ tự gốc', () => {
  const g = '**Hỏi:** Câu này làm như nào?\n\n**CuongMini trả lời:**\nĐáp án A đúng.';
  const m1 = ghiChuBinhLuan(g, [2, 0, 1]);
  assert.match(m1, /A → C, B → A, C → B\.\n\nĐáp án A đúng\.$/);
  assert.match(m1, /^\*\*Hỏi:\*\* ([\s\S]*?)\n\n\*\*CuongMini trả lời:\*\*\n([\s\S]*)$/);
  assert.match(ghiChuBinhLuan(m1, [1, 0, 2]), /A → C, B → B, C → A\.\n\nĐáp án A đúng\.$/);
  assert.equal(ghiChuBinhLuan(m1, [1, 2, 0]), g);
  assert.equal(ghiChuBinhLuan('**Hỏi:** x\n\n**CuongMini trả lời:**\nkhông nhắc chữ cái', [1, 0]), null);
  assert.equal(ghiChuBinhLuan('**Hỏi:** Cho ví dụ tương tự để luyện thêm\n\n**CuongMini trả lời:**\nĐáp án A', [1, 0]), null);
});
