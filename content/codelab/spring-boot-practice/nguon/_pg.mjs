// Khi thiếu PGlite, dùng PostgreSQL cục bộ qua socket riêng. Giữ nguyên
// cách tạo kịch bản, chuẩn hoá, so bảng và kiểm lời giải sai của Code Lab.
import { Worker, isMainThread, workerData } from 'node:worker_threads';
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { registerHooks } from 'node:module';
import path from 'node:path';
import { strict as assert } from 'node:assert';

const root=process.cwd();
const work=workerData ?? fs.mkdtempSync(path.join(root,'.pg-'));
const data=path.join(work,'data');
const run=(cmd,args,input='')=>{
  const r=spawnSync(cmd,args,{encoding:'utf8',input,env:{PATH:process.env.PATH,LC_ALL:'C',TMPDIR:work}});
  if(r.error) throw r.error;
  return r;
};
const ok=r=>{assert.equal(r.status,0,r.stderr);return r.stdout;};
const ctl=(...args)=>ok(run('pg_ctl',['-D',data,'-w',...args]));
const pg = {
  async chay({buoc}) {
    const result=[];
    const steps=buoc.map((b,i)=>{
      const query=b.sql.trim().replace(/;$/,'');
      const read=(b.loai==='truyVan'||b.loai==='bai'&&buoc.length===2) && (/^(select|with)\b/i.test(query)||/\breturning\b/i.test(query));
      const statement=read ? 'WITH t AS ('+query+') SELECT row_to_json(t) FROM t' : query;
      return '\\echo STEP'+i+'\n'+statement+';';
    });
    const sql='\\set VERBOSITY verbose\nBEGIN;\n'+steps.join('\n')+'\nROLLBACK;\n';
    const proc=run('psql',['-X','-qAt','-h',work,'-d','postgres','-v','ON_ERROR_STOP=1'],sql);
    for(const chunk of proc.stdout.split(/^STEP\d+\n/m).slice(1)) {
      const rows=chunk.trim().split('\n').filter(Boolean).map(x=>JSON.parse(x));
      const cot=Object.keys(rows[0]??{});
      const hang=rows.map(r=>cot.map(c=>r[c]));
      result.push({ok:true,ds:rows.length || buoc[result.length].loai==='bai' && /^SELECT/i.test(buoc[result.length].sql) || /\breturning\b/i.test(buoc[result.length].sql) ? [{cot:rows.length?cot:['id'],hang,tong:rows.length,kieu:[]}] : []});
    }
    if(proc.status!==0) {
      const ma=proc.stderr.match(/ERROR:\s+(\w+):/)?.[1];
      assert.ok(ma,proc.stderr);
      result[result.length-1]={ok:false,loi:{ma,thongDiep:proc.stderr}};
    }
    return {buoc:result};
  }
};

try {
  if(isMainThread){
  ok(run('initdb',['-D',data,'--locale=C','--encoding=UTF8','--auth=trust']));
  ctl('-l',path.join(work,'server.log'),'-o',"-c listen_addresses='' -k "+work,'start');
  console.log('SQL',ok(run('postgres',['-V'])).trim());
  const {db}=await import('./_db.mjs');
  const {default:lesson}=await import('./sb-6-4-jpql-query.mjs');
  const index=lesson.de[4].loiGiai['query.sql'];
  const explain="EXPLAIN (COSTS OFF) SELECT id FROM loan WHERE member='U1' AND NOT returned ORDER BY id DESC;";
  const sql=['BEGIN;',db,'ANALYZE loan;',explain,index,'ANALYZE loan;',explain,
    "INSERT INTO loan SELECT n,1,'U'||n,1,false FROM generate_series(100,10100) n;",
    'ANALYZE loan;',explain,'ROLLBACK;'].join('\n');
  const result=ok(run('psql',['-X','-qAt','-h',work,'-d','postgres','-v','ON_ERROR_STOP=1'],sql));
  console.log(result);
  if(process.argv.includes('--plan')) {
    fs.writeFileSync(new URL('_ke-hoach.txt',import.meta.url),result);
  } else {
  const worker=new Worker(new URL(import.meta.url),{workerData:work,argv:process.argv.slice(2)});
  const status=await new Promise((resolve,reject)=>worker.once('error',reject).once('exit',resolve));
  assert.equal(status,0);
  }
  }
  if(!process.argv.includes('--plan')){
  globalThis.localPostgres=pg;
  const hook=registerHooks({load(url,ctx,next){
    const loaded=next(url,ctx);
    if(!url.endsWith('/scripts/codelab-sql-node.mjs')) return loaded;
    const src=loaded.source.toString();
    const sig='export async function layMaySql(cheDo = \'sqlserver\') {';
    assert.ok(src.includes(sig));
    // Chỉ chọn máy chạy SQL. Không thay nội dung kiểm, bộ so hoặc kết quả.
    return {...loaded,source:src.replace(sig,sig+'\n  if (cheDo === "pg") return globalThis.localPostgres;\n  throw Error(cheDo);')};
  }});
  try {
    const {chayKiemSql}=await import('../../../../scripts/codelab-sql-node.mjs');
    if(!isMainThread)await import('../../../../scripts/codelab-xuat-de.mjs');
    const base=path.resolve('content/codelab/spring-boot-practice');
    let checked=0;
    for(const name of fs.readdirSync(base).filter(n=>n.startsWith('spring-boot-practice__'))) {
      const module=JSON.parse(fs.readFileSync(path.join(base,name)));
      for(const ex of module.exercises.filter(ex=>ex.gradeKind==='sql-pg')){
        const files=Object.fromEntries(ex.solutionCodeJson.map(t=>[t.name,t.code]));
        for(const k of ex.testsJson.kiem) {
          const r=await chayKiemSql(ex.testsJson,k,files,k.mongDoi??null);
          assert.ok(r.dat,ex.title+': '+r.thay);
          checked++;
        }
      }
    }
    console.log('SQL kiểm lại',checked);
  } finally { hook.deregister(); }
  }
} finally {
  if(isMainThread){
  if(fs.existsSync(path.join(data,'postmaster.pid'))) ctl('-m','fast','stop');
  fs.rmSync(work,{recursive:true,force:true});
  }
}
