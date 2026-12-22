/** cd frontend && npx tsx --test src/app/exam/danhSachDe.test.ts */
import assert from 'node:assert/strict';
import { it } from 'node:test';
import { demSo, examCategory, soSanhDe, tenHien, tenKy } from './danhSachDe';

const fe = (code: string) => ({ kind: 'FE', peType: null, code });
const anh = (code: string) => ({ kind: 'PE', peType: 'WRITE', code });

it('đề FE dạng ảnh trang gốc hiện là FE; đề PE và mã có cả FE lẫn PE giữ là PE', () => {
  assert.equal(examCategory(anh('SU26-FE-B5-RE')), 'FE');
  assert.equal(examCategory(anh('SU26-PE-NO1')), 'PE');
  assert.equal(examCategory(anh('SU26-FE-PE-RE')), 'PE');
  assert.equal(examCategory({ kind: 'PE', peType: 'CODE', code: 'FE-X' }), 'PE');
  assert.equal(examCategory(fe('READ-1')), 'READING');
  assert.equal(examCategory(fe('PT2')), 'PT');
});
it('CEA201: 1, 2, 10, 14, 26 rồi đề theo kỳ, kỳ mới trước', () => {
  const ds = ['SP26-FE-RE', 'FE-D26', 'FE-D14', 'SU26-FE', 'FE-D10', 'FA25-FE', 'FE-D2', 'FE-D1'].map((c) => (/^FE/.test(c) ? fe(c) : anh(c)));
  assert.deepEqual(ds.sort(soSanhDe).map((e) => e.code), ['FE-D1', 'FE-D2', 'FE-D10', 'FE-D14', 'FE-D26', 'SU26-FE', 'SP26-FE-RE', 'FA25-FE']);
});
it('chữ theo ngôn ngữ', () => {
  assert.equal(tenHien('Research Methods &amp; Quantitative Analysis', 'en'), 'Research Methods & Quantitative Analysis');
  assert.equal(tenHien('Đề 14 — Final Exam|||Đề 14 — Thi cuối kỳ', 'en'), 'Paper 14 — Final Exam');
  assert.equal(tenHien('Đề 14 — Final Exam|||Đề 14 — Thi cuối kỳ', 'vi'), 'Đề 14 — Thi cuối kỳ');
  assert.equal(tenKy('Kỳ 6 — Thực tập', 'en'), 'Term 6 — Internship');
  assert.equal(demSo(1, 'exam'), '1 exam');
  assert.equal(demSo(0, 'exam'), '0 exams');
});
