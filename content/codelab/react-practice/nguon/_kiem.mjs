import {verifyFirst,verifyWarmup} from './_probe.mjs';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';
import ts from '../../../../frontend/public/vendor/typescript-6.0.3/typescript.js';
import {posix} from 'node:path';
import {chamTinh} from '../../../../src/services/codeLab.cham.ts';
import course from '../../../courses/react.mjs';
import {saiMau} from './_sai-mau.mjs';
import {demKiem, testsCongKhai} from '../../../../src/services/codeLab.cham.ts';

const directory = fileURLToPath(new URL('../',import.meta.url));
const read = name => JSON.parse(readFileSync(name,'utf8'));
const track = read(join(directory,'_track.json'));
const lessons = course.sections.slice(1).flatMap(section => section.lessons)
  .filter(lesson => ['LESSON','EXERCISE'].includes(lesson.type));
assert.deepEqual(track.modules.map(m=>m.slug),lessons.map(l=>l.slug));
const normalize = s => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[^\p{L}\d]+/gu,' ').trim();
const titles = new Set();
const list = [];
const counts = {};
let total=0,hidden=0,questions=0,longest=0;
const words = s => s.replace(/<pre>.*?<\/pre>/gs,' ').replace(/<[^>]+>/g,' ').trim().split(/\s+/).length;
let copies=0,newLarge=0;
let parsed=0,warmups=0;
let min=Infinity,max=0,large=0,manual=0,probes=0;
const errors=[];
for (const {slug} of track.modules) {
  const m = read(join(directory,track.slug+'__'+slug+'.json'));
  assert.equal(m.lesson.course,'react');
  assert.equal(m.lesson.slug,slug);
  const {default:source} = await import('./'+slug+'.mjs');
  const project = slug.startsWith('rx-moc-')||slug==='rx-bao-ve-du-an';
  const newLesson=/^rx-(?:[789]|1[0-4])-/.test(slug);
  assert.ok(project?m.exercises.length===1:(newLesson?[3,4,5]:[5,6]).includes(m.exercises.length),slug);
  if (!project) {
    const first = m.exercises[0];
    assert.equal(first.difficulty,'EASY');
    assert.ok(first.estimatedMinutes < 10);
    const lines = first.solutionCodeJson[0].code.trim().split('\n').length;
    assert.ok(lines>=3 && lines<=10,slug+' '+lines);
    assert.equal(source.de.filter(d=>d._review.quiz).length,1);
    if(newLesson){ verifyWarmup(source.de[0]); warmups++; }
  }
  for (const [i,e] of m.exercises.entries()) {
    const {kind,vi,quiz} = source.de[i]._review;
    const format=quiz?"choice":kind;
    counts[format] = (counts[format] || 0)+1;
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
    for (const suffix of ['', 'Vi']) {
      const plain = s => s.replace(/<pre>.*?<\/pre>/gs,' ').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
      const story=plain(e['problemHtml'+suffix].split('</h4>')[1].split('<h4>')[0]);
      const solution=plain(e['solutionExplanationHtml'+suffix]);
      for (const sentence of story.split(/[.?!]+/).map(s=>s.trim()).filter(Boolean)){
        if(solution.includes(sentence)) {copies++;errors.push(e.title+' · '+sentence);}
      }
    }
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
    if (e.starterCodeJson.length>=3 && lines>=60 && lines<=180) {large++;if(newLesson||project && !/^rx-moc-[1-6]$/.test(slug)) newLarge++;}
    if ((kind==='b'||kind==='f'||project) && e.gradeKind!=='manual') {
      assert.ok(e.starterCodeJson.length>=3 && lines>=60 && lines<=180,e.title+' '+lines);
    }
    if(e.gradeKind!=='choice'){
      const item=source.de[i];
      for(const files of [item.khoiDau,item.loiGiai,item._review.wrong]){
        const pkg=JSON.parse(files['package.json']??'{}');
        for(const [name,code] of Object.entries(files)){
          if(!/\.(jsx?|tsx?|mjs)$/.test(name)) continue;
          const file=ts.createSourceFile(name,code,ts.ScriptTarget.Latest,true,name.endsWith('tsx')?ts.ScriptKind.TSX:name.endsWith('jsx')?ts.ScriptKind.JSX:name.endsWith('ts')?ts.ScriptKind.TS:ts.ScriptKind.JS);
          for(const diag of file.parseDiagnostics) errors.push(e.title+' '+name+' '+diag.messageText);
          for(const stmt of file.statements){
            if(!stmt.moduleSpecifier) continue;
            const spec=stmt.moduleSpecifier.text;
            if(spec.startsWith('.')){
              const path=posix.join(posix.dirname(name),spec);
              if(!['','.js','.jsx','.ts','.tsx'].some(ext=>Object.hasOwn(files,path+ext))) errors.push(name+' '+spec);
            }else if(pkg.dependencies && !spec.startsWith('node:')){
              const key=spec.split('/').slice(0,spec.startsWith('@')?2:1).join('/');
              if(!pkg.dependencies[key]&&!pkg.devDependencies[key]) errors.push(name+' '+key);
            }
          }
          parsed++;
        }
      }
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
assert.equal(wrong.flatMap(m=>m.exercises).length,list.filter(e=>e.gradeKind==='react').length);
assert.ok(large>=14 && newLarge>=14);
if(errors.length) console.log(errors.slice(0,40),errors.length);
assert.deepEqual(errors,[]);
console.log({modules:track.modules.length,exercises:list.length,counts,questions,longest,total,hidden,min,max,compared,large,newLarge,manual,probes,copies,parsed,warmups});
