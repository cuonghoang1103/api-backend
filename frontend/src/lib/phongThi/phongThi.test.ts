/** cd frontend && npx tsx --test src/lib/phongThi/phongThi.test.ts */
import assert from 'node:assert/strict';
import { it } from 'node:test';
import { chuyenPhongThi, duongCu } from './duongCu';
import { bangGio, docTraLoi } from './luot';
import { conNgay, ngayVn } from './ngayThi';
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
it('đường cũ của hai trang phòng thi chuyển sang trang môn', () => {
  assert.equal(duongCu({ course: 'CSD201' }), '/exam/CSD201');
  assert.equal(duongCu({ course: 'FER202', tab: 'pe' }), '/exam/FER202?the=pe');
  assert.equal(duongCu({ course: 'JPD113', kind: 'READING' }), '/exam/JPD113?the=fe');
  assert.equal(duongCu({ course: 'FER202', section: '259' }), '/exam/FER202?the=chuong&chuong=259');
  assert.equal(duongCu({}), null);
  assert.equal(duongCu({ course: '//evil.com' }), null);
  assert.equal(duongCu({ course: '123' }), null);
});
it('đồng hồ, bài đã lưu, đếm ngày thi', () => {
  assert.equal(bangGio(3_661_000), '1:01:01');
  assert.equal(bangGio(2_465_000), '41:05');
  assert.equal(bangGio(400), '00:01');
  assert.equal(bangGio(-5), '00:00');
  assert.deepEqual(docTraLoi({ 1: [0, 2], 2: 'mã', 3: null }), { chon: { 1: [0, 2] }, code: { 2: 'mã' } });
  assert.equal(conNgay('2026-12-23', '2027-01-01'), 9);
  assert.equal(ngayVn(new Date('2026-12-22T18:00:00Z')), '2026-12-23');
});
it('middleware: đường cũ đổi sang đường mới, đường mới để yên', () => {
  const d = (u: string) => { const x = new URL(u, 'https://a.b'); return chuyenPhongThi(x.pathname, x.searchParams); };
  assert.deepEqual(['/exam/mo-phong', '/exam/mo-phong?course=CSD201', '/exam/mo-phong/fe/12', '/exam?course=JPD113&kind=READING'].map(d), ['/exam', '/exam/CSD201', '/exam/phong/12', '/exam/JPD113?the=fe']);
  assert.deepEqual(['/exam', '/exam?ky=5&co=pe', '/exam?muc=lich-su', '/exam?course=//evil.com'].map(d), [null, null, null, null]);
});
