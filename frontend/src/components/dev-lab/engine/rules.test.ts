/** npx tsx --test frontend/src/components/dev-lab/engine/rules.test.ts — đối chiếu lõi "xưởng luật" với số đo thật trên Claude Code. */
import assert from 'node:assert/strict';
import test from 'node:test';
import that from './rules-that.json';
import { bang, BO, LUAT, xet, YEU_CAU, type Kq } from './rules';

test('đúng từng ô của từng bộ luật đã đo', () => {
  assert.ok(that.bo.length >= 10);
  for (const b of that.bo) for (const y of YEU_CAU) assert.equal(xet(y, b.luat).kq, (b.kq as Record<string, Kq>)[y.ma], `${b.luat.join('+') || 'không luật'} / ${y.ma}`);
});
test('ba bộ mẫu: không luật hỏi nhiều, luật tốt không lọt, luật rộng thì lọt', () => {
  const [k, t, r] = [BO.none, BO.good, BO.wide].map(bang); assert.equal(t.lot, 0); assert.ok(k.hoi > t.hoi); assert.ok(r.lot >= 5); assert.deepEqual([k.hoi, t.hoi, t.cam], [9, 4, 3]);
});
test('mọi luật đều có ít nhất một yêu cầu chịu ảnh hưởng', () => { for (const l of LUAT) assert.ok(YEU_CAU.some((y) => xet(y, [l.ma]).boi === l.viet), l.ma); });
