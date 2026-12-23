/** Liên kết máy chủ của menu phải là mục CÓ THẬT, công khai trong menu (24/12/2026). Đọc tệp thô: tsx/node không cần dựng JSX. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

const doc = (f: string) => fs.readFileSync(new URL(f, import.meta.url), 'utf8');

test('mỗi liên kết sẵn trong HTML đều có trong navTree và không bị khoá quyền; có /courses', () => {
  const san = [...doc('./LienKetSan.tsx').matchAll(/\['(\/[^']*)', '[^']+'\]/g)].map((m) => m[1]);
  const cay = new Map([...doc('./navTree.ts').matchAll(/\{ href: '([^']+)', icon: \w+,([^\n]*)/g)].map((m) => [m[1], m[2]]));
  assert.ok(san.includes('/courses') && san.includes('/about') && san.length >= 10);
  for (const h of san) assert.ok(cay.has(h) && !/gate:/.test(cay.get(h)!), h);
  assert.match(doc('../../../app/layout.tsx'), /<ClientOnly fallback=\{<LienKetSan \/>\}>\s*<SiteNav \/>/);
});
