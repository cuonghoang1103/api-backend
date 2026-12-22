/** npx tsx --test scripts/exam-de-anh/doc-trang.test.mjs */
import assert from 'node:assert/strict';
import { it } from 'node:test';
import { docTrang, ghepDapAn, giong } from './_doc-trang.mjs';

const T = (...d) => ({ w: 1800, h: 1000, t: d.map(([y, x, s]) => [y, x, s, 300, 40]) });
it('đọc số phương án, số phải chọn, đáp án in sẵn, chỗ cần che', () => {
  const a = docTrang(T([82, 82, 'FER202_SU26_FE | Multiple Choice Question 12'], [216, 86, '(Choose 3 answers)'], [419, 149, 'Which are benefits?'], [477, 142, 'A. State'], [550, 149, 'B. Fast'], [564, 648, 'HAWK'], [616, 148, 'C. Logic'], [640, 170, 'reuse'], [682, 142, 'D. Hooks']));
  assert.deepEqual([a.pa, a.chon, a.dap, a.hoi, a.luaChon[2], a.che], [4, 3, '', 'Which are benefits?', 'Logic reuse', null]);
  const b = docTrang(T([237, 756, '(Choose 1 answer)'], [416, 140, 'Đáp án tham khảo: С'], [495, 322, 'Hỏi gì?'], [580, 324, 'А. x1'], [660, 326, 'B. x2'], [735, 326, 'C. x3'], [817, 327, 'D. x4'], [900, 327, 'E. x5']));
  assert.deepEqual([b.pa, b.dap], [5, 'C']);
  assert.deepEqual(b.che, [0.0778, 0.416, 0.1667, 0.04]);
  const c = docTrang(T([281, 38, 'Đáp án: { A, C}'], [189, 223, 'A. 1'], [281, 226, 'B. 2'], [371, 226, 'C. 3'])); assert.deepEqual([c.dap, c.pa], ['AC', 4]);
  assert.equal(docTrang(T([189, 223, 'A. True'], [281, 226, 'B. False'])).pa, 2);
  assert.equal(docTrang(T([119, 54, 'I. Question 1: 4 marks'], [175, 56, 'Write a story'])).pa, 0);
});
it('ghép đáp án từ câu cùng môn: theo NỘI DUNG phương án, không theo chữ cái; không chắc thì thôi', () => {
  const trang = { hoi: 'Which hook is typically used alongside useSelector to modify the Redux state?', luaChon: ['useState', 'useEffect', 'useDispatch', 'useContext'] };
  const cau = { hoi: 'Which hook is typically used alongside useSelector to modify the Redux state?', luaChon: ['useDispatch', 'useContext', 'useState', 'useEffect'], dung: [0] };
  assert.equal(ghepDapAn(trang, cau), 'C');
  assert.equal(ghepDapAn(trang, { ...cau, luaChon: ['useDispatch', 'useReducer', 'useState', 'useEffect'] }), '');
  assert.equal(ghepDapAn(trang, { ...cau, hoi: 'Which hook reads the Redux state?' }), '');
  assert.ok(giong('To pause the execution', 'To pause thc execution') > 0.8);
});
