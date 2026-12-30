import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { strict as assert } from 'node:assert';
import { chay, cache, track, khoa } from './_chung.mjs';
import { CAN_GHI } from '../../pro192-practice/nguon/_chung.mjs';

const root = fileURLToPath(new URL('../../../../',import.meta.url));
const dir = path.dirname(fileURLToPath(cache));
const tmp = fs.mkdtempSync(path.join(dir,'_tmp-'));
process.env.TMPDIR = tmp;
process.env.PRO192_DUNG='1';
const run = (cmd,args,cwd=tmp,input='') => {
  const r=spawnSync(cmd,args,{cwd,input,encoding:'utf8',timeout:cmd==='java'?3000:30000});
  if(r.error) throw r.error;
  return r;
};
const ok = (r) => {assert.equal(r.status,0,r.stderr+r.stdout);return r.stdout;};
const write = (dest,files) => {
  for(const [name,code] of Object.entries(files)){
    const f=path.join(dest,name);
    fs.mkdirSync(path.dirname(f),{recursive:true});
    fs.writeFileSync(f,code);
  }
};
const compile = (dest,files) => {
  write(dest,files);
  return run('javac',['--release','21','-encoding','UTF-8','-d','out',...Object.keys(files)],dest);
};
const java = (dest,input='',flags=[]) => run('java',['-Xmx96m','-Dfile.encoding=UTF-8',...flags,'-cp','out','Main'],dest,input);
try {
  assert.match(ok(run('javac',['-version'])),/^javac 21\./);
  const lessons = [];
  for(const name of fs.readdirSync(path.join(root,'content/courses',khoa)).filter(f=>/^s0[0-6]-/.test(f)).sort()){
    lessons.push(...(await import('../../../courses/'+khoa+'/'+name)).default.lessons.filter(l=>l.type!=='QUIZ'));
  }
  const mods=[];
  const db=fs.existsSync(cache)?JSON.parse(fs.readFileSync(cache)):{};
  for(const l of lessons){
    if(!fs.existsSync(path.join(dir,l.slug+'.mjs')))continue;
    const m=(await import('./'+l.slug+'.mjs')).default;
    mods.push({slug:m.slug,name:m.ten,level:'ADVANCED',description:m.de.map(d=>d.tieuDe.vi).join(' · ')});
    for(const item of chay.splice(0)){
      const {id,choice}=item;
      const dest=path.join(tmp,id);
      if(choice){
        if(db[id]?.bam===item.hash)continue;
        ok(compile(dest,{'Main.java':item.src}));
        const out=item.pkg ? ok(run('java',['-cp','out',item.pkg+'.Main'],dest)) : ok(java(dest,'',item.flags));
        if(item.pkg) assert.match(java(dest).stderr,/ClassNotFoundException/);
        const sample = item.flags ? out.match(/Pause Full \(System\.gc\(\)\) \d+M->\d+M\(\d+M\)/)[0] : out;
        const ra=[sample];
        if(item.sample){
          const source=item.src.slice(0,item.src.indexOf('    public static void main'))+'    public static void main(String[] args) {\n'+item.sample+'\n    }\n}\n';
          ok(compile(dest,{'Main.java':source}));
          ra.push(ok(java(dest)).trimEnd());
        }
        db[id]={bam:item.hash,ra};
      }else{
        const spec=CAN_GHI.find(s=>s.id===id);
        if(spec.coKq && (!item.trace||db[id]?.loi) && (!item.probe||db[id]?.probe))continue;
        write(dest,{...spec.giai,'cham.mjs':spec.cham});
        ok(run(process.execPath,['cham.mjs','--record','record.json'],dest));
        const records=JSON.parse(fs.readFileSync(path.join(dest,'record.json')));
        const ra=records.map(r=>{assert.ok(!r.crash && r.out.trim(),id+' '+r.crash);return r.out;});
        db[id]={bam:spec.bam,ra};
        if(item.probe){
          const bad=path.join(dest,'initial');
          ok(compile(bad,spec.khoi));
          const result=item.probe==='measure'?run('java',['-Xmx96m','-Dfile.encoding=UTF-8','-cp','out','Main','measure'],bad,spec.cases[0].input):java(bad,spec.cases[0].input);
          const evidence=['output','measure'].includes(item.probe)?ok(result):item.probe==='trace'?result.stderr:
            ok(run('javap',['-c','-cp','out',item.probe],bad)).split('\n').filter(line=>/invoke|i2l|imul|lmul|iadd|ladd|checkcast|areturn|ireturn|putfield|newarray/.test(line)).join('\n');
          assert.ok(evidence.trim(),id);
          db[id].probe=evidence.trim();
        }
        if(item.trace){
          const bad=path.join(dest,'initial');
          const c=compile(bad,spec.khoi);
          const r=item.compile?c:java(bad,spec.cases[0].input);
          assert.notEqual(r.status,0,id);
          db[id].loi=r.stderr.trim().replaceAll('src/','');
        }
      }
    }
    fs.writeFileSync(cache,JSON.stringify(db,null,2)+'\n');
    console.log(m.slug,m.de.length);
  }
  const ids=new Set(mods.flatMap(m=>Array.from({length:m.description.split(' · ').length},(_,i)=>m.slug+'-'+(i+1))));
  for(const id of Object.keys(db)) if(!ids.has(id)) delete db[id];
  fs.writeFileSync(cache,JSON.stringify(db,null,2)+'\n');
  fs.writeFileSync(path.join(dir,'../_track.json'),JSON.stringify({
    groupSlug:'cuongthai',slug:track,name:'Java Core chuyên sâu · JDK 21',language:'java',color:'#b07219',
    docsUrl:'https://docs.oracle.com/en/java/javase/21/docs/api/',status:'PUBLISHED',level:'ADVANCED',
    description:'Luyện JVM, kiểu dữ liệu, chuỗi, hợp đồng đối tượng và Collections. Chọn đáp án trên web hoặc tải bài Java và chạy node cham.mjs với JDK 21. Mỗi bài lab có một dự án nhỏ.',modules:mods
  },null,2)+'\n');
  delete process.env.PRO192_DUNG;
  console.log(ok(run(process.execPath,['scripts/codelab-xuat-de.mjs','--track',track],root)).trim().split('\n').at(-1));
}finally{fs.rmSync(tmp,{recursive:true,force:true});}
