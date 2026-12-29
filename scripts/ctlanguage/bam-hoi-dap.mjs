/**
 * Ghi băm bản đang soạn của từng câu hỏi đáp vào content/ctlanguage/hoi-dap/_goc.json (nối thêm, giữ băm cũ). Không đụng CSDL.
 *   node scripts/ctlanguage/bam-hoi-dap.mjs
 */
import { existsSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { THU_MUC_HOI_DAP, bamHoiDap, docBanGocHoiDap, docKhoHoiDap, goiHoiDap } from './hoiDapGoi.mjs';
import { CAC_TIENG } from './baiDocGoi.mjs';

const tep = path.join(THU_MUC_HOI_DAP, '_goc.json');
const goc = existsSync(tep) ? docBanGocHoiDap() : {};
let them = 0;
for (const nn of CAC_TIENG) for (const c of docKhoHoiDap(nn)) {
  const ds = ((goc[nn] ??= {})[c.hoi] ??= []);
  const [b] = bamHoiDap(goiHoiDap(c));
  if (ds.at(-1) === b) continue;
  goc[nn][c.hoi] = [...ds.filter((x) => x !== b), b];
  them++;
}
writeFileSync(tep, `${JSON.stringify(goc, null, 1)}\n`);
console.log(`Ghi thêm ${them} băm vào ${tep}`);
