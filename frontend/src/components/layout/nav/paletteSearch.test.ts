import assert from 'node:assert/strict';
import test from 'node:test';
import { diemTrang, mucNoiDung } from './paletteSearch';

test('diemTrang: tên trước, mô tả sau, thiếu một từ thì loại', () => {
  assert.equal(diemTrang('courses khoa hoc', 'courses khoa hoc ...', 'khoa hoc'), 3);
  assert.equal(diemTrang('simulation studio', 'simulation studio docker rest', 'docker'), 1);
  assert.equal(diemTrang('simulation studio', 'simulation studio docker rest', 'docker graphql'), 0);
});

test('mucNoiDung: đúng đường dẫn từng loại, tách EN|||VI, mã môn đứng trước', () => {
  const d = {
    baiViet: [{ slug: 'an-introduction-to-graphql', title: 'An Introduction to GraphQL' }],
    khoaHoc: [{ slug: 'docker', title: 'Docker from zero|||Docker từ số 0' }],
    monAcademy: [{ slug: 'swt', title: 'Software Testing', ma: 'SWT301' }],
    loTrinh: [{ slug: 'devops', title: 'DevOps' }],
  };
  assert.deepEqual(mucNoiDung(d, 'vi').map((m) => [m.href, m.title]), [
    ['/courses/docker', 'Docker từ số 0'],
    ['/courses/swt', 'SWT301 — Software Testing'],
    ['/roadmap/devops', 'DevOps'],
    ['/tech-trends/an-introduction-to-graphql', 'An Introduction to GraphQL'],
  ]);
  assert.equal(mucNoiDung(d, 'en')[0]!.title, 'Docker from zero');
  assert.deepEqual(mucNoiDung(null, 'en'), []);
});
