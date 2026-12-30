import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { strict as assert } from 'node:assert';
import { projects, dir } from './_du-an.mjs';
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

const root = path.resolve(dir,'../../../..');
const temp = fs.mkdtempSync(path.join(dir,'_mvn-'));
const cache = path.join(dir,'_maven.json');
const results = fs.existsSync(cache) ? JSON.parse(fs.readFileSync(cache)) : {};
const save = (folder,files) => {
  for (const [file,code] of Object.entries(files)) {
    const target = path.join(folder,file);
    fs.mkdirSync(path.dirname(target),{recursive:true});
    fs.writeFileSync(target,code);
  }
};
const maven = (folder) => {
  const java = spawnSync('java',['-XshowSettings:properties','-version'],{encoding:'utf8'});
  const home = java.stderr.match(/java.home = (.*)/)[1];
  assert.match(java.stderr,/version "21\./);
  const run = spawnSync('mvn',['-o','-s','.m2-offline/settings-trong.xml',
    '-Dmaven.repo.local='+root+'/.m2-offline/repository','-f',folder+'/pom.xml','-DforkCount=0','test'],
    {cwd:root,encoding:'utf8',env:{...process.env,JAVA_HOME:home,TMPDIR:temp},timeout:120000});
  if(run.error) throw run.error;
  const output=run.stdout+run.stderr;
  const line=output.match(/Tests run: (\d+), Failures: (\d+), Errors: (\d+), Skipped: (\d+)\s*\n\s*\[INFO\]\s*\n\[INFO\] -+/);
  assert.ok(line,output.slice(-2500));
  const report=fs.readFileSync(path.join(folder,'target/surefire-reports/lab.DeskTest.txt'),'utf8');
  const failed=Array.from(report.matchAll(/lab\.DeskTest\.(\w+).*<<< (?:FAILURE|ERROR)/g),m=>m[1]).sort();
  assert.equal(run.status,failed.length ? 1 : 0,output.slice(-1200));
  assert.equal(Number(line[4]),0);
  assert.equal(Number(line[2])+Number(line[3]),failed.length);
  const trace=output.split('\n').filter(s=>/^(OBS |Hibernate: |Caused by: |org.springframework.beans.factory.(UnsatisfiedDependency|NoUniqueBeanDefinition)Exception:)/.test(s));
  return {count:Number(line[1]),failed,trace:trace.sort()};
};
try {
  for(const [key,{start,solved,failed,mutation}] of Object.entries(projects)){
    if(process.argv.length>2 && !process.argv.slice(2).includes(key))continue;
    const base=path.join(dir,'du-an',key);
    save(path.join(base,'khoi-dau'),start);
    save(path.join(base,'loi-giai'),Object.fromEntries(Object.entries(solved).filter(([k,v])=>start[k]!==v)));
    const before=path.join(temp,key,'initial');
    const after=path.join(temp,key,'solution');
    save(before,start);
    save(after,solved);
    const a=maven(before);
    assert.deepEqual(a.failed,failed.sort(),key+' '+JSON.stringify(a));
    const b=maven(after);
    assert.deepEqual(b.failed,[],key+' '+JSON.stringify(b));
    assert.equal(a.count,b.count);
    if(mutation){
      const wrong=path.join(temp,key,'wrong');
      const file=projects[key].mutationFile ?? Object.keys(solved).find(f=>f.endsWith('/Desk.java'));
      assert.equal(solved[file].split(mutation[0]).length,2,key);
      save(wrong,{...solved,[file]:solved[file].replace(...mutation)});
      const c=maven(wrong);
      assert.ok(c.failed.length,key+' mutation');
      console.log(key,'mutation',c.failed);
    }
    results[key]={start:a,solved:b};
    fs.writeFileSync(cache,JSON.stringify(results,null,2)+'\n');
    console.log(key,a.failed.join(','),b.count+' passed');
  }
} finally {
  fs.rmSync(temp,{recursive:true,force:true});
}
