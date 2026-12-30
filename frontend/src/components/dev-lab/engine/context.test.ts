/** npx tsx --test frontend/src/components/dev-lab/engine/context.test.ts */
import assert from 'node:assert/strict';
import test from 'node:test';
import { GON, LUOI, NEN, tinh, VIEC } from './context';

test('chưa làm gì: túi chỉ có phần nền', () => assert.deepEqual(tinh([]), { mon: [], tui: NEN, gui: 0, dinh: NEN, luat: null }));
test('cách lười: túi đầy hơn, gửi nhiều hơn cách gọn', () => { const a = tinh(LUOI), b = tinh(GON); assert.ok(a.tui > b.tui + 30 && a.gui > b.gui); assert.equal(a.tui, 89.6); });
test('dặn trong chat rồi /clear hoặc /compact thì câu dặn rơi, ghi vào tệp thì còn', () => {
  assert.equal(tinh([0, 0, 0, 0, 0, 2]).luat, 'mat'); assert.equal(tinh([0, 0, 0, 0, 0, 1]).luat, 'mat'); assert.equal(tinh([0, 0, 0, 0, 0, 0]).luat, 'chat'); assert.equal(tinh([1, 0, 0, 0, 0, 2]).luat, 'tep');
});
test('/btw có gửi nhưng không giữ', () => { const a = tinh([1, 1, 1, 1]), b = tinh([1, 1, 1, 1, 1]); assert.equal(a.tui, b.tui); assert.ok(b.gui > a.gui); });
test('nén cũng tốn một lượt gửi cả túi', () => assert.ok(tinh([0, 0, 0, 0, 0, 1]).gui > tinh([0, 0, 0, 0, 0, 2]).gui));
test('đủ hai thứ tiếng', () => { for (const v of VIEC) for (const h of [v.ten, ...v.cach.flatMap((c) => [c.chu, c.sau])]) assert.ok(h[0] && h[1]); });
