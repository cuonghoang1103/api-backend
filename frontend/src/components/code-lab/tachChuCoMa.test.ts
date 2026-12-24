import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { tachChuCoMa } from './tachChuCoMa';

const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../../content/codelab');

describe('gợi ý Code Lab có mã (GOIYMA2412)', () => {
  it('tách mã khỏi chữ, giải ký tự thoát đúng một lần', () => {
    assert.deepEqual(tachChuCoMa('Dùng <code>a &lt; b</code> rồi &amp;&amp;.'), [{ ma: false, chu: 'Dùng ' }, { ma: true, chu: 'a < b' }, { ma: false, chu: ' rồi &&.' }]);
    assert.deepEqual(tachChuCoMa('<code>&amp;lt;</code>'), [{ ma: true, chu: '&lt;' }]);
  });
  it('không có <code> thì giữ nguyên từng chữ, kể cả thẻ thật của đề React và HTML', () => {
    for (const s of ['return <section>{children}</section>', 'Cắt <div class="modal"> ra khỏi <main>', 'a &lt; b', '']) assert.deepEqual(tachChuCoMa(s), [{ ma: false, chu: s }]);
  });
  it('thẻ khác không thành HTML, thẻ thiếu đóng vẫn hiện đủ chữ', () => {
    assert.deepEqual(tachChuCoMa('<img src=x onerror=1> <code>x</code>').map((k) => k.chu).join('|'), '<img src=x onerror=1> |x');
    assert.deepEqual(tachChuCoMa('bắt đầu <code>x'), [{ ma: false, chu: 'bắt đầu <code>x' }]);
  });
  it('mọi gợi ý trong kho: sau khi tách không còn sót thẻ <code>', () => {
    let n = 0;
    for (const bo of readdirSync(GOC, { withFileTypes: true })) {
      if (!bo.isDirectory()) continue;
      for (const f of readdirSync(path.join(GOC, bo.name)).filter((x) => x.endsWith('.json'))) {
        const di = (o: unknown): void => {
          if (Array.isArray(o)) o.forEach(di);
          else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) {
            if (k === 'hintsJson' && Array.isArray(v)) for (const h of v) { if (typeof h === 'string') for (const ban of h.split('|||')) { n++; for (const x of tachChuCoMa(ban)) assert.ok(x.ma || !/<\/?code>/.test(x.chu), `${bo.name}/${f}: ${ban.slice(0, 90)}`); } }
            else di(v);
          }
        };
        di(JSON.parse(readFileSync(path.join(GOC, bo.name, f), 'utf8')));
      }
    }
    assert.ok(n > 1000, `chỉ thấy ${n} gợi ý`);
  });
});
