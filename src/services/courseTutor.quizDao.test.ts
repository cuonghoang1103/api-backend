/** Khối quiz đưa cho gia sư: đảo đáp án (22/12/2026) + chưa nộp thì không có đáp án (QUIZLO2212). */
import assert from 'node:assert/strict';
import { it } from 'node:test';
import { boKhoiGap } from './courseTutor.context.js';
import { buildQuizBlock } from './courseTutor.service.js';
import { chamBaiNop, vanTayDe } from './course/nopQuiz.js';
import { buildQuestionBlock } from './examTutor.service.js';

const cau = [{ n: 1, prompt: 'Vì sao?', options: ['Đĩa', 'Mạng', 'JSON'], correctIndexes: [1], explanation: 'Vì vòng mạng.' }];

it('đã nộp: không A/B/C, đáp án đúng trích nguyên văn, có dặn thứ tự khác', () => {
  const s = buildQuizBlock(cau, true);
  assert.match(s, /Đáp án đúng: "Mạng"\n  Giải thích: Vì vòng mạng\./);
  assert.doesNotMatch(s, /^\s*[A-C]\. /m);
  assert.match(s, /THỨ TỰ ĐÁP ÁN TRÊN MÀN HÌNH NGƯỜI HỌC KHÁC/);
});

it('đã nộp: nêu đúng phương án người học đã chọn; bỏ trống thì nói bỏ trống', () => {
  assert.match(buildQuizBlock(cau, true, new Map([[1, [2]]])), /Người học ĐÃ CHỌN: "JSON" \(sai\)/);
  assert.match(buildQuizBlock(cau, true, new Map([[1, [1]]])), /ĐÃ CHỌN: "Mạng" \(đúng\)/);
  assert.match(buildQuizBlock([...cau, { ...cau[0]!, n: 2 }], true, new Map([[1, [1]]])), /Câu 2[\s\S]*\(bỏ trống\)/);
  assert.doesNotMatch(buildQuizBlock(cau, false, new Map([[1, [2]]])), /ĐÃ CHỌN: /);
});

it('chưa nộp: đủ đề + phương án, không đáp án, không lời giải', () => {
  const s = buildQuizBlock(cau, false);
  assert.match(s, /Câu 1: Vì sao\?\n  - Đĩa\n  - Mạng\n  - JSON/);
  assert.doesNotMatch(s, /Đáp án đúng|Giải thích|vòng mạng/);
  assert.match(s, /CHƯA NỘP/);
  /* Đổi đáp án đúng mà khối không đổi một ký tự ⇒ không còn dấu vết nào của đáp án. */
  assert.equal(s, buildQuizBlock([{ ...cau[0], correctIndexes: [2], explanation: 'khác' }], false));
});

it('boKhoiGap bỏ cả khối lồng nhau, giữ phần còn lại', () => {
  assert.equal(boKhoiGap('<p>Đề</p><details><summary>Đáp án</summary><details>sâu</details>1.032</details><p>Hết</p>').replace(/\s+/g, ''), '<p>Đề</p><p>Hết</p>');
});

it('chamBaiNop: chấm theo chỉ số gốc, bỏ mã lạ và rác', () => {
  const qd = { questions: [{ id: 'a', correctIndex: 1 }, { correctIndexes: [0, 2] }, { id: 'e', type: 'ESSAY' }] };
  assert.deepEqual(chamBaiNop(qd, { a: [1], q2: [2, 0], z: [1], e: ['x'] }), { answers: { a: [1], q2: [2, 0] }, correct: 2, total: 2 });
  assert.deepEqual(chamBaiNop(qd, { a: ['1', -1, 1e9] }), { answers: {}, correct: 0, total: 2 });
  assert.deepEqual(chamBaiNop(qd, 'x'), { answers: {}, correct: 0, total: 2 });
  assert.notEqual(vanTayDe(qd), vanTayDe({ questions: [{ id: 'a', correctIndex: 0 }] }));
});

it('phòng thi / luyện chương: lượt "Dịch đề" và "Gợi ý" không kèm đáp án', () => {
  const q = { sortOrder: 0, kind: 'MCQ', prompt: 'P?', options: [{ text: 'x' }, { text: 'y' }], correctIndexes: [1], explanation: 'GT', language: null, starterCode: null, sampleSolution: null, expectedOutput: null, rubric: null };
  assert.match(buildQuestionBlock(q, true), /Đáp án đúng: B\nGiải thích có sẵn: GT/);
  assert.doesNotMatch(buildQuestionBlock(q, true, false), /Đáp án đúng|GT/);
  const code = { ...q, kind: 'CODE', options: null, sampleSolution: 'LOIGIAI', starterCode: 'KHUNG' };
  assert.doesNotMatch(buildQuestionBlock(code, true, false), /LOIGIAI|GT/);
  assert.match(buildQuestionBlock(code, true, false), /KHUNG/);
});
