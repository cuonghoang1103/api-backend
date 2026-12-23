/** Worker chấm Python: bản trong app desktop phải giống bản web từng chữ (23/12/2026). npx tsx --test frontend/src/components/code-lab/cham/pyWorker.test.ts */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { XU_LY_WORKER } from './chamPython';
import { HARNESS_PY } from './pyHarness.mjs';

const GOC = path.resolve(import.meta.dirname, '../../../../..');

test('phần xử lý của hop-cat-python.js trùng XU_LY_WORKER', () => {
  const app = fs.readFileSync(path.join(GOC, 'desktop/src/renderer/public/hop-cat-python.js'), 'utf8');
  assert.equal(app.split(/^\/\/ ─+$/m)[1].trim(), XU_LY_WORKER.trim());
});

test('worker khoá mạng và kho dữ liệu trước khi báo sẵn sàng', () => {
  assert.ok(XU_LY_WORKER.indexOf('khoa();') < XU_LY_WORKER.indexOf('return { san: true }'));
  for (const t of ['fetch', 'XMLHttpRequest', 'WebSocket', 'indexedDB', 'caches', 'importScripts', 'BroadcastChannel']) assert.match(XU_LY_WORKER, new RegExp(`'${t}'`));
});

test('harness không chứa dấu huyền hay ${ (String.raw sẽ vỡ)', () => {
  assert.doesNotMatch(HARNESS_PY, /`|\$\{/);
});
