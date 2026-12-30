import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { strict as assert } from 'node:assert';
import { dir } from './_du-an.mjs';

const root=path.resolve(dir,'../../../..');
const tmp=fs.mkdtempSync(path.join(dir,'_check-'));
const track='spring-boot-practice';
function run(cmd,args) {
  console.log([cmd,...args].join(' '));
  const result=spawnSync(cmd,args,{cwd:root,stdio:'inherit',env:{...process.env,TMPDIR:tmp,TSX_DISABLE_CACHE:'1'}});
  if(result.error) throw result.error;
  assert.equal(result.status,0,cmd);
}
const node=(...args)=>run(process.execPath,args);
const src=name=>path.relative(root,path.join(dir,name+'.mjs'));
try {
  node(src('_maven'));
  node(src('_kiem-khoa'));
  node(src('_kiem-khoa'),'--public');
  node(src('_http'));
  node(src('_dung'),'--all');
  const versions=[['pglite','0.5.8'],['pglite-pgvector','0.0.9']];
  const local=versions.every(([pkg,version])=>{
    const file=path.join(root,'node_modules/@electric-sql',pkg,'package.json');
    return fs.existsSync(file)&&JSON.parse(fs.readFileSync(file)).version===version;
  });
  // Không để bộ xuất tự cài gói hoặc tìm trong thư mục người dùng.
  const exporter=local?'scripts/codelab-xuat-de.mjs':src('_pg');
  node(exporter,'--track',track);
  node(exporter,'--track',track,'--kho');
  node('scripts/kiem-java-vao-ra.mjs','--bo',track,'--song','1');
  node('--import','tsx',src('_soat'));
  node(src('_chu'));
  node(src('_soat-java'));
  node('--import','tsx','--test','src/services/codeLab.practice.test.ts','frontend/src/lib/codelabToc.test.ts');
  const tsc='node_modules/typescript/bin/tsc';
  node(tsc,'--noEmit','--pretty','false','--target','ES2022','--module','NodeNext',
    '--moduleResolution','NodeNext','--strict','--skipLibCheck','src/services/codeLab.practice.ts','frontend/src/lib/codelabToc.ts');
  node('--max-old-space-size=8192',tsc,'--noEmit','--pretty','false');
  if(fs.existsSync(path.join(root,'frontend/node_modules/next'))){
    node('--max-old-space-size=8192',tsc,'--noEmit','--incremental','false','--pretty','false','-p','frontend/tsconfig.json');
  } else {
    console.warn('Bỏ qua tsc toàn frontend vì thiếu frontend/node_modules/next.');
  }
  run('git',['diff','--check']);
} finally { fs.rmSync(tmp,{recursive:true,force:true}); }
