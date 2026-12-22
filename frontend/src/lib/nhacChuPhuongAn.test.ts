import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { nhacChuPhuongAn } from './nhacChuPhuongAn';
import { thuTuHienThi } from '../app/courses/[slug]/learn/quizLogic';
import { buildPaper, displayAnswer, gradeItem, validateQuestion, type BankQuestion } from '../../../src/services/work/quizRules';

const OP = ['Disk I/O', 'The network round trip', 'JSON', 'Waiting for the thread'];
const c = (explanation: string, question = 'Where did the time go?|||Thời gian đi đâu?', options: string[] = OP) => ({ question, options, explanation });

test('lời giải gọi phương án bằng chữ cái ⇒ giữ thứ tự', () => {
  for (const e of [
    'B is right: the network dominates.', 'D is wrong because it blocks.', 'So the write waits. C is the most tempting wrong option.', 'B đúng (chạy thật: chay/x).',
    'Mạng là chi phí chính. C là phương án hấp dẫn nhất.', 'A là bẫy: nhiều người tưởng vậy.', 'Vì thế nên D sai.', 'B quên rằng khoá đã hết hạn.', 'B forgets that OPEN is final.',
    'It keeps the lock. C and D publish the mistake.', 'A, B và C vẫn dùng chuỗi định dạng.', 'Replaying (A) would hide the bug.', 'Lỗi đệm (C) chỉ ảnh hưởng thẳng hàng.', 'The tempting wrong option is B: it retries.',
    'phương án dễ chọn nhầm nhất là B: R2 miễn phí.', 'It covers both (ruling out D) by checking rows.', 'Never do that, so B is impossible.', 'Option C is a trap.', 'Đáp án D đúng.', 'options a and b both end at 26', 'phương án b sai',
    'Lost data.|||Mất dữ liệu. D sai hẳn.', 'A: 720 is not a range. B: two plain numbers.', '**B is correct**: real run.',
  ]) assert.ok(nhacChuPhuongAn(c(e)), e);
});

test('đề hoặc phương án nhắc phương án khác ⇒ giữ thứ tự', () => {
  assert.ok(nhacChuPhuongAn(c('', 'Why is option A wrong?')));
  for (const o of ['A and B', 'Cả A và B', 'Both A and C', 'Tất cả các ý trên', 'None of the above', 'Chỉ A'])
    assert.ok(nhacChuPhuongAn(c('', undefined, [...OP.slice(0, 3), o])), o);
});

test('KHÔNG nhận nhầm: mạo từ, tên ngôn ngữ, vitamin, lớp mạng, điểm chữ, toán, thực thể của đề', () => {
  for (const [e, q] of [
    ['A teammate restarts it. A hash is one-way. A 40-second preStop delays the kill.'], ['The kernel is written in C. In C, arrays do not check bounds.'], ['Thiếu vitamin C thì chảy máu chân răng.'],
    ['10.0.0.0/8 thuộc lớp A mạng, còn 192.168.1.0 thuộc lớp C.'], ['He got grade A. Điểm A là cao nhất.'], ['Answer a question first, then the choice a user made is saved.'], ['The answer is a round trip.|||Phương án này dùng mạng.'],
    ['P(A ∩ B) = P(A)·P(B).', 'Two independent events A and B satisfy?'], ['B gửi SYN-ACK, rồi A trả lời.', 'Máy A mở kết nối TCP tới máy B. Gói thứ hai là gì?'], ['A 比 B + tính từ.', 'Cấu trúc so sánh nào đúng?'],
    ['The plan uses a B-tree index and Plan B. C++ and C# differ.'], ['Kết quả (x − 1)eˣ + C.'], ['A/B testing splits traffic.'], ['Bên A trả tiền, Bên B giao hàng.'], ['Mức ASIL D nghiêm ngặt nhất.'],
  ] as [string, string?][]) assert.ok(!nhacChuPhuongAn(c(e, q)), e);
});

test('câu nhắc chữ thì quiz trong bài hiện đúng thứ tự gốc; câu thường vẫn xáo', () => {
  const q = { id: 'q1', question: 'Why?', options: OP, correctIndex: 1, points: 1 };
  for (let h = 0; h < 30; h++) assert.deepEqual(thuTuHienThi({ ...q, explanation: 'B is right.' }, h), [0, 1, 2, 3]);
  assert.ok(new Set(Array.from({ length: 30 }, (_, h) => thuTuHienThi({ ...q, explanation: 'The network dominates.' }, h).join())).size > 5);
});

test('quiz lớp học: câu nhắc chữ giữ thứ tự soạn, chấm vẫn đúng', () => {
  const cau = (explanation: string): BankQuestion => {
    const { q, errors } = validateQuestion({ type: 'SINGLE', topic: 't', prompt: 'Why?', points: 1, options: OP, answer: { correct: ['o2'] }, explanation });
    assert.deepEqual(errors, []);
    return { ...q!, id: 1 };
  };
  const de = (e: string, seed: number) => buildPaper([{ kind: 'Q', questionId: 1 }], [cau(e)], { shuffleQuestions: true, shuffleOptions: true }, seed).paper[0]!;
  for (let s = 1; s < 30; s++) {
    const p = de('B is right.', s);
    assert.deepEqual(p.options!.map((o) => o.text), OP);
    assert.deepEqual(displayAnswer(p).correct, [p.options![1]!.id]);
    assert.equal(gradeItem(p, { choice: p.options![1]!.id }).earned, 1);
  }
  assert.ok(new Set(Array.from({ length: 30 }, (_, s) => de('Network.', s + 1).options!.map((o) => o.text).join())).size > 5);
});

test('hai bản (frontend, backend) giống hệt', () => {
  const goc = new URL('../../../', import.meta.url);
  assert.equal(readFileSync(new URL('frontend/src/lib/nhacChuPhuongAn.ts', goc), 'utf8'), readFileSync(new URL('src/utils/nhacChuPhuongAn.ts', goc), 'utf8'));
});
