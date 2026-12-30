import fs from 'node:fs';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { strict as assert } from 'node:assert';
import { dir, projects } from './_du-an.mjs';
import './_p4.mjs';
import './_p5.mjs';

const root=path.resolve(dir,'../../../..');
const work=fs.mkdtempSync(path.join(dir,'_http-'));
const home=spawnSync('java',['-XshowSettings:properties','-version'],{encoding:'utf8'}).stderr.match(/java.home = (.*)/)[1];
const base='http://127.0.0.1:8090/loans';
const samples = {};
try {
  for(const key of ['46','55']){
    const dest=path.join(work,key);
    for(const [f,s] of Object.entries(projects[key].solved)){
      const file=path.join(dest,f);
      fs.mkdirSync(path.dirname(file),{recursive:true});
      fs.writeFileSync(file,s);
    }
    const mvn=spawn('mvn',['-o','-s','.m2-offline/settings-trong.xml','-Dmaven.repo.local='+root+'/.m2-offline/repository',
      '-f',dest+'/pom.xml','spring-boot:run'],{cwd:root,env:{...process.env,JAVA_HOME:home,TMPDIR:work},detached:true});
    let log='';
    const stop=once(mvn,'exit');
    mvn.stdout.on('data',v=>{log+=v;});
    mvn.stderr.on('data',v=>{log+=v;});
    try {
      for(let n=0;n<300 && !log.includes('Started App') && mvn.exitCode===null;n++){
        await new Promise(r=>setTimeout(r,100));
      }
      assert.ok(log.includes('Started App'),log.slice(-1800));
      const body=key==='46'?'{"device":"Mic","days":2}':'{"device":"","days":0}';
      const cmds=[['-i','-H','Content-Type: application/json','-d',body,base],['-i',base+'/1']];
      samples[key]=cmds.map(args=>{
        const r=spawnSync('curl',['-q','--noproxy','*','-sS','--max-time','4',...args],{encoding:'utf8'});
        assert.equal(r.status,0,r.stderr);
        const lines=r.stdout.replaceAll('\r','').split('\n').filter(s=>!/^Date:/i.test(s));
        const cmd='curl '+args.map(s=>s.includes(' ')||s.startsWith('{')?"'"+s+"'":s).join(' ');
        return cmd+'\n'+lines.join('\n').trimEnd();
      });
      assert.match(samples[key][0],key==='46'?/HTTP\/1.1 201/:/HTTP\/1.1 400/);
      assert.match(samples[key][1],key==='46'?/HTTP\/1.1 200/:/HTTP\/1.1 404/);
      console.log(samples[key]);
    } finally {
      if(mvn.exitCode===null)process.kill(-mvn.pid,'SIGTERM');
      await stop;
    }
  }
  fs.writeFileSync(path.join(dir,'_http.json'),JSON.stringify(samples,null,2)+'\n');
} finally {fs.rmSync(work,{recursive:true,force:true});}
