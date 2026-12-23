// Bộ kiểm khoá Python chạy cùng npm test. Máy không có Python 3.13 trở lên thì bỏ qua (khoá dạy cú pháp mới).
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { spawnSync } from 'node:child_process';
const v = spawnSync('python3', ['-c', 'import sys;print(sys.version_info[:2]>=(3,13))'], { encoding: 'utf8' }).stdout?.trim();
test('khoá Python: mã, EN/VI, quiz, liên kết', { skip: v === 'True' ? false : 'cần Python 3.13' }, () => {
  const r = spawnSync(process.execPath, ['content/courses/python/_kiem.mjs'], { encoding: 'utf8', maxBuffer: 1 << 26 });
  assert.equal(r.status === 0 && !/❌/.test(r.stdout), true, r.stdout.slice(-3000) + r.stderr.slice(-1000));
});
