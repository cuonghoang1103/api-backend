// CHỈ ĐỌC: đếm câu quiz có đáp án đúng là câu DÀI NHẤT (WEB-18, 22/12/2026). node scripts/quet-quiz-do-dai.mjs [--json ra.json]
import { readdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
const goc = path.resolve(import.meta.dirname, '..');
const chu = (o) => { const t = typeof o === 'string' ? o : String(o?.text ?? o?.label ?? o?.optionText ?? o?.content ?? o?.vi ?? o?.en ?? ''); return t.split('|||').map((x) => x.replace(/<[^>]+>/g, '').replace(/[`*]/g, '').trim()); };
const kq = []; const loi = []; const la = new Map();
function cauHoi(x) {
  const op = x.options ?? x.answers ?? x.choices ?? x.luaChon; if (!Array.isArray(op) || op.length < 2) return null;
  let dung = op.map((o, i) => (o && typeof o === 'object' && (o.isCorrect === true || o.correct === true || o.dung === true) ? i : -1)).filter((i) => i >= 0);
  if (!dung.length) { const c = x.correctIndex ?? x.correctIndexes ?? x.correct ?? x.dapAn ?? x.answer; if (typeof c === 'number') dung = [c]; else if (Array.isArray(c) && c.every(Number.isInteger)) dung = c; }
  return dung.length ? { op, dung } : null;
}
function duyet(o, ctx, da) {
  if (!o || typeof o !== 'object' || da.has(o)) return; da.add(o);
  if (Array.isArray(o)) return o.forEach((x) => duyet(x, ctx, da));
  const c = o.slug && (o.lessonType || o.type || o.content != null) ? { ...ctx, bai: o.slug } : ctx;
  const q = cauHoi(o);
  if (q) {
    const L = q.op.map((x) => { const t = chu(x); return t[t.length - 1].length; }); const max = Math.max(...L);
    const nhieu = q.dung.length > 1; const d = q.dung[0]; const sai = L.filter((_, i) => !q.dung.includes(i)); const maxSai = Math.max(0, ...sai);
    if (L[d] == null) { loi.push([ctx.khoa, c.bai, 'chỉ số đáp án sai']); return; }
    kq.push({ khoa: c.khoa, nhom: c.nhom, bai: c.bai, n: L.length, nhieu, dai: !nhieu && L[d] === max && maxSai < max, ro: !nhieu && L[d] >= maxSai * 1.4 && L[d] - maxSai >= 12, viTri: d, giaiThich: !!(o.explanation || o.explain || o.giaiThich) });
  }
  for (const [k, v] of Object.entries(o)) if (k !== 'content') duyet(v, c, da);
}
for (const [nhom, tm] of [['courses', 'content/courses'], ['academy', 'content/academy']]) for (const f of readdirSync(path.join(goc, tm)).filter((x) => x.endsWith('.mjs') && !x.startsWith('_'))) {
  const tep = path.join(goc, tm, f); try { const m = await import(pathToFileURL(tep).href); duyet(m.default ?? m, { khoa: f.replace('.mjs', ''), nhom }, new Set()); } catch (e) { loi.push([f, String(e.message).slice(0, 80)]); }
}
const pt = (a, b) => (b ? ((100 * a) / b).toFixed(1) : '0') + '%';
for (const nh of ['courses', 'academy']) {
  const A = kq.filter((x) => x.nhom === nh && !x.nhieu); const B = new Map(); for (const x of A) { const k = x.khoa + '/' + x.bai; if (!B.has(k)) B.set(k, []); B.get(k).push(x); }
  const quiz = [...B.values()]; const hoc = quiz.filter((q) => q.filter((x) => x.dai).length / q.length >= 0.7).length;
  console.log(`\n== ${nh}: ${A.length} câu một đáp án (${kq.filter((x) => x.nhom === nh && x.nhieu).length} câu nhiều đáp án bỏ qua), ${quiz.length} quiz, ${new Set(A.map((x) => x.khoa)).size} khoá`);
  console.log('đúng dài nhất', A.filter((x) => x.dai).length, pt(A.filter((x) => x.dai).length, A.length), '| ngẫu nhiên kỳ vọng', pt(A.reduce((s, x) => s + 1 / x.n, 0), A.length), '| dài hơn hẳn ≥1,4×', A.filter((x) => x.ro).length, pt(A.filter((x) => x.ro).length, A.length), '| quiz đạt ≥70% nhờ chọn dài nhất', hoc, pt(hoc, quiz.length), '| có giải thích', pt(A.filter((x) => x.giaiThich).length, A.length));
  console.log('vị trí đúng', [0, 1, 2, 3].map((i) => 'ABCD'[i] + ' ' + pt(A.filter((x) => x.viTri === i).length, A.length)).join(' '));
  const K = {}; for (const x of A) { (K[x.khoa] ??= [0, 0])[1]++; if (x.dai) K[x.khoa][0]++; }
  console.log('tệ nhất', Object.entries(K).filter(([, v]) => v[1] >= 30).sort((a, b) => b[1][0] / b[1][1] - a[1][0] / a[1][1]).slice(0, 12).map(([k, v]) => `${k} ${v[0]}/${v[1]}`).join(', '));
}
console.log('\nlỗi nạp', loi.length, loi.slice(0, 5)); const i = process.argv.indexOf('--json'); if (i > 0) writeFileSync(process.argv[i + 1], JSON.stringify(kq));
