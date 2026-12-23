/** npx tsx --test frontend/src/components/dev-lab/engine/sql.test.ts · mong đợi = output thật của PostgreSQL 14.19 */
import assert from 'node:assert/strict';
import test from 'node:test';
import { BAI_NOI, CAY, EXPLAIN, ghep, gom, quet, SO_TRANG, TIM, TRANG } from './sql';

const cuoi = <T>(a: T[]) => a[a.length - 1];
test('INNER và LEFT JOIN ra đúng như PostgreSQL', () => {
  assert.deepEqual(cuoi(ghep(BAI_NOI['khach-don'], 'inner')).ra, [['An', 101, 300], ['An', 102, 500], ['Bình', 103, 200]]);
  assert.deepEqual(cuoi(ghep(BAI_NOI['khach-don'], 'left')).ra, [['An', 101, 300], ['An', 102, 500], ['Bình', 103, 200], ['Chi', null, null]]);
  assert.ok(ghep(BAI_NOI['khach-don'], 'left').some((a) => a.khop === 'null'), 'có cặp so với NULL');
});
test('nhân dòng khi khoá trùng: đơn 101 ra hai lần, cộng total bị thừa', () => {
  const a = cuoi(ghep(BAI_NOI['don-tra'], 'inner')); assert.deepEqual(a.ra, [[101, 300, 100], [101, 300, 200], [102, 500, 500]]);
  assert.match(a.ev[1], /1100/); assert.match(a.ev[1], /800/);
});
test('GROUP BY ra đúng như PostgreSQL, kể cả count của NULL', () => {
  const { vao, anh } = gom(); assert.equal(vao.length, 4);
  assert.deepEqual(cuoi(anh).nhom.map((n) => [n.ten, n.dem, n.demId, n.tong]), [['An', 2, 2, 800], ['Bình', 1, 1, 200], ['Chi', 1, 0, null]]);
});
test('Seq Scan đọc hết bảng dù đã thấy; LIMIT 1 dừng sớm; Index Scan đọc 4 trang', () => {
  assert.deepEqual(TRANG.flat().sort((a, b) => a - b), Array.from({ length: 48 }, (_, i) => i + 1));
  const t = TRANG.findIndex((x) => x.includes(TIM)); assert.ok(t > 1 && t < SO_TRANG - 2, `trang ${t}`);
  const s = quet('seq'); assert.equal(cuoi(s).daDoc, SO_TRANG); assert.equal(cuoi(s).thay.length, 1); assert.ok(s.some((a) => a.thay.length === 1 && a.daDoc < SO_TRANG));
  assert.equal(cuoi(quet('limit')).daDoc, t + 1);
  const i = cuoi(quet('index')); assert.equal(i.daDoc, 4); assert.equal(TRANG[i.thay[0][0]][i.thay[0][1]], TIM); assert.equal(CAY.nhanh[i.nhanh!].la[i.la!].khoa.includes(TIM), true);
  assert.equal(cuoi(quet('rong')).thay.length, 43);
});
test('EXPLAIN: chữ cần nhìn có trong output', () => { for (const x of Object.values(EXPLAIN)) for (const n of x.nhin) assert.ok(x.ra.includes(n), n); });
