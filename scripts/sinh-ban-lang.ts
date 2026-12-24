/**
 * CHÉP TÊN BẢY BẠN Ở LÀNG TRANG CHỦ sang phía máy chủ cho CuongMini (24/12/2026): `agentWorld/agents.ts` ⇒ `src/config/banLang.gen.ts`.
 * Máy chủ không import được mã giao diện (hai ảnh Docker dựng riêng) nên phải có bản sinh; `banLang.test.ts` so hai bên, lệch thì đỏ.
 *
 *   npx tsx scripts/sinh-ban-lang.ts
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { AGENTS } from '../frontend/src/components/home/landing/agentWorld/agents.js';

export const TEP_SINH = path.join(path.dirname(fileURLToPath(import.meta.url)), '../src/config/banLang.gen.ts');
export function dungTep(): string {
  const ds = AGENTS.filter((a) => a.id !== 'panda').map((a) => ({ id: a.id, ten: a.name, tenCu: a.tenCu ?? '', href: a.href, noi: a.place }));
  return `/* TỆP SINH TỰ ĐỘNG bằng \`npx tsx scripts/sinh-ban-lang.ts\`. Đừng sửa tay: sửa frontend/src/components/home/landing/agentWorld/agents.ts rồi sinh lại. */\nexport const BAN_LANG = [\n${ds.map((d) => `  ${JSON.stringify(d)},`).join('\n')}\n] as const;\n`;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) { fs.writeFileSync(TEP_SINH, dungTep()); console.log('đã ghi', path.relative(process.cwd(), TEP_SINH)); }
