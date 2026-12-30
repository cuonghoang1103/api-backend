import fs from 'node:fs';
import { spawn } from 'node:child_process';
import { strict as assert } from 'node:assert';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const tmp = fs.mkdtempSync(root+'_rss-');
const tasks = fs.readdirSync(root).filter(f=>f.includes('__jvc-')).flatMap(f=>JSON.parse(fs.readFileSync(root+f)).exercises);
const stats = {count:0, peak:0, seconds:0, repeated:0, repeatedCases:0, repeatTitles:[]};
const run = (cmd,args,cwd,input='')=>new Promise((resolve,reject)=>{
  const proc = spawn(cmd,args,{cwd,env:{...process.env,TMPDIR:cwd}});
  let out='', err='';
  proc.stdout.on('data',v=>out+=v);
  proc.stderr.on('data',v=>err+=v);
  proc.on('error',reject);
  proc.on('close',code=>code?reject(Error(err)):resolve({out,err}));
  proc.stdin.end(input);
});
const measure = `import resource, subprocess, sys, time
start = time.monotonic()
subprocess.run(sys.argv[1:], check=True, timeout=8)
rss = resource.getrusage(resource.RUSAGE_CHILDREN).ru_maxrss
print(rss if sys.platform == 'darwin' else rss * 1024, time.monotonic()-start, file=sys.stderr)`;
let next=0;
try {
  await Promise.all(Array.from({length:3},async()=>{
    while(next<tasks.length){
      const dest=tmp+'/'+next;
      const ex=tasks[next++];
      fs.mkdirSync(dest);
      const files=ex.solutionCodeJson.filter(f=>f.name.endsWith('.java'));
      if(ex.gradeKind!=='choice') fs.mkdirSync(dest+'/src');
      for(const f of files) fs.writeFileSync(dest+'/'+f.name,f.code);
      await run('javac',['--release','21','-encoding','UTF-8','-d','out',...files.map(f=>f.name)],dest);
      const cases=ex.gradeKind!=='choice'
        ? JSON.parse(ex.solutionCodeJson.find(f=>f.name==='cham.mjs').code.match(/const DE = (\{[\s\S]*?\n\});/)[1]).cases
        : [{input:''}];
      for(let c of cases){
        if(c.h) c=JSON.parse(Buffer.from(c.h,'base64').toString());
        const main=files[0].code.includes('package tools;')?'tools.Main':'Main';
        const concurrent = files.some(f=>/\b(Thread|CountDownLatch|CyclicBarrier|ExecutorService|Executors|ForkJoinPool|parallelStream|CompletableFuture|FutureTask|Semaphore|StampedLock|ReentrantLock|AtomicInteger|ConcurrentHashMap|ThreadLocal|Phaser|ScheduledThreadPoolExecutor|ThreadPoolExecutor)\b/.test(f.code));
        const repeats = concurrent ? 20 : 1;
        let previous;
        for(let attempt=0;attempt<repeats;attempt++){
          const {out,err}=await run('python3',['-c',measure,'java','-Xmx384m','-Djava.io.tmpdir=.','-Dfile.encoding=UTF-8','-cp','out',main],dest,c.input);
          if(c.expected) assert.equal(out,c.expected,ex.title);
          if(attempt) assert.equal(out,previous,ex.title);
          previous=out;
          const [rss,secs]=err.trim().split(' ').map(Number);
          assert.ok(rss>0 && rss<384*1024*1024 && secs<8,ex.title);
          stats.count++;
          if (rss > stats.peak) {
            stats.peak = rss;
            stats.peakTitle = ex.title;
          }
          if (secs > stats.seconds) {
            stats.seconds = secs;
            stats.slowest = ex.title;
          }
        }
        if(repeats===20) {
          stats.repeatedCases++;
          if (c === cases[0]) {
            stats.repeated++;
            stats.repeatTitles.push(ex.title);
          }
        }
      }
    }
  }));
  console.log(stats);
} finally {fs.rmSync(tmp,{recursive:true,force:true});}
