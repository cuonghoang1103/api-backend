/** WEB-31: mọi câu máy soát CV có thể sinh ra đều có bản Anh. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { sangAnh } from './dichSoat';

test('mọi mẫu câu trong bulletLinter, documentLinter, conventions đều dịch được', () => {
  const doc = (f: string) => fs.readFileSync(new URL(`../../../../src/services/cv/rules/${f}`, import.meta.url), 'utf8');
  const cau: string[] = [];
  for (const m of doc('bulletLinter.ts').matchAll(/message: (['`])((?:\\.|(?!\1).)*)\1/g)) cau.push(m[2]);
  for (const m of doc('documentLinter.ts').matchAll(/(?:problem|suggestedFix): (['`])((?:\\.|(?!\1).)*)\1|strengths\.push\((['`])((?:\\.|(?!\3).)*)\3/g)) cau.push(m[2] ?? m[4]);
  const quyUoc = doc('conventions.ts');
  for (const m of quyUoc.slice(quyUoc.indexOf('LEVEL_CONVENTIONS')).matchAll(/note: '((?:\\.|[^'])*)'/g)) cau.push(m[1]);
  assert.ok(cau.length > 50, String(cau.length));
  for (const c of cau) {
    if (c.includes('top.message')) continue;
    const that = c.replace(/\$\{skillGaps\.length > 8[^}]*\}/, '…').replace(/\$\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}/g, 'x');
    const en = sangAnh(that);
    assert.ok(en, that);
    assert.doesNotMatch(en!, /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệịỉọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i);
  }
});
test('giữ nguyên dòng của người dùng', () => {
  assert.equal(sangAnh('"Làm web — kho hàng" — Bullet quá ngắn — chưa đủ để chứng minh điều gì.'), '"Làm web — kho hàng": Too short to prove anything.');
  assert.equal(sangAnh('Câu lạ'), null);
});
