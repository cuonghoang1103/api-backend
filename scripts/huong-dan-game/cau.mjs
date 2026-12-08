import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { TRO, kichBan } from './kichban.mjs';
const cau = new Map();
for (const ma of Object.keys(TRO)) for (const nn of ['ja', 'zh', 'en']) for (const d of kichBan(ma, nn).doan) {
  const id = createHash('sha1').update(d.doc).digest('hex').slice(0, 12); cau.set(id, d.doc);
}
writeFileSync('cau.json', JSON.stringify([...cau].map(([id, hien]) => ({ id, hien })), null, 1));
console.log(cau.size);
