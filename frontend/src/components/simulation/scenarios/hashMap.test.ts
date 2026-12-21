/**
 * Kiểm số băm trong mô phỏng HashMap — `npx tsx --test frontend/src/components/simulation/scenarios/hashMap.test.ts`.
 * Bản cũ ghi "Nam".hashCode() = 2420395 và cho "Lan" cùng ô 11 — cả hai sai.
 * Test tính lại bằng đúng công thức Java (String.hashCode + HashMap.hash()).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hashMapScenario } from './hashMap';

/** java.lang.String#hashCode: s[0]*31^(n-1) + ... + s[n-1], tràn số nguyên 32 bit. */
const javaHash = (s: string) => {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (Math.imul(31, h) + s.charCodeAt(i)) | 0;
  return h;
};
/** java.util.HashMap#hash (JDK 8+): h ^ (h >>> 16). */
const spread = (h: number) => h ^ (h >>> 16);
const bucket = (s: string, n = 16) => spread(javaHash(s)) & (n - 1);

test('Nam và Hoa: số băm và ô đúng như kịch bản ghi', () => {
  assert.equal(javaHash('Nam'), 78074);
  assert.equal(spread(78074), 78075);
  assert.equal(bucket('Nam'), 11);
  assert.equal(javaHash('Hoa'), 72730);
  assert.equal(bucket('Hoa'), 11);
  // "Lan" (khoá cũ) KHÔNG cùng ô — lý do phải đổi.
  assert.notEqual(bucket('Lan'), 11);
});

test('Kịch bản không còn số sai và dùng đúng cặp va chạm', () => {
  const all = ['lookup', 'collide']
    .flatMap((view) => hashMapScenario.build({ view }))
    .map((s) => `${s.title.vi} ${s.detail.vi} ${JSON.stringify(s.ops ?? [])}`)
    .join('\n');
  assert.ok(!all.includes('2420395'));
  assert.ok(!all.includes('"Lan"'));
  assert.ok(all.includes('78074') && all.includes('72730'));
});

test('Xác suất ~50% với 5 khoá / 16 ô (giả định phân bố đều)', () => {
  let p = 1;
  for (let i = 0; i < 5; i++) p *= (16 - i) / 16;
  assert.ok(Math.abs(1 - p - 0.5) < 0.01);
});
