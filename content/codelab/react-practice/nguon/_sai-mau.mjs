// Chạy từ gốc repo bằng node content/codelab/react-practice/nguon/_sai-mau.mjs
// Tạo bộ tạm cho máy chấm gốc. Cột "khởi đầu" của lượt này là bài sai mẫu.
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const root = fileURLToPath(new URL('../',import.meta.url));
const track = JSON.parse(readFileSync(join(root,'_track.json'),'utf8'));

export async function saiMau() {
  const modules = [];
  for (const {slug} of track.modules) {
    const {default:source} = await import('./'+slug+'.mjs');
    const payload = JSON.parse(readFileSync(join(root,track.slug+'__'+slug+'.json'),'utf8'));
    assert.equal(source.de.length,payload.exercises.length);
    for (const [i,ex] of payload.exercises.entries()) {
      const de = source.de[i];
      assert.equal(ex.title,de.tieuDe.en);
      if (ex.gradeKind!=='react') continue;
      const wrong = de._review.wrong;
      ex.starterCodeJson = ex.starterCodeJson.map(file=>{
        assert.ok(wrong[file.name]);
        return {...file,code:wrong[file.name]};
      });
      assert.ok(ex.starterCodeJson.some(file=>file.code.trim() !== de.khoiDau[file.name].trim()));
    }
    payload.exercises = payload.exercises.filter(e=>e.gradeKind==='react');
    modules.push(payload);
  }
  return modules;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const modules = await saiMau();
  if (process.argv.includes('--kiem')) {
    console.log(modules.length,'module,',modules.flatMap(m=>m.exercises).length,'bài sai mẫu');
  } else {
    const folder = mkdtempSync(join(root,'..','rx-sai-'));
    const name = basename(folder);
    try {
      for (const m of modules) {
        writeFileSync(join(folder,name+'__'+m.moduleSlug+'.json'),JSON.stringify({...m,trackSlug:name}));
      }
      const result = spawnSync(process.execPath,[
        '--import','tsx','scripts/codelab-kiem-cham-trinh-duyet.mjs','--track',name,
        ...process.argv.slice(2)
      ],{stdio:'inherit'});
      if (result.error) throw result.error;
      process.exitCode = result.status ?? 1;
    } finally {
      rmSync(folder,{recursive:true,force:true});
    }
  }
}
