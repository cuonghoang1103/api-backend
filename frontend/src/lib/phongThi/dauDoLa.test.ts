/** npx tsx --test frontend/src/lib/phongThi/dauDoLa.test.ts */
import assert from 'node:assert/strict';
import test from 'node:test';
import { laCongThuc, tachDoLa } from './dauDoLa';

const D = '<span>$</span>';
test('tiền và ký tự in ra: hiện nguyên dấu $', () => {
  for (const [vao, ra] of [
    ['Income over $25,000 is 80%. Of the households surveyed, 60% had incomes over $25,000 and 70% had 2 cars.', `Income over ${D}25,000 is 80%. Of the households surveyed, 60% had incomes over ${D}25,000 and 70% had 2 cars.`],
    ['PV = $1,000 x 3 sides = $3,000. Earned Value (EV) = Side1 100% x $1,000 + Side3 50% x $1,000 = $2,500 - $3,000 = -$500 ($1,000/$600)', `PV = ${D}1,000 x 3 sides = ${D}3,000. Earned Value (EV) = Side1 100% x ${D}1,000 + Side3 50% x ${D}1,000 = ${D}2,500 - ${D}3,000 = -${D}500 (${D}1,000/${D}600)`],
    ['in order: $$$, $$, $, Hello', `in order: ${D.repeat(3)}, ${D.repeat(2)}, ${D}, Hello`],
    ['earns $3,300 per month', `earns ${D}3,300 per month`],
    ['Hello\n$$$\n$$\n$', `Hello\n${D.repeat(3)}\n${D.repeat(2)}\n${D}`],
    ['fun prints "$" three times then "$" once', `fun prints "${D}" three times then "${D}" once`],
    ['R2 costs $4.50/million, S3 costs $5.00/million', `R2 costs ${D}4.50/million, S3 costs ${D}5.00/million`],
    ['<p>trên \\$25.000 mỗi năm</p>', `<p>trên ${D}25.000 mỗi năm</p>`],
  ]) assert.equal(tachDoLa(vao), ra);
});
test('công thức giữ nguyên từng ký tự', () => {
  for (const s of ['$x^2+y^2=5$', '$1$ if $k$ is odd, $0$ if $k$ is even', '$O(n \\log n)$', '$S=\\{HHT, HTT, THT\\}$', '$ab, bc, cd, da$', '$$\\int_0^1 x\\,dx$$', '$P(\\text{at least one head}) = 0.75$', '$n!$ và $\\emptyset$', '$20\\%$ của $50$', '$5\\times6-5-6=19$', '$0.48=0.8\\cdot 0.6$', '$2n$', '$1-x$', '$1/x$', '$1-x$ đến $3-x$', '$1,0,1,1=$', '$13=$D', '$5+$ that $\\to$', '$1+3x$', '$85.18 + 1.51x$', '$0,3x$', '$111=3\\times37$', '$\\{a \\mid a$ chia hết cho 3$\\}$', '$=$ hay $\\ne$', 'không có đô la'])
    assert.equal(tachDoLa(s), s);
});
test('trong <pre>, <code> và trong thuộc tính thẻ: không đụng tới', () => {
  const s = '<code>${a} $b$ c d</code><pre>$ ls\n$ pwd is a command</pre><a href="?x=$1 and more $2">x</a>'; assert.equal(tachDoLa(s), s);
});
test('chuỗi dài không làm treo', () => {
  const t0 = performance.now(); tachDoLa('$' + 'aa bb '.repeat(20_000)); tachDoLa('$1 '.repeat(20_000)); tachDoLa('$a'.repeat(5_000) + '{'.repeat(5_000)); assert.ok(performance.now() - t0 < 2_000, String(performance.now() - t0));
  assert.equal(laCongThuc('x_1'), true);
});
