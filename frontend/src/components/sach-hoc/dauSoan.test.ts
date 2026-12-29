import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
// @ts-expect-error — Node chạy thẳng tệp .ts (strip-types) nên phải ghi đuôi .ts; tsc của Next không cho.
import { coDauSoan } from './dauSoan.ts';

test('nhận ra chữ đậm và furigana, không nhầm dấu thường', () => {
  for (const t of ['đọc **nối** và **nhẹ**', '{日本語|にほんご}が{上手|じょうず}ですね']) assert.equal(coDauSoan(t), true, t);
  for (const t of ['5*3*2', 'S + V + O', 'péngyou*', '{a}', 'a | b', '** một mình']) assert.equal(coDauSoan(t), false, t);
});

test('ô tiêu đề, gợi ý, công thức không in thẳng ký hiệu soạn bài', () => {
  const doc = (t: string) => readFileSync(path.join(import.meta.dirname, t), 'utf8');
  const b = doc('Blocks.tsx') + doc('Blocks2.tsx') + doc('WriteBlock.tsx') + doc('TongQuan.tsx');
  assert.doesNotMatch(b, />(?:✍️ )?\{(?:b|box|q)\.(?:title|text)\}</);
  assert.match(doc('vo/khoiTrung.tsx'), /function ChuHan[\s\S]{0,120}coDauSoan\(text\)/);
});
