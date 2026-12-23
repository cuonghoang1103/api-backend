/** So lời giải toWords với bash thật (printf in từng từ, ngăn bằng byte 0): node content/codelab/linux-bash-practice/nguon/_so-bash.mjs */
import { spawnSync } from 'node:child_process'; import vm from 'node:vm'; import assert from 'node:assert/strict'; import mo from './lnx-18-3-mo-mot-lenh-dai.mjs';
const de = mo.de.find((d) => d.tieuDe.includes('18.3-2')); let n = 0;
for (const k of de.tests.kiem) {
  const cau = vm.runInNewContext(`(${k.goi.slice('toWords'.length)})`); const r = spawnSync('bash', ['-c', `printf '%s\\0' ${cau}`], { encoding: 'utf8' });
  assert.deepEqual(r.stdout.split('\0').slice(0, -1), [...k.mongDoi], cau); n++;
}
console.log(`toWords khớp bash thật: ${n}/${n} ca`);
