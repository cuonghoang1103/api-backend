/** Phép soát con số trong ví dụ Code Lab + bản vá đề CSDL (WEB-64). `npx tsx --test scripts/codelab-ra-vi-du.test.mjs` */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { docThoai, lamTron, phepTinhSai, soatViDu, tinh } from './lib/codelab-so-vi-du.mjs';
import { docDanhSach, vaViDu } from './codelab-sua-vi-du.mjs';

const GOC = { input: '10.5\n4.25', output: 'Area: 44.62\nPerimeter: 29.50\nDiagonal: 11.34', explanation: 'Area = 10.5 × 4.25 = 44.625 → 44.63, Diagonal = √(110.25+18.0625) = √128.3125 ≈ 11.33' };

test('đề hình chữ nhật: bắt được cả đường chéo lẫn diện tích', () => {
  assert.deepEqual(soatViDu(GOC), ['đầu ra ghi 44.62, giải thích ghi 44.63', 'đầu ra ghi 11.34, giải thích ghi 11.33']);
  assert.deepEqual(soatViDu({ ...GOC, output: GOC.output.replace('11.34', '11.33'), explanation: GOC.explanation.replace('44.63', '44.62') }), []);
});

test('làm tròn: nửa về chẵn (Python) và nửa lên (Java) đều được', () => {
  assert.deepEqual([...lamTron(44.625, 2)].sort(), ['44.62', '44.63']);
  assert.deepEqual([...lamTron(128.3125 ** 0.5, 2)], ['11.33']);
  assert.equal(tinh('(1 + 2) × 3 ^ 2'), 27); assert.equal(tinh('√16 + 1'), 5); assert.equal(tinh('π × 2'), null);
});

test('phép tính sai thì báo', () => {
  for (const [chu, dung] of [['11+13+17+19+23+29 = 142', '112'], ['2×29.99 + 99.99 = 159.98', '159.97'], ['20+50=80', '70']]) assert.equal(phepTinhSai(chu)[0]?.dung, dung, chu);
});

test('không báo nhầm', () => {
  for (const chu of ['Area = π × 5² = 78.54', 'F × 9/5 + 32 = 212', '8 ^ 7 = 15', '7 / 2 = 3', '(5 * 3) - (10 / 2) = 15 - 5 = 10', 'the sum modulo 10^9+7 = 39', 'sum of indices 0-4 = 15', '1/2 * 2/3 = 1/3', '1/3 / 1/6 = 2', '0x60 = 96', '10 / 3 = 3.33', 'x + 1 = 5']) assert.deepEqual(phepTinhSai(chu), [], chu);
  assert.deepEqual(soatViDu({ input: 'WITHDRAW 0.01', output: '0.00', explanation: '0.01 is denied' }), []);
});

test('lời máy sinh đề tự nói', () => {
  assert.ok(docThoai('= 9500... Wait, let me recalculate'));
  assert.equal(docThoai('Wait for the lock, then let the worker continue'), null);
});

test('bản vá: khớp thì sửa, sửa rồi thì thôi, lệch thì để nguyên', () => {
  const muc = [{ viDu: 1, truong: 'output', cu: 'a', moi: 'b' }]; const goc = [{ input: '1', output: 'a' }];
  const r = vaViDu(goc, muc); assert.equal(r.moi[0].output, 'b'); assert.equal(goc[0].output, 'a'); assert.equal(r.sua, 1);
  assert.deepEqual([vaViDu(r.moi, muc).sua, vaViDu(r.moi, muc).daXong], [0, 1]);
  const l = vaViDu([{ output: 'c' }], muc); assert.deepEqual([l.sua, l.moi[0].output, l.lech.length], [0, 'c', 1]);
  assert.equal(vaViDu(null, muc).lech.length, 1);
});

test('danh sách vá: đủ ô, không trùng, chữ mới không còn lỗi soát được', () => {
  const ds = docDanhSach(); assert.ok(ds.length > 50);
  assert.equal(new Set(ds.map((m) => `${m.slug}/${m.viDu}/${m.truong}`)).size, ds.length);
  for (const m of ds) { assert.ok(['input', 'output', 'explanation'].includes(m.truong) && m.viDu > 0 && m.cu !== m.moi && m.moi, m.slug); assert.deepEqual(soatViDu({ [m.truong]: m.moi }), [], `${m.slug} ví dụ ${m.viDu}`); }
});
