import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import { BOOT_SPLASH_SCRIPT } from './bootSplash';

function chay(pathname: string, o: { standalone?: boolean; displayMode?: boolean; hongMatchMedia?: boolean } = {}) {
  const attr = new Set<string>();
  const lop = new Set<string>();
  const hen: Array<[() => void, number]> = [];
  vm.runInNewContext(BOOT_SPLASH_SCRIPT, {
    location: { pathname },
    navigator: { standalone: o.standalone },
    matchMedia: o.hongMatchMedia ? undefined : () => ({ matches: !!o.displayMode }),
    setTimeout: (f: () => void, ms: number) => hen.push([f, ms]),
    document: {
      documentElement: { setAttribute: (k: string) => attr.add(k), removeAttribute: (k: string) => attr.delete(k) },
      getElementById: () => ({ classList: { add: (k: string) => lop.add(k) } }),
    },
  });
  return { attr, lop, hen };
}

test('trang con mở trong trình duyệt: không phủ logo', () => {
  for (const p of ['/pro', '/code-lab/search', '/khong-co', '/tech-trends/x']) assert.equal(chay(p).attr.size, 0, p);
  assert.equal(chay('/pro', { hongMatchMedia: true }).attr.size, 0);
});

test('trang chủ và app cài từ màn hình chính: có logo, tự tắt sau 7 s kể cả khi JS trang hỏng', () => {
  for (const r of [chay('/'), chay('/pro', { standalone: true }), chay('/pro', { displayMode: true })]) {
    assert.ok(r.attr.has('data-splash'));
    assert.equal(r.hen[0]![1], 7000);
    r.hen[0]![0]();
    assert.ok(r.lop.has('app-splash--hide'));
    r.hen[1]![0]();
    assert.equal(r.attr.size, 0);
  }
});
