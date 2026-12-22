import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import type { Kiem } from './kieu';
import { loiGoiDep } from './loiGoi';

const TAO = 'function __cay(a) { return a; }\nfunction __ds(a) { return a; }\nfunction __raDs(h) { var out = []; return out; }';
const k = (goi: string, them: object = {}) => ({ goi, ...them }) as unknown as Kiem;

test('lời gọi thường giữ nguyên, kèm phần chuẩn bị', () => {
  assert.equal(loiGoiDep(k('directLinks(3, [], [[0,1]])')), 'directLinks(3, [], [[0,1]])');
  assert.equal(loiGoiDep(k('f(a)', { chuanBi: 'const a = 1;' })), 'const a = 1;\nf(a)');
});

test('bỏ vỏ hàm dựng cây / danh sách, kể cả khi dữ liệu có dấu ngoặc trong chuỗi', () => {
  assert.equal(loiGoiDep(k(`(function () {\n${TAO}\nreturn (__raDs(interleaveLine(__ds([11, 12]))));\n})()`)), 'interleaveLine([11, 12])');
  assert.equal(loiGoiDep(k(`(function () {\n${TAO}\nreturn (kthFromEnd(__ds(["J)1", "J2"]), 2));\n})()`)), 'kthFromEnd(["J)1", "J2"], 2)');
});

test('ca hiệu năng: chỉ tên hàm, không mã sinh dữ liệu', () => {
  const goi = `(function () {\n${TAO}\nvar __s = 7; function R(m) { return __s % m; } var a = []; for (var i = 0; i < 9; i++) a.push(R(5)); return directLinks(100000, a);\n})()`;
  assert.equal(loiGoiDep(k(goi, { du: { sinh: 1 } }), 'directLinks'), 'directLinks(…)  // đầu vào lớn, tự sinh');
  assert.equal(loiGoiDep(k(goi)), 'directLinks(…)  // đầu vào lớn, tự sinh');
});

test('biến nội bộ của máy chấm: không in', () => {
  assert.equal(loiGoiDep(k('__KQ', { chuanBi: 'var __KQ = 1;' })), null);
  assert.equal(loiGoiDep(k('Object.keys(__module("./math.js")).sort()')), 'Object.keys(require("./math.js")).sort()');
});

test('quét toàn bộ kho đề: không kiểm mẫu nào còn lộ tên nội bộ `__…`', () => {
  const goc = path.resolve(__dirname, '../../../../../content/codelab');
  let dem = 0;
  const di = (o: unknown): void => {
    if (Array.isArray(o)) { o.forEach(di); return; }
    if (!o || typeof o !== 'object') return;
    const t = o as { kiem?: unknown; daNgon?: { ham?: string } };
    if (Array.isArray(t.kiem)) {
      for (const x of t.kiem as Kiem[]) {
        if (!x || typeof x !== 'object' || typeof x.goi !== 'string' || x.an) continue;
        dem++;
        const s = loiGoiDep(x, t.daNgon?.ham);
        assert.ok(s === null || !/\b__\w/.test(s), s ?? '');
      }
    }
    Object.values(o).forEach(di);
  };
  for (const bo of readdirSync(goc, { withFileTypes: true })) {
    if (!bo.isDirectory()) continue;
    for (const f of readdirSync(path.join(goc, bo.name))) if (f.endsWith('.json')) di(JSON.parse(readFileSync(path.join(goc, bo.name, f), 'utf8')));
  }
  assert.ok(dem > 1000, `chỉ thấy ${dem} kiểm mẫu`);
});
