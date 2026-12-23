// Chặn ba lỗi máy từng lên web (QUIZMAHTML2312, DAONGU2312): chuỗi viết VI|||EN thay vì EN|||VI, số kiểu Việt ở vế tiếng Anh,
// mã HTML hiện nguyên trong quiz (trình làm quiz in chữ thuần, chỉ hiểu dấu `). Chạy riêng: node --test scripts/quiz-song-ngu.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { T, chuoiQuiz } from './quiz-viet-lai/loi-may.mjs';

const GOC = path.resolve(import.meta.dirname, '..', 'content');
const VI = /[ăâđêôơưàáạảãèéẹẻẽìíịỉĩòóọỏõùúụủũỳýỵỷỹấầẩẫậắằẳẵặếềểễệốồổỗộớờởỡợứừửữự]/i;
const RIENG = /[ăđơưạảẹẻẽịỉĩọỏụủũỵỷỹấầẩẫậắằẳẵặếềểễệốồổỗộớờởỡợứừửữự]/i; // dấu chỉ tiếng Việt mới có (bỏ é, à, ô… vì có tên Pháp)
const chuTran = (s) => s.replace(/<[^>]+>|`[^`]*`|["“][^"”]*["”]|&[a-z#0-9]+;/g, ' ');
const tu = (s) => chuTran(s).match(/\p{L}+/gu) || [];

/** Vế trước là tiếng Việt, vế sau có chữ mà không có chữ Việt nào ⇒ đảo vế. */
export function daoVe(s) {
  const i = s.indexOf('|||'); if (i < 0) return false;
  const e = tu(s.slice(0, i)); const v = tu(s.slice(i + 3));
  const viet = e.filter((x) => VI.test(x));
  return viet.length > 0 && viet.length / e.length >= 0.25 && RIENG.test(viet.join('')) && v.length > 0 && !v.some((x) => VI.test(x));
}
/** Vế tiếng Anh có số viết kiểu Việt mà đơn vị cho biết chắc: "2,5%", "9,4×", "371.550 bytes". Số mơ hồ (1.349 ms) không bắt. */
export function soKieuViet(s) {
  const i = s.indexOf('|||'); if (i < 0) return null;
  const e = s.slice(0, i).replace(/`[^`]*`/g, ' ');
  return /(?<![\w.,/:$([{-])(?:\d+,\d{1,2}(?:%|×| ?(?:ms|KB|MB|GB)\b)|[1-9]\d{0,2}(?:\.\d{3})+(?: (?:bytes|lines|rules|rows|requests|req\/s|users|files|devices|records|keys|connections)\b))/.exec(e)?.[0] ?? null;
}

const chuoi = []; const quiz = [];
for (const a of ['courses', 'academy']) for (const f of readdirSync(path.join(GOC, a)).filter((x) => x.endsWith('.mjs'))) {
  const khoa = `${a}/${f.slice(0, -4)}`; const m = await import(pathToFileURL(path.join(GOC, a, f)).href); const spec = m.default ?? m;
  const c = spec.course || {}; const them = (cho, s) => { if (typeof s === 'string') chuoi.push([cho, s]); };
  for (const k of ['title', 'shortDescription']) them(khoa, c[k]);
  for (const s of spec.sections || c.sections || []) { them(khoa, s.title); for (const l of s.lessons || []) { them(`${khoa} ${l.slug}`, l.title); them(`${khoa} ${l.slug}`, l.description); } }
  for (const q of chuoiQuiz(m)) for (const s of [q.question, ...q.options, q.explanation]) if (typeof s === 'string') { chuoi.push([khoa, s]); quiz.push([khoa, s]); }
}
const inRa = (ds) => `${ds.length} chuỗi:\n${ds.slice(0, 8).map(([k, s]) => `  ${k}: ${String(s).slice(0, 140)}`).join('\n')}`;

test('hàm nhận ra lỗi, không bắt nhầm', () => {
  assert.equal(daoVe('Chương 1 — Tổng quan|||Chapter 1 — Overview'), true);
  assert.equal(daoVe('Chapter 1 — Overview|||Chương 1 — Tổng quan'), false);
  assert.equal(daoVe('Only Đặng Tuấn Anh|||Chỉ Đặng Tuấn Anh'), false);
  assert.equal(daoVe('SQL|||SQL'), false);
  assert.equal(soKieuViet('It emits 371.550 bytes|||Nó sinh 371.550 byte'), '371.550 bytes');
  assert.equal(soKieuViet('drops 2,5% of it|||rớt 2,5%'), '2,5%');
  assert.equal(soKieuViet('took 1.349 ms, 371,550 bytes, 2.5%, f(1,2)|||mất'), null);
  assert.notEqual(T('<code>a &lt; b</code>', 'courses/x'), '<code>a &lt; b</code>');
});
test('đọc đủ kho', () => { assert.ok(quiz.length > 100000, `mới đọc ${quiz.length} chuỗi quiz`); });
test('chuỗi song ngữ viết EN|||VI, không đảo vế', () => { const x = chuoi.filter(([, s]) => daoVe(s)); assert.equal(x.length, 0, inRa(x)); });
test('vế tiếng Anh không có số kiểu Việt', () => { const x = chuoi.filter(([, s]) => soKieuViet(s)); assert.equal(x.length, 0, inRa(x)); });
test('quiz không còn thẻ <code> hay mã HTML hiện nguyên', () => { const x = quiz.filter(([k, s]) => T(s, k) !== s); assert.equal(x.length, 0, inRa(x) + '\n  Sửa bằng: node scripts/quiz-viet-lai/loi-may.mjs ghi'); });
