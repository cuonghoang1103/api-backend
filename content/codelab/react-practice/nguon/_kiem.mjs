import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import course from '../../../courses/react.mjs';
import {saiMau} from './_sai-mau.mjs';
import {demKiem, testsCongKhai} from '../../../../src/services/codeLab.cham.ts';

const directory = fileURLToPath(new URL('../',import.meta.url));
const read = name => JSON.parse(readFileSync(name,'utf8'));
const track = read(join(directory,'_track.json'));
const lessons = course.sections.slice(1,4).flatMap(section => section.lessons)
  .filter(lesson => ['LESSON','EXERCISE'].includes(lesson.type));
assert.deepEqual(track.modules.map(m=>m.slug),lessons.map(l=>l.slug));
const normalize = s => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[^\p{L}\d]+/gu,' ').trim();
const titles = new Set();
const list = [];
const counts = {};
let total=0,hidden=0,questions=0,longest=0;
const words = s => s.replace(/<pre>.*?<\/pre>/gs,' ').replace(/<[^>]+>/g,' ').trim().split(/\s+/).length;
let min=Infinity,max=0;
for (const {slug} of track.modules) {
  const m = read(join(directory,track.slug+'__'+slug+'.json'));
  assert.equal(m.lesson.course,'react');
  assert.equal(m.lesson.slug,slug);
  const {default:source} = await import('./'+slug+'.mjs');
  const project = slug.startsWith('rx-moc-');
  assert.equal(m.exercises.length,project?1:5);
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
    assert.equal(e.gradeKind,'react');
    for (const h of [e.problemHtml,e.problemHtmlVi]) {
      assert.ok(h?.includes('<ol>') && h.match(/<h4>/g)?.length>=5,e.title);
    }
    for (const h of [e.solutionExplanationHtml,e.solutionExplanationHtmlVi]) {
      const n = words(h);
      min = Math.min(n,min);
      max = Math.max(n,max);
      assert.ok(n>=150 && n<=300,e.title+' '+n);
    }
    if (kind==='b') {
      const lines = e.starterCodeJson[0].code.trim().split('\n').length;
      assert.ok(lines>=60 && lines<=150,e.title);
    }
    if (quiz) {
      questions++;
      const answer = source.de[i].loiGiai['src/answer.js'].split("'")[1];
      const choices = source.de[i].loiGiai['src/App.jsx'].split('const choices = ')[1].split('\n\n')[0];
      const options = JSON.parse(choices);
      if (options[answer].length===Math.max(...Object.values(options).map(s=>s.length))) longest++;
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
assert.ok(longest < questions);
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
assert.equal(wrong.flatMap(m=>m.exercises).length,list.length);
console.log({modules:track.modules.length,exercises:list.length,counts,questions,longest,total,hidden,min,max,compared});
