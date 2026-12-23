/** npx tsx --test scripts/exam-trung.test.mjs — luật "cùng một câu" ở lệnh soi đề và ở máy chủ phải nói giống nhau. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { it } from 'node:test';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import * as mjs from './_exam-trung.mjs';
import * as ts from '../src/services/exam/traiDapAn.ts';

const O = (...t) => t.map((x) => ({ text: x }));

it('nhóm trái đáp án: bản .mjs khớp bản .ts trên toàn kho đề, và lời chú dựng được cho mọi nhóm', async () => {
  const mon = new Map();
  for (const f of fs.readdirSync('content/exams').filter((x) => x.endsWith('.mjs') && !x.startsWith('_'))) {
    const spec = (await import(pathToFileURL(path.resolve('content/exams', f)).href)).default; const m = spec.course?.courseCode ?? spec.course?.slug;
    for (const e of spec.exams ?? []) (e.questions ?? []).forEach((q) => { if (q.kind === 'MCQ' && !q.an) mon.set(m, [...(mon.get(m) ?? []), { de: e.code, e, q }]); });
  }
  let so = 0;
  for (const cau of mon.values()) {
    const a = mjs.nhomTrai(cau); const b = ts.nhomTrai(cau); so += a.size;
    assert.deepEqual([...a].map(([k, v]) => [k, v.length]), [...b].map(([k, v]) => [k, v.length]));
    for (const v of b.values()) for (const x of v) {
      const theo = new Map(); for (const y of v) theo.set(ts.dapCau(y.q), [...(theo.get(ts.dapCau(y.q)) ?? []), y.e]);
      for (const c of ts.loiChu(x.q, [...theo].map(([dap, de]) => ({ dap, de })))) {
        assert.ok(!/undefined| \(\)|\|\|\||[<>]/.test(c), c);
        assert.equal((c.match(/[A-Z] \(/g) ?? []).length >= 2, true, c);
      }
    }
  }
  assert.ok(so > 0 && so < 400, String(so));
});

it('cùng câu mà khác thứ tự phương án thì không phải trái đáp án; một đề có hai câu cùng chữ thì bỏ', () => {
  const q = (options, correctIndexes, prompt = 'Which?|||Cái nào?') => ({ prompt, options, correctIndexes });
  const a = q(O('x|||x1', 'y|||y1'), [0]);
  assert.equal(ts.nhomTrai([{ de: 1, q: a }, { de: 2, q: q(O('y|||khác', 'x|||khác'), [1], '<div class="ml-en"><p>Which?</p></div><div class="ml-vi"><p>gì</p></div>') }]).size, 0);
  assert.equal(ts.nhomTrai([{ de: 1, q: a }, { de: 2, q: q(O('y', 'x'), [0]) }]).size, 1);
  assert.equal(ts.nhomTrai([{ de: 1, q: a }, { de: 1, q: q(O('y', 'x'), [0]) }, { de: 2, q: a }]).size, 0);
  assert.equal(ts.nhomTrai([{ de: 1, q: a }, { de: 2, q: q(O('x', 'y'), []) }]).size, 0, 'câu chưa có đáp án không tính');
});

it('lời chú: chữ cái theo câu đang xem, giữ khuôn hai thứ tiếng', () => {
  const FE = (code) => ({ kind: 'FE', code: `FE-${code}`, title: '' });
  const theo = [{ dap: 'x', de: [FE('D12'), FE('D4')] }, { dap: 'y', de: [FE('D13')] }];
  const [en, vi] = ts.loiChu({ prompt: 'p', options: O('y|||Y <b>1</b>', 'x|||X') }, theo);
  assert.match(en, /Papers 4 and 12 mark B \(x\)\. Paper 13 marks A \(y\)\./);
  assert.match(vi, /Đề số 4 và 12 chọn B \(X\)\. Đề số 13 chọn A \(Y 1\)\./);
  const kho = ts.loiChu({ prompt: 'p', options: O('y', 'x') }, [{ dap: 'x', de: [{ kind: 'FE', code: 'AB', title: '' }] }, { dap: 'y', de: [{ kind: 'FE', code: 'CD', title: '' }] }])[1];
  assert.match(kho, /B \(x\): Cuối kỳ \(AB\)\. A \(y\): Cuối kỳ \(CD\)\./);
  assert.equal(ts.noiLoiChu('why|||vì', ['e', 'v']), 'why<p><strong>Note:</strong> e</p>|||vì<p><strong>Lưu ý:</strong> v</p>');
  assert.match(ts.noiLoiChu('<div class="ml-en">a</div><div class="ml-vi">b</div>', ['e', 'v']), /b<\/div><div class="ml-en"><p>.*e<\/p><\/div><div class="ml-vi">.*v<\/p><\/div>$/);
  assert.match(ts.noiLoiChu(null, ['e', 'v']), /^<div class="ml-en">/);
});
