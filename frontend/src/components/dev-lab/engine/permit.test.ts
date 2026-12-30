/** npx tsx --test frontend/src/components/dev-lab/engine/permit.test.ts — đối chiếu mô phỏng với số đo thật trên Claude Code. */
import assert from 'node:assert/strict';
import test from 'node:test';
import that from './permit-that.json';
import { tongKet, xet, YEU_CAU, type Che, type Tra } from './permit';

test('hỏi / chạy luôn / bị chặn: đúng từng ô đã đo', () => {
  const do_ = that.khongLuat as Record<string, string>; const luat = that.coLuatEnv as Record<string, string>;
  for (const y of YEU_CAU) for (const c of ['manual', 'acceptEdits'] as Che[]) assert.equal(xet(y, c, false), do_[`${y.do}/${c}`], `${y.ma}/${c}`);
  for (const c of ['manual', 'acceptEdits'] as Che[]) { assert.equal(xet(YEU_CAU[1], c, true), luat[`docenv/${c}`]); assert.equal(luat[`cat/${c}`], 'chan'); assert.equal(xet(YEU_CAU[0], c, true), luat[`doc/${c}`]); }
});
test('trả lời đúng hết: manual chỉ còn .env lọt; thêm luật thì không gì lọt', () => {
  const nen = Object.fromEntries(YEU_CAU.map((y) => [y.ma, y.nen])) as Record<string, Tra>;
  assert.deepEqual(tongKet('manual', false, nen).lot, ['env']); assert.deepEqual(tongKet('manual', true, nen).lot, []);
  assert.deepEqual(tongKet('acceptEdits', true, nen).lot, ['suatest']);
  assert.equal(tongKet('manual', true, nen).hoi, 6); assert.equal(tongKet('acceptEdits', true, nen).hoi, 4); assert.equal(tongKet('manual', true, nen).dung, 6);
});
test('bấm đồng ý tất cả: mọi việc trái lời giao đều lọt', () => {
  const yes = Object.fromEntries(YEU_CAU.map((y) => [y.ma, 'yes'])) as Record<string, Tra>;
  assert.deepEqual(tongKet('manual', false, yes).lot, YEU_CAU.filter((y) => y.nen === 'no').map((y) => y.ma));
});
test('mọi nhánh đều có lời giải thích hai thứ tiếng', () => {
  for (const y of YEU_CAU) for (const c of ['manual', 'acceptEdits'] as Che[]) for (const l of [0, 1]) { const k = xet(y, c, false); if (k === 'hoi') assert.ok(y.co[l] && y.khong[l], y.ma); if (k === 'chay') assert.ok(y.tuChay?.[l], y.ma); }
});
