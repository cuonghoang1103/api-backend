/** npx tsx --test src/utils/vaiTroQuanTri.test.ts */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { laTenVaiQuanTri, LA_VAI_QUAN_TRI } from './vaiTroQuanTri.js';

test('nhận mọi cách viết mà requireAdmin nhận, không nhận vai trò khác', () => {
  for (const t of ['admin', 'ADMIN', 'Admin', 'ROLE_ADMIN', 'role_admin']) assert.ok(laTenVaiQuanTri(t), t);
  for (const t of ['ROLE_USER', 'user', 'administrator', 'ROLE_ADMIN_X']) assert.ok(!laTenVaiQuanTri(t), t);
  assert.ok(LA_VAI_QUAN_TRI.OR.every((x) => x.name.mode === 'insensitive'));
});

test('không nơi nào tìm quản trị bằng danh sách tên viết cứng', () => {
  const goc = path.resolve(import.meta.dirname, '../..');
  const di = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? di(path.join(d, e.name)) : /\.(ts|mjs)$/.test(e.name) && !/\.test\./.test(e.name) ? [path.join(d, e.name)] : []));
  const loi = [...di(path.join(goc, 'src')), ...readdirSync(path.join(goc, 'scripts')).filter((f) => f.endsWith('.mjs')).map((f) => path.join(goc, 'scripts', f))]
    .filter((f) => /name:\s*\{\s*in:\s*\[[^\]]*['"](ROLE_)?ADMIN['"]/i.test(readFileSync(f, 'utf8')))
    .map((f) => path.relative(goc, f));
  assert.deepEqual(loi, []);
});
