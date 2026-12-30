import {verifyFirst} from './_probe.mjs';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';
import {chamTinh} from '../../../../src/services/codeLab.cham.ts';
import course from '../../../courses/react.mjs';
import {saiMau} from './_sai-mau.mjs';
import {demKiem, testsCongKhai} from '../../../../src/services/codeLab.cham.ts';

const directory = fileURLToPath(new URL('../',import.meta.url));
const read = name => JSON.parse(readFileSync(name,'utf8'));
const track = read(join(directory,'_track.json'));
const lessons = course.sections.slice(1,7).flatMap(section => section.lessons)
  .filter(lesson => ['LESSON','EXERCISE'].includes(lesson.type));
assert.deepEqual(track.modules.map(m=>m.slug),lessons.map(l=>l.slug));
const normalize = s => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[^\p{L}\d]+/gu,' ').trim();
const titles = new Set();
const list = [];
const counts = {};
let total=0,hidden=0,questions=0,longest=0;
const words = s => s.replace(/<pre>.*?<\/pre>/gs,' ').replace(/<[^>]+>/g,' ').trim().split(/\s+/).length;
let min=Infinity,max=0,large=0,manual=0,probes=0;
const errors=[];
for (const {slug} of track.modules) {
  const m = read(join(directory,track.slug+'__'+slug+'.json'));
  assert.equal(m.lesson.course,'react');
  assert.equal(m.lesson.slug,slug);
  const {default:source} = await import('./'+slug+'.mjs');
  const project = slug.startsWith('rx-moc-');
  assert.ok(project?m.exercises.length===1:[5,6].includes(m.exercises.length),slug);
  if (!project) {
    const first = m.exercises[0];
    assert.equal(first.difficulty,'EASY');
    assert.ok(first.estimatedMinutes < 10);
    const lines = first.solutionCodeJson[0].code.trim().split('\n').length;
    assert.ok(lines>=3 && lines<=10,slug+' '+lines);
    assert.equal(source.de.filter(d=>d._review.quiz).length,1);
  }
  for (const [i,e] of m.exercises.entries()) {
    const {kind,vi,quiz} = source.de[i]._review;
    counts[kind] = (counts[kind] || 0)+1;
    list.push(e);
    for (const title of [e.title,vi]) {
      const normalized = normalize(title);
      assert.ok(!titles.has(normalized),title);
      titles.add(normalized);
    }
    assert.ok(['react','choice','manual'].includes(e.gradeKind));
    assert.ok(!e.problemHtmlVi.includes('<h4>Yêu cầu</h4>'));
    assert.ok(!e.problemHtml.includes('<h4>Requirements</h4>'));
    assert.ok(!e.solutionExplanationHtmlVi.includes('Đối chiếu kết quả với ví dụ'));
    assert.ok(e.solutionExplanationHtmlVi.includes('</p><pre>'));
    for (const h of [e.problemHtml,e.problemHtmlVi]) {
      assert.ok(h?.includes('<ol>') && h.match(/<h4>/g)?.length>=5,e.title);
    }
    for (const h of [e.solutionExplanationHtml,e.solutionExplanationHtmlVi]) {
      const n = words(h);
      min = Math.min(n,min);
      max = Math.max(n,max);
      if(n<150||n>300) errors.push(e.title+' '+n);
    }
    const lines=e.starterCodeJson.reduce((n,f)=>n+f.code.trim().split('\n').length,0);
    if (e.starterCodeJson.length>=3 && lines>=60 && lines<=180) large++;
    if ((kind==='b'||kind==='f'||project) && e.gradeKind!=='manual') {
      assert.ok(e.starterCodeJson.length>=3 && lines>=60 && lines<=180,e.title+' '+lines);
    }
    if (e.gradeKind==='manual') {manual++; continue;}
    if (e.gradeKind==='choice') {
      const questionsList=e.testsJson.cauHoi;
      assert.ok(questionsList.length>=2);
      const answers=Object.fromEntries(questionsList.map(q=>[q.ma,q.dapAn]));
      assert.ok(chamTinh(e.testsJson,answers).every(r=>r.dat));
      assert.ok(chamTinh(e.testsJson,source.de[i]._review.wrong).every(r=>!r.dat));
      assert.ok(chamTinh(e.testsJson,{}).every(r=>!r.dat));
      if (source.de[i]._review.first) {
        verifyFirst(slug,source.de[i]);
        probes++;
      }
      const probe=source.de[i]._review.probe;
      for(const sample of Array.isArray(probe)?probe:[probe]) {
        const result=vm.runInNewContext(sample.code,{URLSearchParams,Response,AbortController}, {timeout:500});
        assert.equal(String(result),sample.expected,e.title);
        probes++;
      }
      questions+=questionsList.length;
      continue;
    }
    const n=demKiem(e.testsJson);
    assert.ok(n.an>0,e.title);
    assert.equal(testsCongKhai(e.testsJson,1).kiem.length,n.tong-n.an);
    total+=n.tong;
    hidden+=n.an;
    assert.ok(!e.testsJson.kiem.some(k=>k.selector?.includes('.')),e.title);
  }
}
assert.ok(Object.values(counts).every(n=>n<=list.length/4));
assert.equal(probes,questions);
const all = fileURLToPath(new URL('../../',import.meta.url));
let compared=0;
for (const folder of readdirSync(all,{withFileTypes:true})) {
  if (!folder.isDirectory() || folder.name===track.slug) continue;
  const path=join(all,folder.name);
  for (const name of readdirSync(path).filter(s=>s.includes('__')&&s.endsWith('.json'))) {
    for (const ex of read(join(path,name)).exercises || []) {
      assert.ok(!titles.has(normalize(ex.title)),name+' '+ex.title);
      compared++;
    }
  }
}
const wrong = await saiMau();
assert.equal(wrong.flatMap(m=>m.exercises).length,list.length-manual-questions/2);
assert.ok(large>=14);
assert.deepEqual(errors,[]);
console.log({modules:track.modules.length,exercises:list.length,counts,questions,longest,total,hidden,min,max,compared,large,manual,probes});
