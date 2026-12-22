/** WEB-31: trang máy khách có tiêu đề riêng phải đổi tiêu đề tab theo ngôn ngữ web. `npx tsx --test src/lib/tieuDeTab.test.ts` */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const APP = path.resolve(__dirname, '../app');
const trang = (d: string): string[] => fs.readdirSync(path.join(APP, d), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? trang(`${d}/${e.name}`) : e.name === 'page.tsx' ? [`${d}/${e.name}`] : []));

test('mọi trang /cv, /interview, đăng nhập, đăng ký, khoá của tôi: tiêu đề có bản Việt và bản Anh khác nhau', () => {
  const ds = ['cv', 'interview', '(auth)', 'my-courses'].flatMap(trang)
    .filter((f) => f !== 'cv/xem/page.tsx'); // CV công khai: tiêu đề là tên người
  assert.ok(ds.length >= 15);
  for (const f of ds) {
    let s = fs.readFileSync(path.join(APP, f), 'utf8');
    if (f === 'interview/page.tsx') s = fs.readFileSync(path.join(APP, 'interview/InterviewHomeClient.tsx'), 'utf8');
    const m = /useTieuDeTab\('([^']+)', '([^']+)'\)/.exec(s);
    assert.ok(m, `${f} thiếu useTieuDeTab`);
    assert.notEqual(m[1], m[2], f);
    assert.match(m[1], /[À-ỹđ]|^CV /, `${f}: bản Việt`);
    assert.doesNotMatch(m[2], /[À-ỹđ]/, `${f}: bản Anh`);
  }
});

test('tiêu đề máy chủ cho tìm kiếm vẫn còn ở layout', () => {
  for (const f of ['cv/layout.tsx', 'interview/layout.tsx', '(auth)/login/layout.tsx', '(auth)/register/layout.tsx', 'my-courses/layout.tsx'])
    assert.match(fs.readFileSync(path.join(APP, f), 'utf8'), /title: '/, f);
});
