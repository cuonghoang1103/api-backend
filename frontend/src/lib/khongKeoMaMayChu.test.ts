/** Giao diện không được import tĩnh mã máy chủ nào KÉO THƯ VIỆN NGOÀI (Prisma, Sentry…). Tệp thuần, không thư viện, thì được. Lý do: tsc của giao diện (trong Docker và bộ kiểm trước khi đẩy) chạy khi gốc kho CHƯA có node_modules. Đã đỏ hai lần trong tối 24/12/2026. Cần thì đọc chữ trong tệp hoặc `await import(url)`. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const GOC = fileURLToPath(new URL('../', import.meta.url));
const MAY_CHU = path.resolve(GOC, '../../src');
const tep = (d: string): string[] => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? tep(path.join(d, e.name)) : /\.tsx?$/.test(e.name) ? [path.join(d, e.name)] : []));

const NHAP = /(?:from\s+|import\s*\(\s*|^import\s+)['"]([^'"]+)['"]/gm;
const timTep = (p: string): string | undefined => [p, `${p}.ts`, `${p}.tsx`, p.replace(/\.js$/, '.ts'), path.join(p, 'index.ts')].find((x) => fs.existsSync(x) && fs.statSync(x).isFile());
/** Đi theo chuỗi import của một tệp máy chủ, trả về thư viện ngoài đầu tiên gặp phải. */
function thuVienNgoai(p: string, qua = new Set<string>()): string | undefined {
  const f = timTep(p); if (!f) return `không thấy tệp ${p}`; if (qua.has(f)) return undefined; qua.add(f);
  for (const m of fs.readFileSync(f, 'utf8').matchAll(NHAP)) { if (m[1].startsWith('node:')) continue; if (!m[1].startsWith('.')) return m[1]; const x = thuVienNgoai(path.resolve(path.dirname(f), m[1]), qua); if (x) return x; }
  return undefined;
}

test('không tệp giao diện nào import tĩnh mã máy chủ kéo theo thư viện ngoài', () => {
  const xau: string[] = [];
  for (const f of tep(GOC)) for (const m of fs.readFileSync(f, 'utf8').matchAll(NHAP)) {
    if (!m[1].startsWith('.')) continue; const dich = path.resolve(path.dirname(f), m[1]); if (!dich.startsWith(MAY_CHU + path.sep)) continue;
    const tv = thuVienNgoai(dich); if (tv) xau.push(`${path.relative(GOC, f)} → ${m[1]} (kéo ${tv})`);
  }
  assert.deepEqual(xau, []);
});
