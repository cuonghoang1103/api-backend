/** Nhịp gọi web của các kịch bản rà. `npx tsx --test scripts/lib/goi-web.test.mjs` */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { DungRa, NGHI_MS, TOI_DA, taoGoiWeb } from './goi-web.mjs';

const ok = { status: 200, ok: true, json: async () => ({ data: 1 }) };
test('mức mặc định: 2,5 giây một lượt, 300 lượt', () => { assert.ok(NGHI_MS >= 2500); assert.ok(TOI_DA <= 300); });

test('429 là dừng hẳn: không gọi thêm lần nào', async () => {
  let n = 0; const goi = taoGoiWeb('', { nghi: 0, tai: async () => { n += 1; return n === 2 ? { status: 429, ok: false } : ok; } });
  assert.equal(await goi('/a'), 1); await assert.rejects(goi('/b'), DungRa); await assert.rejects(goi('/c'), DungRa); assert.equal(n, 2);
});

test('đủ số lượt thì dừng; có nghỉ giữa hai lượt', async () => {
  const luc = []; const goi = taoGoiWeb('', { nghi: 40, toiDa: 2, tai: async () => { luc.push(Date.now()); return ok; } });
  await goi('/a'); await goi('/b'); await assert.rejects(goi('/c'), DungRa); assert.ok(luc.length === 2 && luc[1] - luc[0] >= 38);
});

test('hai kịch bản rà chỉ gọi web qua hàm này', () => {
  for (const f of ['../codelab-ra-vi-du.mjs', '../courses-ra-so-chuong.mjs']) assert.equal(/\bfetch\(/.test(fs.readFileSync(new URL(f, import.meta.url), 'utf8')), false, f);
});
