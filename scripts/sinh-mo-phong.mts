/**
 * Sinh `src/config/moPhong.ts` — danh sách phòng lab và mô phỏng cho CuongMini gợi ý (máy chủ không nạp được mã React của web).
 *   npx tsx scripts/sinh-mo-phong.mts          ghi tệp
 * `src/services/search/khoaTheoChuDe.test.ts` so tệp này với danh mục thật của web: thêm mô phỏng mà quên chạy lại thì test đỏ.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { LABS } from '../frontend/src/components/labs/registry';
import { SCENARIOS } from '../frontend/src/components/simulation/scenarios/index';

export function mucMoPhong(): Array<{ link: string; en: string; vi: string; tu: string }> {
  const lab = Object.values(LABS).flatMap((g) => Object.entries(g.labs).map(([k, d]) => ({ link: `${g.gallery}?sim=${k}`, en: d.en, vi: d.vi, tu: `${k} ${d.chapterEn} ${d.descEn}`.slice(0, 260) })));
  const kich = SCENARIOS.map((s) => ({ link: `/simulation?scenario=${s.id}`, en: s.name.en, vi: s.name.vi, tu: [s.id, ...(s.keywords ?? [])].join(' ').slice(0, 260) }));
  return [...lab, ...kich];
}
export function noiDungTep(): string {
  return '/** TỆP SINH TỰ ĐỘNG bởi scripts/sinh-mo-phong.mts — đừng sửa tay. `tu` = từ khoá để tìm, không hiện ra. */\n'
    + 'export const MO_PHONG: ReadonlyArray<{ link: string; en: string; vi: string; tu: string }> = [\n'
    + mucMoPhong().map((m) => `  ${JSON.stringify(m)},\n`).join('') + '];\n';
}
const TEP = path.join(path.dirname(fileURLToPath(import.meta.url)), '../src/config/moPhong.ts');
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) { fs.writeFileSync(TEP, noiDungTep()); console.log(`${mucMoPhong().length} mục -> ${TEP}`); }
