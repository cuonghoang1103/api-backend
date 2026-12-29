/**
 * Sinh frontend/src/lib/hoiDapChuDe.gen.ts: câu hỏi nào thuộc chủ đề nào, để trang Hỏi đáp lọc được. Bảng `lang_qna_items` không có cột chủ đề.
 *   node scripts/ctlanguage/sinh-chu-de-hoi-dap.mjs [--kiem]     (--kiem: chỉ so, lệch thì mã thoát 1)
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { THU_MUC_HOI_DAP } from './hoiDapGoi.mjs';

const RA = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../frontend/src/lib/hoiDapChuDe.gen.ts');
export function sinhChuDe() {
  const o = {};
  for (const f of readdirSync(path.join(THU_MUC_HOI_DAP, 'en')).filter((x) => x.endsWith('.json')).sort()) {
    const ma = f.replace(/^\d+-|\.json$/g, '').replace(/-tiep$/, '');
    (o[ma] ??= []).push(...JSON.parse(readFileSync(path.join(THU_MUC_HOI_DAP, 'en', f), 'utf8')).cau.map((c) => c.hoi));
  }
  return `/** TỆP SINH TỰ ĐỘNG, đừng sửa tay: node scripts/ctlanguage/sinh-chu-de-hoi-dap.mjs */\nexport const HOI_DAP_CHU_DE = ${JSON.stringify(o, null, 1)} as const;\n`;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const moi = sinhChuDe();
  if (!process.argv.includes('--kiem')) writeFileSync(RA, moi);
  else if (readFileSync(RA, 'utf8') !== moi) { console.error('hoiDapChuDe.gen.ts lệch với content/ctlanguage/hoi-dap/en, chạy lại script không có --kiem'); process.exit(1); }
  console.log('chủ đề hỏi đáp: khớp');
}
