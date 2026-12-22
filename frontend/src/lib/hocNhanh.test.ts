import { test } from 'node:test';
import assert from 'node:assert/strict';
import { baiHocDau, laChuongDeCuong, laDeCuong, timMon, xepGanNhat } from './hocNhanh';
import { COURSE_HINTS } from '../data/academyRoadmap';

test('KH-13: bỏ qua đề cương, vào bài học đầu tiên (slug thật của MAS291)', () => {
  const ds = ['mas291-flm-0-1-ho-so-mon', 'mas291-flm-0-2-cach-tinh-diem', 'mas291-flm-quiz-0', 'mas291-dieu-kien-qua-mon', 'mas291-flm-b001'].map((slug) => ({ slug }));
  assert.equal(baiHocDau(ds)!.slug, 'mas291-flm-b001');
  assert.equal(laChuongDeCuong(ds.slice(0, 3)), true);
  assert.equal(laChuongDeCuong(ds), false);
  assert.equal(laChuongDeCuong([]), false);
  assert.equal(laDeCuong('fer202-0-1-gioi-thieu'), false);
  assert.equal(baiHocDau(ds.slice(0, 1))!.slug, 'mas291-flm-0-1-ho-so-mon');
});

test('KH-08: "SQL" và "cơ sở dữ liệu" ra DBI202; đúng mã đứng đầu', () => {
  const ds = [
    { courseCode: 'DBI202', title: 'Database Systems', shortDescription: 'relational model, SQL from SELECT' },
    { courseCode: 'MAS291', title: 'Statistics and Probability', shortDescription: 'data' },
    { courseCode: 'PRN212', title: 'C# App', shortDescription: 'with SQL Server' },
  ];
  assert.deepEqual(timMon('co so du lieu', ds, COURSE_HINTS).map((m) => m.courseCode), ['DBI202']);
  assert.deepEqual(timMon('Cơ sở dữ liệu', ds, COURSE_HINTS).map((m) => m.courseCode), ['DBI202']);
  assert.equal(timMon('sql', ds, COURSE_HINTS)[0].courseCode, 'DBI202');
  assert.equal(timMon('mas291', ds, COURSE_HINTS)[0].courseCode, 'MAS291');
  assert.deepEqual(timMon('  ', ds, COURSE_HINTS), []);
});

test('KH-10: khoá vừa mở đứng đầu, khoá chưa mở xếp sau theo ngày ghi danh', () => {
  const ds = [{ id: 1, enrolledAt: '2026-12-20' }, { id: 2, enrolledAt: '2026-01-01', lastAccessedAt: '2026-12-22T10:00:00Z' }, { id: 3, enrolledAt: '2026-12-21' }];
  assert.deepEqual(xepGanNhat(ds).map((x) => x.id), [2, 3, 1]);
});
