import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { suaVoMa } from './_vo-ma.mjs';

test('suaVoMa: trả lại dấu, không đụng chữ đang đúng', () => {
  const ten = 'Session 4 Chương 2 Hàng hóa, thị trường – Đối tượng';
  assert.equal(suaVoMa(Buffer.from(ten.normalize('NFD'), 'utf8').toString('latin1')), ten);
  assert.equal(suaVoMa(Buffer.from(ten.normalize('NFD'), 'utf8').toString('latin1').normalize('NFD')), ten);
  for (const s of [ten, 'SAU…CUỐI CÙNG THÌ…', 'Café à la carte', 'NHÀ ÃN', '第01课', '']) assert.equal(suaVoMa(s), s);
});

test('kho chương FLM: không tên bộ slide, alt hay chú thích nào còn vỡ mã', () => {
  const dir = path.resolve(import.meta.dirname, '../content/academy/_khoa-flm'); const loi = [];
  for (const f of readdirSync(dir).filter((x) => x.endsWith('.mjs'))) {
    const s = readFileSync(path.join(dir, f), 'utf8');
    const m = s.match(/[\u0080-\u009f]|â€[“”™œ\u009d]|\ufffd(?!q\/)/); // ACC305: ký tự thay thế nằm trong một URL gốc của trường
    if (m) loi.push(`${f}: …${s.slice(Math.max(0, m.index - 30), m.index + 30)}…`);
  }
  assert.deepEqual(loi, []);
});
