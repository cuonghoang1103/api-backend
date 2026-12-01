#!/usr/bin/env node
// Máy kiểm khuôn cho một ngày chặng Nền tảng A0 (JSON Lesson[]). Dùng: node a0-kiem.mjs ngay1.json [ngay2.json …]
// Chỉ ĐỌC. Kiểm: khuôn khối, id a0dN- duy nhất, đáp án, IPA phatam (không dấu nhấn, đủ cụm), build.answer ⊂ chips.
import { readFileSync } from 'node:fs';

const KHOI = new Set(['h', 'p', 'table', 'note', 'examples', 'patterns', 'rule', 'recap', 'vocab', 'phatam', 'dialogue', 'listen',
  'mcq', 'quiz', 'build', 'dictation', 'speak', 'hinh', 'canh', 'sodo', 'moBai']);
const GIONG = new Set(['uk-nu', 'uk-nam', 'us-nu', 'us-nam', 'dan']);
const CO_ID = new Set(['phatam', 'listen', 'mcq', 'quiz', 'build', 'dictation', 'speak']);
let tongLoi = 0;
const idToanBo = new Set();

for (const tep of process.argv.slice(2)) {
  const loi = [];
  const N = Number(/(\d+)/.exec(tep.split('/').pop())?.[1]);
  const tienTo = `a0d${N}-`;
  let ls;
  try { ls = JSON.parse(readFileSync(tep, 'utf8')); } catch (e) { console.log(`✗ ${tep}: JSON hỏng — ${e.message}`); tongLoi++; continue; }
  if (!Array.isArray(ls)) { console.log(`✗ ${tep}: không phải mảng`); tongLoi++; continue; }
  const kinds = ls.map((l) => l.kind).join(',');
  const ngayKiemTra = N % 7 === 0;
  const khuon = ngayKiemTra ? 'vocab,conversation,speaking,review' : 'vocab,conversation,speaking,homework';
  if (kinds !== khuon) loi.push(`thứ tự kind = ${kinds} (cần ${khuon})`);
  let soCauBT = 0;
  let soPhatam = 0;
  for (const l of ls) {
    const id = (x) => { if (!x?.startsWith(tienTo)) loi.push(`id sai tiền tố: ${x}`); if (idToanBo.has(x)) loi.push(`id trùng: ${x}`); idToanBo.add(x); };
    id(l.id);
    if (!l.goal || !l.title || typeof l.minutes !== 'number') loi.push(`${l.id}: thiếu goal/title/minutes`);
    if (l.blocks?.[0]?.t !== 'recap') loi.push(`${l.id}: khối đầu không phải recap`);
    if (ngayKiemTra && l.kind === 'review' && l.id !== `${tienTo}kiem-tra`) loi.push(`bài kiểm tra phải có id ${tienTo}kiem-tra`);
    for (const b of l.blocks ?? []) {
      if (!KHOI.has(b.t)) loi.push(`${l.id}: khối lạ ${b.t}`);
      if (CO_ID.has(b.t)) id(b.id);
      const dem = () => { if (l.kind === 'homework' || l.kind === 'review') soCauBT += (b.items ?? []).length; };
      switch (b.t) {
        case 'vocab':
          for (const v of b.items) {
            if (!/^\/.+\/$/.test(v.ipa)) loi.push(`${l.id}: vocab ${v.w} ipa không trong /…/: ${v.ipa}`);
            for (const k of ['w', 'pos', 'vi', 'ex', 'exVi']) if (!v[k]) loi.push(`${l.id}: vocab ${v.w} thiếu ${k}`);
          }
          break;
        case 'phatam':
          soPhatam++;
          for (const it of b.items) {
            if (/[ˈˌ/]/.test(it.ipa)) loi.push(`${b.id}: ipa có dấu nhấn hoặc /: "${it.ipa}"`);
            const tu = it.text.replace(/[.,!?;:"“”]/g, ' ').trim().split(/\s+/).filter(Boolean);
            const cum = it.ipa.trim().split(/\s+/);
            if (tu.length !== cum.length) loi.push(`${b.id}: "${it.text}" ${tu.length} từ ≠ ${cum.length} cụm IPA`);
          }
          break;
        case 'mcq':
          dem();
          for (const q of b.items) {
            if (!(Number.isInteger(q.correct) && q.correct >= 0 && q.correct < q.options.length)) loi.push(`${b.id}: correct ngoài phạm vi — ${q.q}`);
            if (new Set(q.options).size !== q.options.length) loi.push(`${b.id}: phương án trùng — ${q.q}`);
            if (!q.why) loi.push(`${b.id}: thiếu why — ${q.q}`);
          }
          break;
        case 'quiz':
          dem();
          if (!['fill', 'translate'].includes(b.kind)) loi.push(`${b.id}: kind quiz lạ ${b.kind}`);
          for (const q of b.items) {
            if (!q.answers?.length) loi.push(`${b.id}: thiếu answers — ${q.q}`);
            if (b.kind === 'fill' && !q.q.includes('___')) loi.push(`${b.id}: câu fill không có ___ — ${q.q}`);
          }
          break;
        case 'build':
          dem();
          for (const q of b.items) {
            const con = [...q.chips];
            for (const a of q.answer) { const i = con.indexOf(a); if (i < 0) loi.push(`${b.id}: mảnh "${a}" không có trong chips — ${q.vi}`); else con.splice(i, 1); }
          }
          break;
        case 'dictation':
          dem();
          for (const q of b.items) if (!q.answer || !q.spell) loi.push(`${b.id}: thiếu spell/answer`);
          break;
        case 'listen':
          for (const x of b.lines) if (x.voice && !GIONG.has(x.voice)) loi.push(`${b.id}: giọng lạ ${x.voice}`);
          if (!b.lines?.length) loi.push(`${b.id}: không có lời`);
          break;
        case 'speak':
          if (!b.questions?.length) loi.push(`${b.id}: không có câu hỏi`);
          break;
      }
    }
  }
  if (soPhatam !== (ngayKiemTra ? 2 : 1)) loi.push(`có ${soPhatam} khối phatam (cần ${ngayKiemTra ? 2 : 1})`);
  if (soCauBT < 25) loi.push(`bài tập chỉ ${soCauBT} câu (< 25)`);
  console.log(`${loi.length ? '✗' : '✓'} ${tep}: ${ls.length} bài · bài tập ${soCauBT} câu · phatam ${soPhatam}${loi.length ? '' : ' · 0 lỗi khuôn'}`);
  for (const x of loi) console.log('   - ' + x);
  tongLoi += loi.length;
}
process.exit(tongLoi ? 1 : 0);
