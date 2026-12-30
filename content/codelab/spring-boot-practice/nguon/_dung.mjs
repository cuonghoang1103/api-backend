import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { strict as assert } from 'node:assert';
import { dir } from './_du-an.mjs';
import { CAN_GHI } from '../../pro192-practice/nguon/_chung.mjs';
import course from '../../../courses/spring-boot.mjs';

const cache=path.join(dir,'_ket-qua.json');
const results=JSON.parse(fs.readFileSync(cache));
const work=fs.mkdtempSync(path.join(dir,'_java-'));
const run=(cwd,cmd,args,input='')=>{
  const r=spawnSync(cmd,args,{cwd,input,encoding:'utf8',env:{...process.env,TMPDIR:work},timeout:30000});
  if(r.error)throw r.error;
  assert.equal(r.status,0,r.stderr+r.stdout);
  return r.stdout;
};
const save=(folder,files)=>{
  for(const [name,code] of Object.entries(files)){
    const f=path.join(folder,name);
    fs.mkdirSync(path.dirname(f),{recursive:true});
    fs.writeFileSync(f,code);
  }
};
const measure=(spec,mode,files,trace=false)=>{
  const folder=path.join(work,spec.id,mode);
  save(folder,files);
  const names=Object.keys(files);
  run(folder,'javac',['--release','21','-encoding','UTF-8','-d','out',...names]);
  return spec.cases.map((c,i)=>{
    if(!trace || i!==0) return run(folder,'java',['-cp','out','Main'],c.input);
    const failed=spawnSync('java',['-cp','out','Main'],{cwd:folder,input:c.input,encoding:'utf8'});
    assert.equal(failed.status,1);
    assert.match(failed.stderr,/ArrayIndexOutOfBoundsException/);
    return failed.stderr.trimEnd();
  });
};
const modules=[];
process.env.PRO192_DUNG='1';
try{
  assert.match(run(work,'javac',['-version']),/^javac 21\./);
  for(const section of [3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,19,20,21].map(i=>course.sections[i])){
    for(const item of section.lessons.filter(l=>l.type!=='QUIZ' && !/^sb-(?:moc-(?:1[6-9]|2\d)|bao-ve-du-an)/.test(l.slug))){
      if(!fs.existsSync(path.join(dir,item.slug+'.mjs')))continue;
      const m=(await import('./'+item.slug+'.mjs')).default;
      modules.push({slug:m.slug,name:m.ten,level:'INTERMEDIATE',description:m.de.map(d=>d.tieuDe.vi).join(' · ')});
      for(const spec of CAN_GHI.splice(0)){
        if(spec.coKq && results[spec.id]?.wrongInput && !process.argv.includes('--all'))continue;
        const {id,giai,khoi}=spec;
        const ra=measure(spec,'solution',giai);
        const bad=measure(spec,'starter',khoi,spec.trace);
        assert.notDeepEqual(bad,ra,id+' starter');
        const wrong={...giai};
        for(const [file,from,to] of spec.sai[0].thay){
          assert.ok(wrong['src/'+file].includes(from),id);
          wrong['src/'+file]=wrong['src/'+file].replace(from,()=>to);
        }
        const miss=measure(spec,'wrong',wrong);
        assert.notDeepEqual(miss,ra,id+' wrong');
        const index=miss.findIndex((v,i)=>v!==ra[i]);
        results[id]={bam:spec.bam,ra,starterFailed:bad.findIndex((v,i)=>v!==ra[i])+1,wrongFailed:index+1,
          ...(spec.trace?{observed:bad[0]}:{}),
          wrongInput:spec.cases[index].input,wrongOutput:miss[index],expected:ra[index]};
        fs.writeFileSync(cache,JSON.stringify(results,null,2)+'\n');
      }
      console.log(m.slug,m.de.length);
    }
  }
  const track={groupSlug:'cuongthai',slug:'spring-boot-practice',name:'Spring Boot · Quầy mượn thiết bị',
    language:'java',color:'#438b26',docsUrl:'https://docs.spring.io/spring-boot/',status:'PUBLISHED',capNhatMoTa:true,level:'INTERMEDIATE',
    description:'Chương 3–17 và 19–21 · Spring Boot 4.1.2, JDK 21. Luyện Java và PostgreSQL trên web, chạy dự án Maven trên máy. Kiến thức Java hiện đại ở bộ Java Core chuyên sâu.',modules};
  fs.writeFileSync(path.join(dir,'../_track.json'),JSON.stringify(track,null,2)+'\n');
} finally{
  fs.rmSync(work,{recursive:true,force:true});
}
