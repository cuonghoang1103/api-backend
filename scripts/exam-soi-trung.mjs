#!/usr/bin/env node
/**
 * exam-soi-trung.mjs — tìm chỗ các đề của cùng một môn nói ngược nhau (23/12/2026). Chỉ đọc, chỉ in, không sửa.
 *
 *   node scripts/exam-soi-trung.mjs                  # mọi môn
 *   node scripts/exam-soi-trung.mjs PRO192           # một môn
 *   node scripts/exam-soi-trung.mjs PRO192 --cau "cụm chữ tiếng Anh"   # câu này đã có ở đề nào, đáp án gì
 *
 * In hai loại: (1) cùng câu hỏi, cùng bộ phương án mà hai đề chấm khác nhau; (2) một câu nằm hai lần trong một đề.
 * Câu đang ẩn (`an: true`) bỏ qua. Đây là chỗ cần người xem, không phải lỗi chắc chắn: có câu hỏi khác nhau ở hình.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../content/exams');
const doi = process.argv.slice(2);
const viTri = doi.indexOf('--cau');
const cum = viTri >= 0 ? doi[viTri + 1] : null;
const monLoc = viTri === 0 ? null : doi[0];

const en = (s) => (String(s).includes('|||') ? String(s).split('|||')[0] : String(s).split('class="ml-vi"')[0]);
const chu = (s) => en(s).replace(/<\/?(?:div|p|span|strong|em|b|i|u|code|pre|sub|sup|br)\b[^>]*>/g, '').replace(/<div $/, '').replace(/\s+/g, '').toLowerCase();

const cau = [];
for (const f of fs.readdirSync(GOC).filter((x) => x.endsWith('.mjs') && !x.startsWith('_')).sort()) {
  const { default: spec } = await import(pathToFileURL(path.join(GOC, f)));
  const mon = spec?.course?.courseCode ?? spec?.course?.slug;
  if (!mon || (monLoc && mon.toLowerCase() !== monLoc.toLowerCase())) continue;
  for (const e of spec.exams ?? []) (e.questions ?? []).forEach((q, i) => { if (q.kind === 'MCQ' && !q.an) cau.push({ mon, de: `${mon} ${e.code}`, ten: `${mon} ${e.code}#${i + 1}`, q }); });
}
const dap = (x) => x.q.correctIndexes.map((i) => chu(x.q.options[i].text)).sort().join('¦');
const ten = (x) => `${x.ten}[${x.q.correctIndexes.map((i) => String.fromCharCode(65 + i)).join('')}]`;

if (cum) {
  const c = chu(cum);
  const r = cau.filter((x) => chu(x.q.prompt).includes(c));
  console.log(r.length ? r.map((x) => `${ten(x)}  ${x.q.correctIndexes.map((i) => en(x.q.options[i].text).replace(/\s+/g, ' ')).join(' + ')}`).join('\n') : 'Không đề nào có câu này.');
  process.exit(0);
}

const nhom = new Map();
for (const x of cau) {
  const pa = x.q.options.map((o) => chu(o.text));
  if (!chu(x.q.prompt)) continue;
  const k = [x.mon, chu(x.q.prompt), ...pa.sort()].join('¦');
  if (!nhom.has(k)) nhom.set(k, []);
  nhom.get(k).push(x);
}
const trai = [...nhom.values()].filter((v) => new Set(v.map(dap)).size > 1);
const lap = [...nhom.values()].map((v) => v.filter((x) => v.filter((y) => y.de === x.de).length > 1)).filter((v) => v.length);
const de = (x) => en(x.q.prompt).replace(/<[^>]*>?/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 90);
console.log(`Cùng câu, khác đáp án: ${trai.length} nhóm`);
for (const v of trai) console.log(`  ${v.map(ten).join('  ')}\n      ${de(v[0])}`);
console.log(`\nMột câu nằm hai lần trong một đề: ${lap.length} nhóm`);
for (const v of lap) console.log(`  ${v.map((x) => x.ten).join('  ')}`);
