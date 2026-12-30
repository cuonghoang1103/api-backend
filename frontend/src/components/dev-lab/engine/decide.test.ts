/** npx tsx --test frontend/src/components/dev-lab/engine/decide.test.ts */
import assert from 'node:assert/strict';
import test from 'node:test';
import { DEV_SIMS } from '../../../../../content/_labs.mjs';
import { TINH_HUONG } from './decide';

test('mỗi bước đúng một lựa chọn tốt, đủ hai thứ tiếng', () => {
  for (const [ma, b] of Object.entries(TINH_HUONG)) for (const [i, y] of b.buoc.entries()) {
    assert.equal(y.chon.filter((c) => c.dung).length, 1, `${ma}/${i}`);
    for (const h of [y.ten, y.hoi, ...y.chon.flatMap((c) => [c.chu, c.sau]), b.ten, b.canh, b.ket]) assert.ok(h[0].trim() && h[1].trim(), `${ma}/${i}`);
  }
});
test('đáp án đúng không dồn vào một vị trí', () => {
  for (const [ma, b] of Object.entries(TINH_HUONG)) assert.ok(new Set(b.buoc.map((y) => y.chon.findIndex((c) => c.dung))).size >= 2, ma);
});
test('bộ tình huống khớp danh sách preset', () => assert.deepEqual(Object.keys(TINH_HUONG), (DEV_SIMS as Record<string, string[]>).decide));
