/** npx tsx --test frontend/src/components/dev-lab/engine/parallel.test.ts */
import assert from 'node:assert/strict';
import test from 'node:test';
import { CACH, GOP, tinh, VIEC } from './parallel';

test('làm lần lượt: cộng thời gian, không đụng gì', () => assert.deepEqual(tinh([0, 1], 'lan'), { lan: [{ ma: 'huy', tu: 0, den: 31 }, { ma: 'phong', tu: 31, den: 68 }], dung: [], gop: 0, tong: 68, ket: 'tuantu' }));
test('chung thư mục, chung tệp: cả hai chậm hẳn và lẫn vào nhau', () => { const k = tinh([0, 1], 'chung'); assert.equal(k.ket, 'lan-lon'); assert.equal(k.tong, 64); });
test('mỗi việc một worktree nhưng chung tệp: đụng lúc gộp, gần như không nhanh hơn lần lượt', () => { const k = tinh([0, 1], 'rieng'); assert.deepEqual([k.dung.length, k.gop, k.tong, k.ket], [3, GOP, 65, 'dung-do']); assert.ok(tinh([0, 1], 'lan').tong - k.tong < 5); });
test('hai việc khác tệp: song song mới có lời', () => { const k = tinh([1, 2], 'rieng'); assert.deepEqual([k.gop, k.tong, k.ket], [0, 37, 'on']); assert.ok(tinh([1, 2], 'lan').tong - k.tong > 15); });
test('mọi cặp, mọi cách đều ra số hợp lệ và đủ hai thứ tiếng', () => { for (const v of VIEC) assert.ok(v.ten[0] && v.ten[1]); for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) if (a !== b) for (const c of CACH) { const k = tinh([a, b], c); assert.ok(k.tong >= VIEC[a].giay && k.lan.length === 2); } });
