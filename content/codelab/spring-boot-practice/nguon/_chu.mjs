import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { strict as assert } from 'node:assert';
import { dir } from './_du-an.mjs';

const base=path.dirname(dir);
const seen=new Map();
const repeats=new Map();
let total=0;
const hints=new Set();
for(const file of fs.readdirSync(base).filter(f=>f.startsWith('spring-boot-practice__'))){
  const pathName=path.relative(process.cwd(),path.join(base,file));
  const isNew=/__sb-(?:7|8|9|10|11|12|13|14|15|16|17|19|20|21)-|__sb-moc-(?:8|9|10|11|12|13|14|15)\./.test(file);
  const original=isNew?null:JSON.parse(execFileSync('git',['show','519c20b51:'+pathName],{encoding:'utf8'}));
  const published=JSON.parse(fs.readFileSync(pathName));
  const module=(await import('./'+published.moduleSlug+'.mjs')).default;
  for(const [i,ex] of published.exercises.entries()){
    const past=original?.exercises[i]??ex;
    assert.equal(ex.title,past.title);
    assert.equal(ex.hintsJson.length,3);
    assert.equal(ex.gradeKind,past.gradeKind);
    for(const l of ['vi','en']){
      const source=module.de[i];
      const statement=source.moTa[l];
      const answer=source.giaiThich[l];
      assert.ok(statement.includes(published.moduleSlug)&&statement.includes('<ul>'),ex.title);
      assert.equal(statement, l==='vi'?ex.problemHtmlVi:ex.problemHtml,ex.title);
      assert.equal(answer,l==='vi'?ex.solutionExplanationHtmlVi:ex.solutionExplanationHtml,ex.title);
      if(!isNew)assert.ok(answer.replace(/<pre[\s\S]*?<\/pre>/g,'').replace(/<[^>]+>/g,' ').trim().split(/\s+/).length>=60,ex.title);
      if(ex.gradeKind==='manual')assert.ok(statement.includes('DeskTest.java')&&statement.includes('Caused by'));
      for(const hint of source.goiY){
        assert.ok(!hints.has(hint[l]),hint[l]);
        hints.add(hint[l]);
      }
      for(const sentence of (statement+' '+answer).replace(/<pre>[\s\S]*?<\/pre>/g,' ').replace(/<[^>]+>/g,' ').split(/(?<=[.!?])\s+/)){
        const value=sentence.trim();
        if(value.length<22)continue;
        const names=seen.get(value)??new Set();
        names.add(ex.title);
        seen.set(value,names);
        if(names.size>1)repeats.set(value,names.size);
      }
    }
    if(isNew){total++;continue;}
    if(ex.title!=='First eight bytes' && ex.title!=='Declared image type' && ex.title!=='Thread cleanup'){
      assert.deepEqual(ex.starterCodeJson,past.starterCodeJson,ex.title);
      assert.deepEqual(ex.solutionCodeJson,past.solutionCodeJson,ex.title);
    }
    const t=structuredClone(ex.testsJson);
    if(t.loai==='choice'){
      const [q]=t.cauHoi;
      const old=past.testsJson.cauHoi[0];
      const correct=a=>a.luaChon.find(x=>x.ma===a.dapAn[0]).noiDung;
      assert.equal(correct(q),correct(old),ex.title);
      delete q.giaiThich;
      delete old.giaiThich;
    }
    // Đề 4.4-5 đổi bộ kiểm vì bản cũ luôn ra 0.
    if(ex.title!=='Thread cleanup')assert.deepEqual(t,past.testsJson,ex.title);
    total++;
  }
}
const track=JSON.parse(fs.readFileSync(path.join(base,'_track.json')));
const expected=track.modules.reduce((n,m)=>n+(/lab-|moc-/.test(m.slug)?(/^sb-(19|21)-/.test(m.slug)?2:1):/^sb-(1[5-9]|2[01])-/.test(m.slug)?4:5),0);
assert.equal(total,expected);
assert.equal(hints.size,expected*6);
console.log({total,hints:hints.size,repeatCount:repeats.size});
for(const [s,n] of repeats)console.log(n,s);
assert.equal(repeats.size,0);
