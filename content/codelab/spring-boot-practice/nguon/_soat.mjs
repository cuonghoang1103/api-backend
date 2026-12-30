import fs from 'node:fs';
import path from 'node:path';
import { strict as assert } from 'node:assert';
import { dir, projects } from './_du-an.mjs';
import './_p3.mjs';
import './_p4.mjs';
import './_p5.mjs';
import './_p6.mjs';
import './_p7.mjs';
import './_p8.mjs';
import './_p9.mjs';
import './_p11.mjs';
import './_p4v.mjs';
import './_p5v.mjs';
import './_p6v.mjs';
import course from '../../../courses/spring-boot.mjs';
import { practiceTrackSlugFor } from '../../../../src/services/codeLab.practice.ts';
import { dungMucLuc, KHOA_CUA_TRACK } from '../../../../frontend/src/lib/codelabToc.ts';
import { docDe } from '../../../../scripts/lib/java-vao-ra.mjs';

const read=file=>JSON.parse(fs.readFileSync(file,'utf8'));
const base=path.dirname(dir);
const track=read(path.join(base,'_track.json'));
const chapters=[3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,19,20,21].filter(i=>course.sections[i].lessons.some(l=>track.modules.some(m=>m.slug===l.slug)));
const expected=chapters.map(i=>course.sections[i]).flatMap(s=>s.lessons.filter(l=>l.type!=='QUIZ' && !/^sb-(?:moc-(?:1[6-9]|2\d)|bao-ve-du-an)/.test(l.slug)));
assert.equal(track.status,'PUBLISHED');
assert.deepEqual(track.modules.map(m=>m.slug),expected.map(l=>l.slug));
assert.equal(practiceTrackSlugFor('spring-boot'),track.slug);
assert.equal(KHOA_CUA_TRACK[track.slug],'spring-boot');
const toc=dungMucLuc(track.slug,track.modules.map((m,i)=>({...m,id:i,sortOrder:i})));
assert.deepEqual(toc.nhom.map(g=>g.so),chapters);
const names=new Set();
const counts={choice:0,java:0,'sql-pg':0,manual:0};
const norm=s=>s.normalize('NFC').trim().toLowerCase();
const english=new Set();
const vi=new Set();
let longest=0;
const report=[];
for(const m of track.modules){
  const data=read(path.join(base,track.slug+'__'+m.slug+'.json'));
  assert.equal(data.lesson.slug,m.slug);
  assert.equal(data.lesson.course,'spring-boot');
  const lesson=(await import('./'+m.slug+'.mjs')).default;
  assert.equal(data.exercises.length,lesson.de.length);
  assert.equal(lesson.de.length,/lab-|moc-/.test(m.slug)?(/^sb-(19|21)-/.test(m.slug)?2:1):/^sb-(1[5-9]|2[01])-/.test(m.slug)?4:5);
  const row={choice:0,java:0,'sql-pg':0,manual:0};
  for(const [i,ex] of data.exercises.entries()){
    const {gradeKind:kind,testsJson:t}=ex;
    assert.equal(kind,t.loai);
    assert.ok(ex.problemHtmlVi&&ex.solutionExplanationHtmlVi&&ex.solutionExplanationHtml);
    assert.ok(ex.title&&ex.examplesJson.length&&ex.hintsJson.length>=2);
    const v=lesson.de[i].tieuDe.vi;
    assert.ok(!english.has(norm(ex.title))&&!vi.has(norm(v)),ex.title);
    english.add(norm(ex.title));
    vi.add(norm(v));
    row[kind]++;
    counts[kind]++;
    assert.equal(new Set(ex.tags).size,ex.tags.length,ex.title);
    if(/^sb-(1[567]|19|20|21)-/.test(m.slug)){
      assert.equal(ex.mistakesJson.length,2,ex.title);
      for(const mistake of ex.mistakesJson){
        const texts=mistake.loi.split('|||');
        assert.equal(texts.length,2,ex.title);
        for(const text of texts)assert.ok(text.endsWith('.') && !/[!?]|\.\s+\p{Lu}/u.test(text),text);
      }
      assert.ok(!ex.problemHtml.includes('Comparison case'),ex.title);
      assert.ok(!ex.problemHtmlVi.includes('Trường hợp đối chiếu'),ex.title);
    }
    if(kind==='choice'){
      const q=t.cauHoi[0];
      assert.equal(q.luaChon.length,4);
      assert.equal(q.dapAn.length,1);
      const answer=q.luaChon.find(o=>o.ma===q.dapAn[0]);
      assert.ok(answer&&q.giaiThich.includes('|||'));
      if(q.luaChon.every(o=>o.noiDung.length<answer.noiDung.length||o===answer))longest++;
    }
    if(kind==='manual'){
      assert.equal(t.chayTaiMay,undefined);
      const key=lesson.de[i].id.split('-')[1];
      for(const [version,files] of [['start',ex.starterCodeJson],['solved',ex.solutionCodeJson]]){
        const contents=Object.fromEntries(files.map(f=>[f.name,f.code.replace(/[ \t]+$/gm,'').trimEnd()]));
        assert.deepEqual(contents,Object.fromEntries(Object.entries(projects[key][version]).map(([f,code])=>[f,code.replace(/[ \t]+$/gm,'').trimEnd()])));
      }
    }
    if(kind==='java'){
      const de=docDe(ex);
      assert.equal(de.release,21);
      assert.equal(de.cases.length,t.kiem.length);
      assert.ok(de.cases.every((c,n)=>c.expected===t.kiem[n].mongDoi));
    }
    if(kind==='sql-pg') assert.ok(t.kiem.every(k=>k.mongDoi||k.thu));
  }
  report.push([m.slug,...Object.values(row),data.exercises.length]);
}
const added=chapters.filter(i=>[10,12,13,14].includes(i));
const lessons=added.reduce((n,i)=>n+course.sections[i].lessons.filter(l=>l.type!=='QUIZ'&&!/lab-|moc-/.test(l.slug)).length,0);
const extra=chapters.filter(i=>i>=15);
const sqlCount=extra.filter(i=>i<=16).length;
const ordinary=extra.reduce((n,i)=>n+course.sections[i].lessons.filter(l=>l.type==='LESSON'&&!l.slug.includes('-lab-')).length,0);
const javaCount=ordinary*2-Number(extra.includes(16))-Number(extra.includes(21));
assert.deepEqual(counts,{choice:89+3*lessons+4*ordinary-javaCount-sqlCount,java:85+2*lessons+javaCount,'sql-pg':28+sqlCount,manual:39+2*added.length+extra.length+extra.filter(i=>i===19||i===21).length});
for(const d of fs.readdirSync(path.dirname(base),{withFileTypes:true})){
  if(!d.isDirectory()||d.name===track.slug)continue;
  const folder=path.join(path.dirname(base),d.name);
  for(const f of fs.readdirSync(folder).filter(f=>f.includes('__')&&f.endsWith('.json'))){
    const obj=read(path.join(folder,f));
    for(const ex of obj.exercises??[]){
      if(typeof ex.title==='string'&&english.has(norm(ex.title)))names.add(ex.title);
    }
  }
}
assert.equal(names.size,0,[...names].join(', '));
console.log('Bài, khuôn, tiêu đề, mục lục',counts,'Đáp án dài nhất riêng',longest);
console.log(report.map(r=>r.join(' | ')).join('\n'));
