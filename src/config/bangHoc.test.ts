/**
 * Bảng học phải phủ 100% khoá Courses: mọi `course.slug` trong content/courses nằm trong ĐÚNG MỘT nhánh,
 * và lộ trình chính chỉ trỏ vào khoá có trong nhánh. Chạy: npx tsx --test src/config/bangHoc.test.ts
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ACADEMY_HEP, LO_TRINH_CHINH, NHANH } from './bangHoc.js';
import { tinhTrangThai } from '../services/bangHoc/bangHoc.service.js';

const DIR = path.resolve('content/courses');

function slugCourses(): string[] {
  const ra = new Set<string>();
  for (const n of fs.readdirSync(DIR)) {
    if (!n.endsWith('.mjs') || n.startsWith('_')) continue;
    const src = fs.readFileSync(path.join(DIR, n), 'utf8');
    // Khoá riêng admin (status ADMIN_ONLY, vd. nang-cap-ban-than) cố ý KHÔNG xếp vào bảng học công khai.
    if (/status:\s*'ADMIN_ONLY'/.test(src)) continue;
    const m = /course:\s*\{\s*slug:\s*'([^']+)'/.exec(src);
    if (m) ra.add(m[1]);
  }
  return [...ra];
}

test('mọi khoá Courses có trong đúng một nhánh', () => {
  const xep = NHANH.flatMap((n) => n.khoa.map((k) => k.slug));
  const trung = xep.filter((s, i) => xep.indexOf(s) !== i);
  assert.deepEqual(trung, [], `khoá nằm ở nhiều nhánh: ${trung.join(', ')}`);
  const thieu = slugCourses().filter((s) => !xep.includes(s));
  assert.deepEqual(thieu, [], `khoá chưa xếp nhánh (thêm vào src/config/bangHoc.ts): ${thieu.join(', ')}`);
});

test('lộ trình chính chỉ gồm khoá có trong nhánh, không lặp', () => {
  const xep = new Set(NHANH.flatMap((n) => n.khoa.map((k) => k.slug)));
  assert.deepEqual(LO_TRINH_CHINH.filter((s) => !xep.has(s)), []);
  assert.equal(new Set(LO_TRINH_CHINH).size, LO_TRINH_CHINH.length);
});

test('Academy chỉ chuyên ngành hẹp theo thứ tự Node.js → Java → C#', () => {
  assert.deepEqual(ACADEMY_HEP.map((n) => n.id), ['nodejs', 'java', 'csharp']);
});

test('trạng thái khoá', () => {
  assert.equal(tinhTrangThai({ tongBai: 0, baiDangSoan: 0, baiCoVideo: 0 }), 'khung');
  assert.equal(tinhTrangThai({ tongBai: 40, baiDangSoan: 30, baiCoVideo: 0 }), 'khung');
  assert.equal(tinhTrangThai({ tongBai: 40, baiDangSoan: 2, baiCoVideo: 38 }), 'dang-hoan-thien');
  assert.equal(tinhTrangThai({ tongBai: 40, baiDangSoan: 0, baiCoVideo: 30 }), 'dang-hoan-thien');
  assert.equal(tinhTrangThai({ tongBai: 40, baiDangSoan: 0, baiCoVideo: 37 }), 'du');
});

test('tiêu đề song ngữ lấy phần tiếng Việt', async () => {
  const { tieuDeVi } = await import('../services/bangHoc/bangHoc.service.js');
  assert.equal(tieuDeVi('Start here|||Bắt đầu tại đây'), 'Bắt đầu tại đây');
  assert.equal(tieuDeVi('Chỉ một thứ tiếng'), 'Chỉ một thứ tiếng');
});
