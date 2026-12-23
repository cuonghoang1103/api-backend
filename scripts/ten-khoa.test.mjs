import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { loiTenKhoa } from './lib/ten-khoa.mjs';

test('tên khoá: "EN" hoặc "EN|||VI" đủ hai vế', () => {
  for (const t of ['Docker', 'Web Programming Foundations|||Nền tảng Lập trình Web', undefined]) assert.equal(loiTenKhoa(t), null);
  for (const t of ['Docker|||', '|||Docker', 'A|||B|||C', 'A||| ']) assert.match(loiTenKhoa(t), /đủ đúng hai vế/);
});

test('course-content-check nhận tên hai thứ tiếng, báo đỏ khi thiếu một vế', () => {
  const thu = fs.mkdtempSync(path.join(os.tmpdir(), 'ten-khoa-'));
  const chay = (title) => {
    const f = path.join(thu, `k${Math.random().toString(36).slice(2)}.mjs`);
    fs.writeFileSync(f, `export default ${JSON.stringify({ course: { slug: 'x', title }, sections: [{ title: 'A|||B', lessons: [{ slug: 'b', title: 'A|||B', content: '<div class="ml-en"><p>a</p></div><div class="ml-vi"><p>b</p></div>' }] }] })};\n`);
    return spawnSync(process.execPath, [path.join(import.meta.dirname, 'course-content-check.mjs'), f], { encoding: 'utf8' }).stdout;
  };
  try {
    assert.match(chay('Web Foundations|||Nền tảng Web'), /✅ 1 bài/);
    const hong = chay('Web Foundations|||');
    assert.match(hong, /đủ đúng hai vế/); assert.match(hong, /❌ 1 bài/);
  } finally { fs.rmSync(thu, { recursive: true, force: true }); }
});
