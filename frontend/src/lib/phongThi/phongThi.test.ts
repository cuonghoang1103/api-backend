/** cd frontend && npx tsx --test src/lib/phongThi/phongThi.test.ts */
import assert from 'node:assert/strict';
import { it } from 'node:test';
import { maTrongLoiGiai } from './maTrongLoiGiai';
import { chuoiTim, goiYMa, khop, tachTu } from './timMon';

const mon = (ma: string, en: string, vi: string, ky: number, them = '') => ({ ma, c: chuoiTim([ma, en, vi, `ky${ky}`, them]) });
const DS = [
  mon('CSD201', 'Data Structures and Algorithms', 'Cấu trúc dữ liệu và giải thuật', 3, 'SP26 SU26'),
  mon('FER202', 'Front-End Web Development with React', 'Lập trình giao diện web với React', 5, 'SP26 SU26'),
  mon('MAD101', 'Discrete Mathematics', 'Toán rời rạc', 2),
  mon('SDN302', 'Server-Side Development with Node.js', 'Lập trình máy chủ với Node.js', 7),
  mon('PRF192', 'Programming Fundamentals', 'Nhập môn lập trình C', 1),
  mon('AET102c', 'Aesthetic', 'Mỹ học', 8),
];
const tim = (q: string) => DS.filter((m) => khop(m.c, tachTu(q))).map((m) => m.ma);

it('EX-04: sáu câu tìm của bản kiểm đều ra đúng môn', () => {
  assert.deepEqual(tim('CSD 201'), ['CSD201']);
  assert.deepEqual(tim('FER202 SP26'), ['FER202']);
  assert.deepEqual(tim('cấu trúc dữ liệu'), ['CSD201']);
  assert.deepEqual(tim('cau truc du lieu'), ['CSD201']);
  assert.deepEqual(tim('toán rời rạc'), ['MAD101']);
  assert.deepEqual(tim('csd21'), []);
  assert.equal(goiYMa(tachTu('csd21'), DS.map((m) => m.ma)), 'CSD201');
});
it('kỳ, thứ tự từ, mã có chữ c, chữ ngắn', () => {
  assert.deepEqual(tim('react kỳ 5'), ['FER202']);
  assert.deepEqual(tim('term 5'), ['FER202']);
  assert.deepEqual(tim('giải thuật cấu trúc'), ['CSD201']);
  assert.deepEqual(tim('aet102c'), ['AET102c']);
  assert.deepEqual(tim('AET102C'), ['AET102c']);
  assert.deepEqual(tim('node.js'), ['SDN302']);
  assert.deepEqual(tim('lập trình c'), ['PRF192']);
  assert.equal(goiYMa(tachTu('fre202'), DS.map((m) => m.ma)), 'FER202');
  assert.equal(goiYMa(tachTu('khong co'), DS.map((m) => m.ma)), null);
});
it('EX-13: lời giải không còn thẻ thô', () => {
  assert.equal(maTrongLoiGiai('dùng &lt;code&gt;useState&lt;/code&gt; và `useRef`'), 'dùng <code>useState</code> và <code>useRef</code>');
  assert.equal(maTrongLoiGiai('<code>a`b`</code> &lt;b&gt;'), '<code>a`b`</code> &lt;b&gt;');
  assert.equal(maTrongLoiGiai('&lt;code&gt;&lt;Route&gt;&lt;/code&gt;'), '<code>&lt;Route&gt;</code>');
  assert.equal(maTrongLoiGiai('<pre>x = `1`</pre> `y`'), '<pre>x = `1`</pre> <code>y</code>');
});
