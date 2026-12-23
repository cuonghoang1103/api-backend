/**
 * Chạy LỜI GIẢI của mọi câu lập trình trong đề API & System Design ⇒ ghi _lib/api-design-ket-qua.json; rồi chạy từng bài làm SAI mẫu và đòi
 * output KHÁC (đề không bắt được bài sai thì báo đỏ); bài làm ĐÚNG theo cách khác (`dung`) phải ra output như lời giải (không thì đề chấm oan); code khởi đầu cũng không được ra đúng output.
 *   node content/exams/_lib/api-design-dung.mjs
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { CAU_CODE, DAU_CHO, DAU_VIET } from './api-design-exam-kit.mjs';

const THI = path.resolve(import.meta.dirname, '..');
for (const f of fs.readdirSync(THI).filter((x) => /^API-DESIGN-.*\.mjs$/.test(x)).sort()) await import(path.join(THI, f));
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'api-thi-'));
process.on('exit', () => fs.rmSync(dir, { recursive: true, force: true }));
const chay = (ma) => {
  const t = path.join(dir, 'a.cjs');
  fs.writeFileSync(t, ma);
  try { return { ra: execFileSync(process.execPath, [t], { encoding: 'utf8', timeout: 20000, stdio: ['ignore', 'pipe', 'pipe'] }).replace(/\s+$/, '') }; }
  catch (e) { return { loi: String(e.stderr || e.message).split('\n').slice(0, 6).join('\n') }; }
};
const ghep = (starter, loiGiai) => { const i = starter.indexOf(DAU_VIET); const j = starter.indexOf(DAU_CHO, i); return starter.slice(0, i) + DAU_VIET + '\n' + loiGiai + '\n' + starter.slice(j); };
const kq = {}; let hong = 0;
for (const q of CAU_CODE) {
  const r = chay(ghep(q.starterCode, q.giai));
  if (r.loi) { hong++; console.log(`✗ ${q.id}: lời giải không chạy\n${r.loi}`); continue; }
  kq[q.id] = r.ra;
  const khoi = chay(q.starterCode);
  if (khoi.ra === r.ra) { hong++; console.log(`✗ ${q.id}: code khởi đầu đã ra đúng output`); }
  let bat = 0;
  for (const [ten, cu, moi] of q.sai) {
    if (!q.giai.includes(cu)) { hong++; console.log(`✗ ${q.id} sai mẫu "${ten}": không thấy đoạn cần thay`); continue; }
    if (chay(ghep(q.starterCode, q.giai.replace(cu, () => moi))).ra === r.ra) { hong++; console.log(`✗ ${q.id} sai mẫu "${ten}": output vẫn khớp`); } else bat++;
  }
  let nhan = 0;
  for (const [ten, cu, moi] of q.dung) {
    if (!q.giai.includes(cu)) { hong++; console.log(`✗ ${q.id} bài đúng "${ten}": không thấy đoạn cần thay`); continue; }
    const k = chay(ghep(q.starterCode, q.giai.replace(cu, () => moi)));
    if (k.ra !== r.ra) { hong++; console.log(`✗ ${q.id} bài đúng "${ten}": bị chấm oan\n${k.loi ?? k.ra}`); } else nhan++;
  }
  console.log(`✓ ${q.id}: ${r.ra.split('\n').length} dòng · bắt ${bat}/${q.sai.length} bài sai · nhận ${nhan}/${q.dung.length} bài đúng theo cách khác`);
}
fs.writeFileSync(new URL('./api-design-ket-qua.json', import.meta.url), JSON.stringify(kq, null, 1) + '\n');
process.exit(hong ? 1 : 0);
