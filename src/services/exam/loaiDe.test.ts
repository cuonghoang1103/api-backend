/** npx tsx --test src/services/exam/loaiDe.test.ts */
import assert from 'node:assert/strict';
import { it } from 'node:test';
import { diemDat, diemDatCuaLuot, hocKyDe, laFeLuuNhamPe, loaiDe, ngonMon, nhanDe } from './loaiDe.js';

const anh = (code: string) => ({ kind: 'PE', peType: 'WRITE', code, title: 'X — Y (original paper)|||X — Y (đề gốc)' });
const fe = (code: string, title = '') => ({ kind: 'FE', peType: null, code, title });
const vi = (e: Parameters<typeof nhanDe>[0]) => nhanDe(e).split('|||')[1];
const en = (e: Parameters<typeof nhanDe>[0]) => nhanDe(e).split('|||')[0];

it('EX-01: đề cuối kỳ dạng ảnh là FE; mã có cả PE giữ là PE', () => {
  for (const c of ['SU26-FE', 'SU26-FE-B5-RE', '-FE-SP2026-B5', 'SU26-FE-W', 'SU26-LISTENING-B5-RE-L']) assert.equal(loaiDe(anh(c)), 'FE', c);
  for (const c of ['SU26-PE-NO1', 'SU26-FE-PE-RE', 'SP26-FE-B5-PE-NO4-RE', 'W16']) assert.equal(loaiDe(anh(c)), 'PE', c);
  assert.equal(laFeLuuNhamPe({ kind: 'PE', peType: 'CODE', code: 'FE-X' }), false);
  assert.equal(loaiDe(fe('SU26-FE')), 'FE'); // sau khi sửa dữ liệu vẫn đúng
});
it('quiz, kiểm tra tiến độ, giữa kỳ là PT', () => {
  for (const c of ['PT1', 'PT2-D7', 'Q2-5', 'BL5Q2-2', 'SP25BL3Q1', 'ME21', 'Quiz1', 'TS-PT1']) assert.equal(loaiDe(fe(c)), 'PT', c);
  for (const c of ['FE1-SP26-B5FE', 'D13', 'MAE-D1', 'READ-D1', 'TRUNG-LAP']) assert.equal(loaiDe(fe(c)), 'FE', c);
});
it('EX-21: học kỳ đọc từ mã hoặc tên', () => {
  const ky = (code: string, title = '') => hocKyDe({ code, title })?.ky ?? null;
  assert.equal(ky('SU26-FE'), 'SU26');
  assert.equal(ky('FE10-SP2024-RE'), 'SP24');
  assert.equal(ky('PE5-FALL24PE4'), 'FA24');
  assert.equal(ky('PE16-PESP2024s2'), 'SP24');
  assert.equal(ky('FE15-SUM23-2ndFE'), 'SU23');
  assert.equal(ky('D13', 'Đề 13 — Final Exam (SP25-RE)'), 'SP25');
  assert.equal(ky('SPEAK-D1', 'Speaking — Set 1'), null);
  assert.ok(hocKyDe({ code: 'FA26-PE' })!.so > hocKyDe({ code: 'SU26-FE' })!.so);
});
it('EX-18: nhãn theo ngôn ngữ, bản Anh không lẫn "Đề"', () => {
  const e = fe('FE1-SP26-B5FE', 'FER202 — Final Exam Đề 1 (SP26, B5 FE)|||FER202 — Đề thi cuối kỳ số 1 (SP26, B5 FE)');
  assert.equal(vi(e), 'Cuối kỳ, Block 5, đề số 1');
  assert.equal(en(e), 'Final exam, Block 5, paper 1');
  assert.equal(vi(anh('SP26-FE-B5-RE')), 'Cuối kỳ, Block 5, thi lại');
  assert.equal(vi({ kind: 'PE', peType: 'WRITE', code: 'PE18-SP26AttendancePE', title: 'FER202 — Practical Exam Đề 18 (SP26 - Attendance System)|||FER202 — Đề thi thực hành số 18 (SP26 - Attendance System)' }), 'Thi thực hành, đề số 18, Attendance System');
  assert.equal(vi(fe('Q2-5', 'HCM202 — Quiz Chương 2, Đề 5|||HCM202 — Quiz Chương 2, Đề 5')), 'Quiz chương 2, đề số 5');
});
it('EX-07: đạt từ 5,0; 5,0 là đạt; lượt cũ đã "đạt" ở mức 4 giữ mức cũ', () => {
  assert.equal(diemDat(10), 5);
  assert.equal(diemDat(10.25), 5);
  assert.equal(diemDat(100), 50);
  assert.equal(diemDat(4), 2);
  assert.equal(diemDatCuaLuot(10, 4.6, true), 4);
  assert.equal(diemDatCuaLuot(10, 5, true), 5);
  assert.equal(diemDatCuaLuot(10, 4.6, false), 5);
});
it('đề thực hành của môn viết mã thì làm trên máy hoặc gõ mã tại phòng; môn tài liệu, ngôn ngữ thì viết', () => {
  assert.deepEqual(['CSD201', 'prn232', 'PRP201c', 'DBI202'].map(ngonMon), ['java', 'csharp', 'python', 'sql']);
  assert.deepEqual(['SWT301', 'SWR302', 'ENW492c', null].map(ngonMon), [null, null, null, null]);
});
