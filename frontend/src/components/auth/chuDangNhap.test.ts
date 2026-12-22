/** WEB-49: /login, /register theo ngôn ngữ web. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { CHU_DANG_NHAP as C, cauLoi, loiTuMayChu } from './chuDangNhap';

test('lỗi máy chủ ra đúng thứ tiếng đang chọn', () => {
  const sai = { code: 'INVALID_CREDENTIALS', message: 'Invalid username or password' };
  assert.equal(loiTuMayChu(C.vi, true, 401, sai), C.vi.loi.sai);
  assert.equal(loiTuMayChu(C.en, false, 401, sai), C.en.loi.sai);
  assert.equal(loiTuMayChu(C.en, false, 429, { message: 'Bạn thao tác hơi nhanh' }), C.en.loi.nhanh);
  assert.equal(loiTuMayChu(C.vi, true, 429, { message: 'Bạn thao tác hơi nhanh' }), 'Bạn thao tác hơi nhanh');
  assert.equal(loiTuMayChu(C.vi, true, 500, { message: 'Internal error' }), C.vi.loi.chung);
  assert.equal(loiTuMayChu(C.vi, true, 500, null), C.vi.loi.chung);
});
test('mọi khoá lỗi zod dùng ở hai trang đều có câu; hai trang không còn chữ Anh viết cứng', () => {
  for (const tr of ['login', 'register']) {
    const s = fs.readFileSync(new URL(`../../app/(auth)/${tr}/page.tsx`, import.meta.url), 'utf8');
    const zod = s.slice(s.indexOf('Schema ='), s.indexOf('z.infer'));
    for (const m of zod.matchAll(/'([a-z][A-Za-z]+)'/g)) if (m[1] !== 'confirmPassword') assert.ok(m[1] in C.vi.loi, `${tr}: ${m[1]}`);
    assert.doesNotMatch(s, />\s*(Sign In|Sign Up|Welcome Back|Create Account|Back to Home)\s*</);
    assert.doesNotMatch(s, /(label|placeholder)="(?!Email|cuongthai|you@)/);
  }
  assert.equal(cauLoi(C.vi, 'mkKhop'), C.vi.loi.mkKhop);
  assert.equal(cauLoi(C.vi, undefined), undefined);
});
