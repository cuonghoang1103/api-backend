import fs from 'node:fs';
import { spawn } from 'node:child_process';
import { strict as assert } from 'node:assert';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const tmp = fs.mkdtempSync(root+'_rss-');
const tasks = fs.readdirSync(root).filter(f=>f.includes('__jvc-')).flatMap(f=>JSON.parse(fs.readFileSync(root+f)).exercises);
const stats = {count:0, peak:0, seconds:0};
const run = (cmd,args,cwd,input='')=>new Promise((resolve,reject)=>{
  const proc = spawn(cmd,args,{cwd});
  let out='', err='';
  proc.stdout.on('data',v=>out+=v);
  proc.stderr.on('data',v=>err+=v);
  proc.on('error',reject);
  proc.on('close',code=>code?reject(Error(err)):resolve({out,err}));
  proc.stdin.end(input);
});
const measure = `import resource, subprocess, sys, time
start = time.monotonic()
subprocess.run(sys.argv[1:], check=True, timeout=3)
print(resource.getrusage(resource.RUSAGE_CHILDREN).ru_maxrss, time.monotonic()-start, file=sys.stderr)`;
let next=0;
try {
  await Promise.all(Array.from({length:3},async()=>{
    while(next<tasks.length){
      const dest=tmp+'/'+next;
      const ex=tasks[next++];
      fs.mkdirSync(dest);
      const files=ex.solutionCodeJson.filter(f=>f.name.endsWith('.java'));
      if(ex.gradeKind==='manual') fs.mkdirSync(dest+'/src');
      for(const f of files) fs.writeFileSync(dest+'/'+f.name,f.code);
      await run('javac',['--release','21','-encoding','UTF-8','-d','out',...files.map(f=>f.name)],dest);
      const cases=ex.gradeKind==='manual'
        ? JSON.parse(ex.solutionCodeJson.find(f=>f.name==='cham.mjs').code.match(/const DE = (\{[\s\S]*?\n\});/)[1]).cases
        : [{input:''}];
      for(let c of cases){
        if(c.h) c=JSON.parse(Buffer.from(c.h,'base64').toString());
        const main=files[0].code.includes('package tools;')?'tools.Main':'Main';
        const {out,err}=await run('python3',['-c',measure,'java','-Xmx96m','-Dfile.encoding=UTF-8','-cp','out',main],dest,c.input);
        if(c.expected) assert.equal(out,c.expected,ex.title);
        const [rss,secs]=err.trim().split(' ').map(Number);
        assert.ok(rss>0 && rss<256*1024*1024 && secs<3,ex.title);
        stats.count++;
        stats.peak=Math.max(stats.peak,rss);
        stats.seconds=Math.max(stats.seconds,secs);
      }
    }
  }));
  console.log(stats);
} finally {fs.rmSync(tmp,{recursive:true,force:true});}
