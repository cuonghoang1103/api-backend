/** npx tsx --test scripts/exam-loai.test.mjs — hai bản luật (ts và mjs) phải nói giống nhau trên mọi đề thật. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { it } from 'node:test';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import * as mjs from './_exam-loai.mjs';
import * as ts from '../src/services/exam/loaiDe.ts';

it('luật loại đề và điểm đạt: bản .mjs khớp bản .ts', async () => {
  let nham = 0; const conLai = [];
  for (const f of fs.readdirSync('content/exams').filter((x) => x.endsWith('-DE-GOC.mjs'))) {
    const spec = (await import(pathToFileURL(path.resolve('content/exams', f)).href)).default;
    for (const e of spec.exams) {
      assert.equal(mjs.laFeLuuNhamPe(e), ts.laFeLuuNhamPe(e), e.code);
      if (ts.laFeLuuNhamPe(e)) nham += 1;
      else if (/FE/.test(e.code)) conLai.push(`${spec.course.courseCode} ${e.code}`);
    }
  }
  assert.ok(nham > 500, String(nham));
  // Mã có chữ FE mà vẫn là PE: đều là đề thực hành thi lại (…-PE-RE).
  for (const x of conLai) assert.match(x, /-PE(-NO\d+)?-RE$/, x);
  for (const t of [10, 9, 8.5, 10.25, 5, 4, 100, 54, 7]) assert.equal(mjs.diemDat(t), ts.diemDat(t));
});
