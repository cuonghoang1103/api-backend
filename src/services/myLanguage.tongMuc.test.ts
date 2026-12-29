/** Sảnh ngoại ngữ: mẫu số và số đã học phải đếm cùng một tập loại mục (DOCNGHE2912). */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { tongMucTienDo } from './myLanguage.service.js';

test('tổng đếm đủ mọi loại mục mà số đã học đếm, gồm cả bài đọc', () => {
  const cot = { VOCAB: 'words', ALPHABET: 'alphabet', GRAMMAR: 'grammar', LISTENING: 'listening', CONVERSATION: 'conversation', READING: 'reading', QNA: 'qna' } as const;
  const src = readFileSync(path.join(process.cwd(), 'src/services/myLanguage.service.ts'), 'utf8');
  const than = src.slice(src.indexOf('async function tienDoTheoTieng'), src.indexOf('export const tongMucTienDo'));
  const loai = [...new Set([...than.matchAll(/p\.item_type = '(\w+)' AND \w\.id/g)].map((m) => m[1]!))].sort();
  assert.deepEqual(loai, Object.keys(cot).sort());
  const khong = { words: 0, alphabet: 0, grammar: 0, listening: 0, conversation: 0, reading: 0, qna: 0 };
  for (const l of loai) assert.equal(tongMucTienDo({ ...khong, [cot[l as keyof typeof cot]]: 3 }), 3, l);
});
