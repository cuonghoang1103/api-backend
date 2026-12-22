import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { boNguCanh, dienCho, docNgonNguWeb, taoDn } from './dichKhu';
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

test('ngữ cảnh và số nhiều tiếng Anh', () => {
  const dn = taoDn({ 'nhan|Thẻ': 'Tags', 'dòng': '{0|row|rows}', '{0} ngày trước': '{0} {0|day|days} ago' });
  assert.equal(dn('nhan|Thẻ'), 'Tags');
  assert.equal(dn('mot|Chưa dịch'), 'Chưa dịch'); // không lộ tiền tố ra giao diện
  assert.equal(boNguCanh('A | B'), 'A | B');
  assert.deepEqual([dn('dòng', 1), dn('dòng', 0), dn('dòng')], ['row', 'rows', 'rows']);
  assert.equal(dn('{0} ngày trước', 1), '1 day ago');
  assert.equal(dn('{0} ngày trước', 3), '3 days ago');
  assert.equal(dienCho('“{0}”', ['{1|a|b} $& {0}']), '“{1|a|b} $& {0}”'); // chữ người dùng không bị hiểu là chỗ điền
});

test('nhãn hằng số ở lib mà Sổ tay hiện qua dn(biến) đều có bản Anh', () => {
  // Đọc bằng văn bản: noteDatabaseQuery import bằng alias '@/', trình chạy test ở gốc repo không hiểu.
  const bang = (f: string, ten: string) => {
    const than = new RegExp(`export const ${ten}[^=]*= \\{([\\s\\S]*?)\\n\\};`).exec(readFileSync(path.join(GOC, f), 'utf8'))?.[1] ?? '';
    const ds = [...than.matchAll(/: '([^']*)'/g)].map((m) => m[1]).filter((x) => /\p{L}/u.test(x));
    assert.ok(ds.length >= 9, `${ten}: không đọc được bảng nhãn`);
    return ds;
  };
  const nhan = [...bang('lib/noteDatabaseValues.ts', 'ROLLUP_FUNCTION_LABEL'), ...bang('lib/noteDatabaseQuery.ts', 'OPERATOR_LABEL'),
    'tiếng Nhật', 'tiếng Trung', 'tiếng Nga', 'tiếng Thái', 'tiếng Anh', 'Cơ bản', 'Danh sách', 'Khối nội dung', 'Nâng cao', 'Mẫu trang', 'Chưa đặt'];
  assert.deepEqual(nhan.filter((k) => !(k in NOTES_EN)), []);
});

test('chỗ React không tự vẽ lại phải nghe ngôn ngữ: NodeView của TipTap, useMemo chứa dn', () => {
  for (const f of [...tep('components/notes'), ...tep('app/notes'), ...tep('app/cv')]) {
    const ma = readFileSync(path.join(GOC, f), 'utf8');
    if (/ReactNodeViewRenderer\(/.test(ma) && /\bdn\(/.test(ma)) assert.match(ma, /useNgonNguDn\(\)/, `${f}: NodeView thiếu useNgonNguDn()`);
    for (const m of ma.matchAll(/useMemo(?:<[^\n]*?>)?\(\(\) => \{\n([\s\S]*?)\n {2}\}, \[([^\]]*)\]\)/g)) {
      if (!/\bdn\(|subjectName\(|subjectCrumb\(|relTime\(/.test(m[1]) || f.endsWith('NoteRealtimeEditor.tsx')) continue; // tệp đó có `props` trong deps
      assert.match(m[2], /\bnn\b/, `${f}: useMemo có dn() mà deps thiếu ngôn ngữ`);
    }
  }
});
