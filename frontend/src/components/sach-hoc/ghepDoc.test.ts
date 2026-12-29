/** Câu mẫu đọc lên sau khi xếp đúng. Chạy từ gốc repo: npx tsx --test frontend/src/components/sach-hoc/ghepDoc.test.ts */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { ghepDoc } from './ghepDoc';

test('tiếng Anh: có dấu cách giữa các mảnh, không cách trước dấu câu', () => {
  assert.equal(ghepDoc(['Did', 'you', 'say', 'five', 'or', 'nine?']), 'Did you say five or nine?');
  assert.equal(ghepDoc(['I got', 'the time,', 'but not', 'the place', '.']), 'I got the time, but not the place.');
  assert.equal(ghepDoc([' It ', 'takes']), 'It takes');
});

test('tiếng Nhật, tiếng Trung: ghép liền, kể cả khi có tên chữ Latin', () => {
  assert.equal(ghepDoc(['わたしは', '学生', 'です。']), 'わたしは学生です。');
  assert.equal(ghepDoc(['我', '在', '学校', '。']), '我在学校。');
  assert.equal(ghepDoc(['Lan', 'さんは', 'コーヒー', 'を', '飲みます']), 'Lanさんはコーヒーを飲みます');
});

test('mảnh có phiên âm: vẫn ghép liền và giữ nguyên phiên âm', () => {
  assert.equal(ghepDoc(['{我|wǒ}', '{很|hěn}', '{好|hǎo}']), '{我|wǒ}{很|hěn}{好|hǎo}');
  assert.equal(ghepDoc(['{学生|がくせい}', 'です。']), '{学生|がくせい}です。');
});

test('Blocks2 đọc mẫu bằng ghepDoc, còn so đáp án vẫn bỏ hết dấu cách', () => {
  const m = readFileSync('frontend/src/components/sach-hoc/Blocks2.tsx', 'utf8');
  assert.ok(m.includes('play({ text: ghepDoc(it.answer) })'));
  assert.ok(m.includes("a.join('').replace(/\\s+/g, '')"));
});

test('rỗng thì trả rỗng', () => assert.equal(ghepDoc([]), ''));
