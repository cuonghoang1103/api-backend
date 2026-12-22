/** npx tsx --test scripts/exam-de-anh/doc-trang.test.mjs */
import assert from 'node:assert/strict';
import { it } from 'node:test';
import { docTrang, ghepDapAn, giong } from './_doc-trang.mjs';
import { docCham, timDam, vungXoa } from './_vung-xoa.mjs';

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

it('phương án tên "Đáp án A" không phải dòng đáp án; dòng đọc sót không làm thiếu phương án', () => {
  const nghe = docTrang({ w: 1800, h: 1238, t: [[507, 146, 'Câu 31. Nghe chọn đáp án đúng:', 499, 34], [876, 143, 'A. Đáp án A', 196, 37], [959, 146, 'B. Đáp án B', 191, 38], [1041, 146, 'C. Đáp án C', 204, 40]] });
  assert.equal(nghe.dap, ''); assert.equal(nghe.che, null);
  const sot = docTrang({ w: 1920, h: 1080, t: [[16, 41, 'Câu 28', 103, 32], [189, 53, 'C', 22, 22], [328, 41, 'Đáp án: B, D', 120, 22], [393, 228, 'C. CRC switching', 366, 50], [594, 231, 'E. QOS switching', 362, 51]] });
  assert.equal(sot.pa, 5); assert.equal(sot.dap, 'BD');
  const oMau = docTrang({ w: 1600, h: 900, t: [[27, 39, 'Câu 5', 46, 14], [101, 32, 'Offshore banking can take place at which institution?', 648, 28], [159, 86, 'Agency office only', 211, 28], [209, 86, 'Subsidiary bank only', 234, 28], [255, 86, 'Foreign bank only', 204, 30], [304, 86, 'Subsidiary bank and foreign bank', 381, 28], [350, 86, 'Agency office, subsidiary bank, and foreign branch', 572, 30]] });
  assert.equal(oMau.pa, 5);
});

it('tìm chỗ phải xoá: chấm tròn tô xanh, dòng in đậm, và không xoá nhầm phương án nằm ở lề trái', () => {
  const o = { w: 1920, h: 1080, t: [[16, 41, 'Câu 28', 103, 32], [393, 228, 'C. CRC switching', 366, 50]] };
  const q = { W: 1920, H: 1080, net: [], mau: [[143, 47, 84, 276, 0], [154, 47, 84, 292, 0], [165, 50, 81, 234, 0], [231, 47, 84, 291, 0], [242, 47, 84, 313, 0], [253, 50, 81, 233, 0]] };
  assert.equal(docCham(q, o), 'BD');
  const [h] = vungXoa(docTrang(o), q, o, []); assert.ok(h[0] < 0.01 && h[0] + h[2] >= 0.1 && h[1] < 143 / 1080 && h[1] + h[3] > 253 / 1080);
  const le = { w: 1920, h: 1080, t: [[16, 41, 'Câu 5', 103, 32], [300, 50, 'A. một', 200, 30], [347, 50, 'B. hai', 200, 30], [392, 50, 'C. ba', 200, 30]] };
  const ql = { W: 1920, H: 1080, net: [['A', 50, 300, 200, 30, 1.65, 10], ['B', 50, 347, 200, 30, 2.6, 80], ['C', 50, 392, 200, 30, 1.67, 10]], mau: [[352, 54, 200, 300, 0], [363, 54, 200, 300, 0]] };
  assert.equal(docCham(ql, le), ''); assert.deepEqual(vungXoa(docTrang(le), ql, le, [[0.02, 0.3, 0.05, 0.02]]), []);
  assert.equal(timDam(ql, le).chu, 'B');
  assert.equal(timDam({ W: 1800, H: 1700, mau: [], net: [['A', 143, 1516, 129, 34, 4.01, 0]] }, { t: [] }).chu, 'A');
  assert.equal(timDam({ W: 1800, H: 1700, mau: [], net: [['A', 143, 1516, 129, 34, 1.8, 0], ['B', 143, 1600, 129, 34, 1.75, 0]] }, { t: [] }), null);
});
