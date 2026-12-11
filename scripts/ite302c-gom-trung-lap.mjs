// Gom câu trùng giữa các đề ITE302c-FE*.mjs (bản trắc nghiệm có đáp án) ⇒ báo cáo nhóm.
import fs from 'node:fs';
const R = '/Users/admin/Downloads/api-backend/content/exams/';
const files = fs.readdirSync(R).filter(f => /^ITE302c-FE\d+\.mjs$/.test(f));
const en = s => (s.match(/<div class="ml-en">([\s\S]*?)<\/div>/)?.[1] ?? s.split('|||')[0]).replace(/<[^>]+>/g, ' ');
const norm = s => en(s).toLowerCase().replace(/&#39;|&rsquo;|’/g, "'").replace(/&[a-z]+;/g, ' ').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
const optN = o => o.text.split('|||')[0].toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
const qs = [];
for (const f of files) {
  const m = await import(R + f);
  for (const e of m.default.exams) e.questions.forEach((q, i) => qs.push({ de: e.code, i: i + 1, q, p: norm(q.prompt), o: q.options.map(optN), dung: q.correctIndexes.map(k => optN(q.options[k])).sort().join(' || ') }));
}
// so khớp: token Jaccard trên prompt ≥ 0.8, hoặc prompt ≥ 0.6 và tập đáp án giống hệt
const tok = s => new Set(s.split(' ').filter(w => w.length > 2));
const jac = (a, b) => { let n = 0; for (const x of a) if (b.has(x)) n++; return n / (a.size + b.size - n || 1); };
qs.forEach(x => { x.t = tok(x.p); x.ot = new Set(x.o); });
const cha = qs.map((_, i) => i); const tim = i => cha[i] === i ? i : (cha[i] = tim(cha[i]));
for (let a = 0; a < qs.length; a++) for (let b = a + 1; b < qs.length; b++) {
  const A = qs[a], B = qs[b]; if (A.de === B.de) continue;
  const jp = jac(A.t, B.t); if (jp < 0.6) continue;
  const jo = jac(A.ot, B.ot);
  if ((A.p === B.p) || (jp >= 0.85 && jo >= 0.75)) cha[tim(a)] = tim(b);
}
const nhom = new Map(); qs.forEach((x, i) => { const r = tim(i); (nhom.get(r) || nhom.set(r, []).get(r)).push(x); });
const ds = [...nhom.values()].map(g => ({ g, so: new Set(g.map(x => x.de)).size })).filter(x => x.so >= 2).sort((a, b) => b.so - a.so);
const lech = ds.filter(x => new Set(x.g.map(y => y.dung)).size > 1);
console.log('tổng câu', qs.length, 'đề', files.length, 'nhóm trùng (≥2 đề)', ds.length, 'câu thuộc nhóm', ds.reduce((s, x) => s + x.g.length, 0), 'nhóm đáp án lệch', lech.length);
const hist = {}; ds.forEach(x => hist[x.so] = (hist[x.so] || 0) + 1); console.log('phân bố số đề/nhóm', hist);
fs.writeFileSync('/tmp/ite302c-nhom.json', JSON.stringify(ds.map(x => ({ so: x.so, cau: x.g.map(y => ({ de: y.de, i: y.i, p: en(y.q.prompt).trim().slice(0, 160), dung: y.dung })) })), null, 1));
for (const x of lech) { console.log('--- LỆCH', x.so); x.g.forEach(y => console.log('  ', y.de, y.i, en(y.q.prompt).trim().slice(0, 90), '=>', y.dung.slice(0, 70), '| opts:', y.o.length)); }
// chi tiết nhóm lệch: đề bài, phương án (gộp), đáp án theo từng đề
const out = [];
lech.forEach((x, k) => {
  out.push(`## L${k + 1} (${x.so} đề)`);
  const pr = new Set(x.g.map(y => en(y.q.prompt).trim().replace(/\s+/g, ' ')));
  pr.forEach(p => out.push('Q: ' + p.slice(0, 300)));
  const opts = new Set(); x.g.forEach(y => y.q.options.forEach(o => opts.add(o.text.split('|||')[0].trim())));
  [...opts].forEach(o => out.push('  - ' + o.slice(0, 200)));
  const dem = {}; x.g.forEach(y => { dem[y.dung] = (dem[y.dung] || []).concat(y.de); });
  Object.entries(dem).forEach(([d, des]) => out.push(`  => [${des.length}] ${d.slice(0, 200)}  (${des.join(',')})`));
});
fs.writeFileSync('/tmp/ite302c-lech.md', out.join('\n'));
// ===== Dựng đề trùng lặp =====
// Phân xử 20 nhóm lệch đáp án (theo thứ tự lech[]): từ khoá phải có trong đáp án được chọn; co = cờ "chưa chắc".
const PHAN_XU = [
  ['vulnerability audit', 0], ['digital format', 1], ['conception', 0], ['simple text', 0], ['unearth', 0],
  ['face of the organization', 0], ['environment in which', 1], ['delete any erroneous', 1], ['large unrestricted', 0],
  ['availability bias', 1], ['early date', 1], ['', 0], ['transparency', 1], ['institutional knowledge', 1],
  ['best practices', 1], ['', 0], ['classic training', 1], ['fairer but less accurate', 0],
  ['do not exist in your data set', 1], ['all employees', 0],
];
const nam = c => { const m = c.match(/(SP|SU|FA)\s?(20)?(\d\d)/); return m ? +m[3] * 10 + ({ SP: 1, SU: 2, FA: 3 })[m[1]] : 0; };
const tsLech = new Map(lech.map((x, k) => [x, k]));
const cau = [];
let soCo = 0;
for (const x of ds) {
  let rep = [...x.g].sort((a, b) => nam(b.de) - nam(a.de))[0];
  let ghi = '';
  if (tsLech.has(x)) {
    const k = tsLech.get(x), [tk, co] = PHAN_XU[k];
    if (tk) rep = [...x.g].sort((a, b) => nam(b.de) - nam(a.de)).find(y => y.dung.includes(tk)) ?? (() => { throw new Error('không thấy ' + tk); })();
    if (co) {
      soCo++;
      const dem = {}; x.g.forEach(y => { const t = y.q.correctIndexes.map(i => y.q.options[i].text.split('|||')[0].trim()).join(' + '); dem[t] = (dem[t] || 0) + 1; });
      const ds2 = Object.entries(dem).map(([t, n]) => `${n} đề: <i>${t}</i>`).join('; ');
      ghi = `<div class="ml-vi"><p>⚠️ <b>Đáp án các đề cũ không thống nhất</b> (${ds2}). Ở đây chọn theo nội dung khoá học; đi thi nếu gặp, ưu tiên đáp án này nhưng nhớ cả phương án kia.</p></div><div class="ml-en"><p>⚠️ Past answer keys disagree (${ds2.replace(/đề/g, 'papers')}). The answer here follows the course content.</p></div>`;
    }
  }
  const q = structuredClone(rep.q);
  const nhan = `<div class="ml-vi"><p>🔁 <b>Xuất hiện ở ${x.so}/12 đề</b></p></div><div class="ml-en"><p>🔁 <b>Seen in ${x.so}/12 papers</b></p></div>`;
  q.prompt = nhan + q.prompt;
  q.explanation = ghi + (q.explanation || '');
  cau.push(q);
}
const diem = +(10 / cau.length).toFixed(4);
cau.forEach(q => q.points = diem);
const goc = (await import(R + 'ITE302c-FE12.mjs')).default.exams[0];
const de = {
  course: { courseCode: 'ITE302c' },
  exams: [{
    kind: 'FE', code: 'TRUNG-LAP',
    title: `ITE302c — Duplicate questions across 12 papers (${cau.length} questions)|||ITE302c — Đề TRÙNG LẶP gom từ 12 đề (${cau.length} câu)`,
    description: `Every question that appears in at least 2 of the 12 FE papers, merged once and sorted by how often it appears (6/12 papers first). Learn these first: they are the most likely to come back.|||Mọi câu xuất hiện ở ít nhất 2 trong 12 đề FE, gộp còn một lần và xếp theo số lần xuất hiện (câu có ở 6/12 đề đứng đầu). Học bộ này trước: đây là những câu dễ ra lại nhất.`,
    durationMinutes: 200, totalPoints: 10, passMark: 4, source: goc.source,
    shuffleQuestions: false, shuffleOptions: false, instructions: goc.instructions, isPublished: true,
    questions: cau,
  }],
};
fs.writeFileSync('/Users/admin/Downloads/api-backend/content/exams/ITE302c-TRUNG-LAP.mjs',
  `// Sinh bởi scratchpad gom.mjs (11/12/2026): gom câu trùng của ITE302c-FE1…FE12 (khớp đề bài + phương án), 20 nhóm lệch đáp án đã phân xử tay.\nexport default ${JSON.stringify(de, null, 2)};\n`);
console.log('ĐÃ GHI', cau.length, 'câu; cờ chưa chắc', soCo, '; điểm/câu', diem);
