import { createHash } from 'node:crypto'; import { execFileSync } from 'node:child_process'; import { existsSync } from 'node:fs';
import { TRO, kichBan } from './kichban.mjs';
const d = (f) => existsSync(f) ? +execFileSync('ffprobe', ['-v','error','-show_entries','format=duration','-of','csv=p=0', f]).toString() : NaN;
for (const ma of Object.keys(TRO)) for (const nn of ['ja','zh','en']) {
  const ds = kichBan(ma, nn).doan.map((x) => d(`am/${createHash('sha1').update(x.doc).digest('hex').slice(0,12)}.wav`));
  const tong = ds.reduce((a,b)=>a+b,0) + 0.45 + 1 + 0.32*(ds.length-1);
  console.log(ma, nn, tong.toFixed(1), ds.map((x)=>x.toFixed(1)).join(' '));
}
