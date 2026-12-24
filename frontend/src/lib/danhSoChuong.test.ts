/** Đánh số chương + đếm bài dùng chung (WEB-66). `npx tsx --test frontend/src/lib/danhSoChuong.test.ts` */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { coNhieuLoaiSo, danhSoChuong, demBai, laBaiKiemTra, tachDauChuong, viTriBai } from './danhSoChuong';
import { dungRoadmap } from './roadmapKhoa';

const so = (ds: string[], nn: 'vi' | 'en' = 'en') => danhSoChuong(ds.map((ten) => ({ ten })), nn);
const FER = ['Section 0 — Course information', ...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => `Chapter ${n} — X${n}`), 'Progress Test 1 — CLO1–CLO6', 'Chapter 9 — Router', 'Chapter 10 — Code Splitting', 'Progress Test 2 — CLO7–CLO8'];

test('FER202: chỉ một chương 10, bài kiểm tra tiến độ không mang số', () => {
  const r = so(FER);
  assert.deepEqual(r.map((x) => x.so), ['0', '1', '2', '3', '4', '5', '6', '7', '8', null, '9', '10', null]);
  assert.equal(r[9].nhan, 'Test'); assert.equal(r[9].ten, 'Progress Test 1 — CLO1–CLO6');
  assert.equal(r[11].nhan, 'Chapter 10'); assert.equal(r[0].nhan, 'Section 0');
  assert.deepEqual(so(['Chương 1 — A', 'Bài kiểm tra tiến độ 1 — CLO1'], 'vi').map((x) => x.nhan), ['Chương 1', 'Kiểm tra']);
});

test('hai bộ chương nối nhau: chỉ bộ đầu mang số', () => {
  const r = so(['Chapter 1 — A', 'Chapter 2 — B', 'Chapter 1 — a', 'Chapter 2 — b', 'Chapter 3 — c', 'Final Exam']);
  assert.deepEqual(r.map((x) => [x.so, x.nhan]), [['1', 'Chapter 1'], ['2', 'Chapter 2'], [null, 'Further study'], [null, 'Further study'], [null, 'Further study'], [null, 'Test']]);
  assert.deepEqual(so(['FLM 1 · A', 'Chapter 1 — B']).map((x) => x.nhan), ['FLM 1', 'Chapter 1'], 'khác loại thì không phải trùng');
});

test('khoá không ghi số ⇒ đánh theo thứ tự, bỏ qua kiểm tra và đề cương', () => {
  assert.deepEqual(so(['Intro', 'Basics', 'Final Exam', 'More']).map((x) => x.so), ['1', '2', null, '3']);
  const r = danhSoChuong([{ ten: 'Hồ sơ môn', bai: [{ slug: 'x-flm-0-1' }] }, { ten: 'Nhập môn', bai: [{ slug: 'x-1' }] }], 'vi');
  assert.deepEqual(r.map((x) => [x.so, x.nhan]), [[null, 'Đề cương'], ['1', 'Chương 1']]);
});

test('đầu chương: module, giai đoạn, khoảng chương, 10B; chữ thường thì không', () => {
  const d = (t: string) => { const x = tachDauChuong(t); return [x.dau, x.so, x.ten]; };
  assert.deepEqual(d('Module 2 — UML modeling'), ['Module', '2', 'UML modeling']);
  assert.deepEqual(d('Giai đoạn 3 — Thiết kế'), ['Giai đoạn', '3', 'Thiết kế']);
  assert.deepEqual(d('Chapters 1–2 — The equation'), ['Chapters', '1–2', 'The equation']);
  assert.deepEqual(d('Chapter 10B — API tests'), ['Chapter', '10B', 'API tests']);
  assert.deepEqual(d('Chapter 3: Tables'), ['Chapter', '3', 'Tables']);
  assert.deepEqual(d('FLM 2 · Accounting (sessions 1–6)'), ['FLM', '2', 'Accounting (sessions 1–6)']);
  assert.deepEqual(d('Session IV — Conflict'), ['Session', '4', 'Conflict']);
  assert.equal(coNhieuLoaiSo(so(['FLM 1 · A', 'Chapter 1 — B'])), true); assert.equal(coNhieuLoaiSo(so(['Chapters 1–2 — A', 'Chapter 3 — B', 'Final Exam'])), false);
  assert.equal(so(['M1 — What OJT is'])[0].nhan, 'M1');
  assert.equal(d('Advanced 1 — Boolean logic')[1], null); assert.equal(d('📚 Course materials')[1], null); assert.equal(d('Chapter 3')[1], null);
});

test('nhận bài kiểm tra, không nhận nhầm chương nội dung', () => {
  for (const t of ['Progress Test 1 — CLO1', 'Final Exam (FE)', '🎬 PE review — real', 'Đề thi thử', 'Bài kiểm tra tiến độ 2', 'Thi cuối kỳ']) assert.equal(laBaiKiemTra(t), true, t);
  for (const t of ['Performance', 'Feature engineering', 'Thiết kế', 'Thinking in SQL', 'Testing', 'Peer review']) assert.equal(laBaiKiemTra(t), false, t);
});

test('vị trí bài và tổng cùng một phép đếm, bỏ bài Bộ công cụ', () => {
  const ds = [{ id: 1 }, { id: 9, lessonType: 'TOOLKIT' }, { id: 2 }, { id: 3 }];
  assert.equal(demBai(ds), 3);
  assert.deepEqual(viTriBai(ds, 3), { thu: 3, tong: 3 });
  assert.equal(viTriBai(ds, 9), null); assert.equal(viTriBai(ds, 77), null); assert.equal(viTriBai(ds, null), null);
});

test('sơ đồ khoá ra cùng số với mục lục, kể cả khi có chương rỗng', () => {
  const secs = [...FER.slice(0, 3), 'Empty', ...FER.slice(3)].map((title, i) => ({ id: i + 1, title, sortOrder: i, lessons: title === 'Empty' ? [] : [{ id: 100 + i, title: 'L', slug: `s-${i}` }] }));
  const rd = dungRoadmap(secs, null, { lang: 'en' });
  assert.deepEqual(rd.chang.map((c) => c.so), so(FER).map((x) => x.so)); assert.equal(rd.chang[9].nhan, 'Test');
});
