import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { dienCho, docNgonNguWeb, taoDn } from './dichKhu';
import { CV_EN } from '../app/cv/chuEn';
import { NOTES_EN } from '../components/notes/chuEn';

const GOC = path.join(__dirname, '..');
const tep = (d: string): string[] => readdirSync(path.join(GOC, d), { withFileTypes: true })
  .flatMap((n) => (n.isDirectory() ? tep(`${d}/${n.name}`) : /\.tsx?$/.test(n.name) && !/test|chuEn/.test(n.name) ? [`${d}/${n.name}`] : []));
/** Khoá trong các lời gọi dn('…'). */
const khoaDung = (f: string) => [...readFileSync(path.join(GOC, f), 'utf8').matchAll(/\bdn\('((?:[^'\\]|\\.)*)'/g)]
  .map((m) => m[1].replace(/\\n/g, '\n').replace(/\\(.)/g, '$1'));

test('mọi câu dn(…) của /cv và /notes có bản tiếng Anh, chỗ điền {0} khớp', () => {
  for (const [ds, dich] of [[tep('app/cv'), CV_EN], [[...tep('app/notes'), ...tep('components/notes')], NOTES_EN]] as const) {
    const thieu = ds.filter((f) => !f.endsWith('QuickCaptureHost.tsx')).flatMap((f) => khoaDung(f).filter((k) => !(k in dich)).map((k) => `${f}: ${k}`));
    assert.deepEqual(thieu, []);
    for (const [vi, en] of Object.entries(dich)) {
      assert.deepEqual((en.match(/\{\d\}/g) ?? []).sort(), (vi.match(/\{\d\}/g) ?? []).sort(), vi);
    }
  }
});

test('cookie và chỗ điền', () => {
  assert.equal(docNgonNguWeb('a=1; locale=vi'), 'vi');
  assert.equal(docNgonNguWeb('xlocale=vi'), 'en');
  assert.equal(dienCho('{0} mục, {1}', [3, 'x']), '3 mục, x');
  assert.equal(taoDn({ 'Lưu': 'Save' })('Lưu'), 'Save'); // máy chủ / test: mặc định tiếng Anh như LocaleContext
  assert.equal(taoDn({})('Chưa dịch'), 'Chưa dịch');
});
