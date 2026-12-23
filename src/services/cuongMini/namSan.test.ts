import { test } from 'node:test';
import assert from 'node:assert/strict';
import { namSan } from './namSan.js';

test('nạp sẵn: một thứ hỏng không chặn thứ sau, và không ném', async () => {
  const thu: string[] = [];
  const xong = await namSan([
    { ten: 'a', chay: async () => { thu.push('a'); } },
    { ten: 'b', chay: async () => { thu.push('b'); throw new Error('hỏng'); } },
    { ten: 'c', chay: async () => { thu.push('c'); } },
  ]);
  assert.deepEqual(thu, ['a', 'b', 'c']); assert.deepEqual(xong, ['a', 'c']);
});
