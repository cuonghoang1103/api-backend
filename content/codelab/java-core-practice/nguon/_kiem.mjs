import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { strict as assert } from 'node:assert';
import { chamTinh, testsCongKhai } from '../../../../src/services/codeLab.cham.ts';
import { chamTinh as chamWeb } from '../../../../frontend/src/components/code-lab/cham/chamTinh.ts';
import { chay, track, khoa, cache } from './_chung.mjs';
import { CAN_GHI } from '../../pro192-practice/nguon/_chung.mjs';

const dir = path.dirname(fileURLToPath(cache));
const parent = path.dirname(dir);
const db = JSON.parse(fs.readFileSync(cache));
const list = JSON.parse(fs.readFileSync(path.join(parent,'_track.json'))).modules;
const tmp = fs.mkdtempSync(path.join(dir,'_test-'));
process.env.TMPDIR = tmp;
process.env.PRO192_DUNG='1';
const tasks=[];
const names=new Set();
const stats={manual:0,choice:0,cases:0,hidden:0,wrong:0,starter:0,compileError:0,choicesRejected:0};
const run = (cmd,args,cwd,input='')=>new Promise((resolve,reject)=>{
  const p=spawn(cmd,args,{cwd,stdio:'pipe'});
  let stdout='',stderr='';
  p.stdout.on('data',x=>stdout+=x);
  p.stderr.on('data',x=>stderr+=x);
  p.on('error',reject);
  p.on('close',status=>resolve({status,stdout,stderr}));
  p.stdin.end(input);
});
const check=async (item,ex)=>{
  const {id,choice}=item;
  const dest=path.join(tmp,id);
  fs.mkdirSync(dest);
  function put(files){
    for(const {name,code} of files){
      const file=path.join(dest,name);
      fs.mkdirSync(path.dirname(file),{recursive:true});
      fs.writeFileSync(file,code);
    }
  }
  const grade=async (files,expected,compileError=false)=>{
    put(files);
    const r=await run(process.execPath,['cham.mjs'],dest);
    assert.equal(r.status,expected,id+' '+r.stdout+r.stderr);
    if(compileError)assert.match(r.stdout,/error: incompatible types/);
    else assert.match(r.stdout,/compiled with javac --release 21/,id+' '+r.stdout);
    if(expected===0)assert.match(r.stdout,/ALL CHECKS PASSED/);
    if(expected===1 && !compileError)assert.match(r.stdout,/line\(s\) differ|Exception|ERROR|crash|✘ rule/i,id+' '+r.stdout);
    return [...r.stdout.matchAll(/✘ case (\d+)/g)].map(m=>Number(m[1]));
  };
  if(choice){
    const q=ex.testsJson.cauHoi[0];
    const publicTests=testsCongKhai(ex.testsJson,1);
    assert.ok(!publicTests.cauHoi[0].dapAn);
    assert.equal(new Set(q.luaChon.map(l=>l.noiDung)).size,4);
    for(const l of q.luaChon){
      const accepted=chamTinh(ex.testsJson,{q1:l.ma})[0].dat;
      assert.equal((await chamWeb(1,publicTests,{q1:l.ma}))[0].dat,accepted);
      assert.equal(accepted,l.ma===q.dapAn[0]);
      if(!accepted)stats.choicesRejected++;
    }
    const answer=q.luaChon.find(l=>l.ma===q.dapAn[0]).noiDung;
    assert.equal(answer,item.answer.split('~').reverse().join('|||'));
    if(!item.diagnosis) {
      assert.equal(ex.examplesJson[0].output,db[id].ra[1]);
      assert.notEqual(ex.examplesJson[0].output,answer,id);
    }
    put(ex.solutionCodeJson);
    const c=await run('javac',['--release','21','-encoding','UTF-8','-d','out','Main.java'],dest);
    assert.equal(c.status,0,c.stderr);
    const r=await run('java',['-Xmx96m',...item.flags??[],'-cp','out',item.pkg?item.pkg+'.Main':'Main'],dest);
    assert.equal(r.status,0,r.stderr);
    if(item.flags) assert.match(r.stdout,/Pause Full \(System\.gc\(\)\) \d+M->\d+M\(\d+M\)/);
    else assert.equal(r.stdout,db[id].ra[0],id);
    stats.choice++;
    return;
  }
  const spec=CAN_GHI.find(s=>s.id===id);
  const checkInfo=ex.testsJson.chayTaiMay;
  assert.equal(checkInfo.java,21);
  assert.ok(checkInfo.caAn>0);
  assert.ok(spec.sai.length);
  assert.ok(spec.coKq,id);
  await grade(ex.solutionCodeJson,0);
  put(ex.solutionCodeJson);
  const r=await run(process.execPath,['cham.mjs','--record','again.json'],dest);
  assert.equal(r.status,0,r.stdout+r.stderr);
  const again=JSON.parse(fs.readFileSync(path.join(dest,'again.json')));
  assert.ok(again.every(a=>!a.crash));
  assert.deepEqual(again.map(a=>a.out),db[id].ra,id);
  await grade(ex.starterCodeJson,1,item.compile);
  if(item.compile)stats.compileError++;
  else stats.starter++;
  for(const bad of spec.sai){
    const files=structuredClone(ex.solutionCodeJson);
    for(const [name,from,to] of bad.thay){
      const f=files.find(x=>x.name==='src/'+name);
      assert.ok(f.code.includes(from));
      f.code=f.code.replace(from,to);
    }
    const failures=await grade(files,1);
    if(/^jvc-[23]-/.test(id)) console.log('SAI',id,failures.join(','));
    stats.wrong++;
  }
  stats.manual++;
  stats.cases+=checkInfo.ca;
  stats.hidden+=checkInfo.caAn;
};
try{
  for(const m of list){
    const prefixes=process.argv.slice(2);
    if(prefixes.length && !prefixes.some(prefix=>m.slug.startsWith(prefix)))continue;
    const {exercises,lesson}=JSON.parse(fs.readFileSync(path.join(parent,track+'__'+m.slug+'.json')));
    assert.deepEqual(lesson,{course:khoa,slug:m.slug});
    await import('./'+m.slug+'.mjs');
    assert.equal(exercises.length,chay.length);
    for(const [i,item] of chay.splice(0).entries()){
      const ex=exercises[i];
      assert.ok(ex.problemHtmlVi && ex.solutionExplanationHtmlVi.includes('Cách nghĩ'));
      assert.ok(!names.has(ex.title),ex.title);
      names.add(ex.title);
      tasks.push([item,ex]);
    }
  }
  let index=0;
  const errors=[];
  await Promise.all(Array.from({length:3},async()=>{
    while(index<tasks.length){
      const [item,ex]=tasks[index++];
      try{await check(item,ex);console.log('OK',item.id);}
      catch(e){errors.push(item.id);console.error(item.id,e.message);}
    }
  }));
  console.log(stats,errors);
  if(errors.length)process.exitCode=1;
}finally{fs.rmSync(tmp,{recursive:true,force:true});}
