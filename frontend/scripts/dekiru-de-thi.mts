/**
 * 📝 Sinh dữ liệu "Đề thi 50 câu" (khối `nganHang` — Kiểm tra Dekiru) từ de.json của phòng thi JPD113 (09/12/2026).
 *
 *   node --experimental-strip-types --no-warnings scripts/dekiru-de-thi.mts [đường-dẫn/de.json]
 *   (npm run dekiru:de-thi -- <de.json>)
 *
 * de.json do `tao-de.py` sinh (đã soát tay): `{ taoLuc, bai: { "1": { de: Cau[50][5] }, "2": … } }`, mỗi câu
 * `{ chuDe, de, chon[2–4], dung, giaiThich, nguon: luyen|sinh|tay }`. Script KIỂM rồi mới ghi:
 * mỗi bài 3–5 đề × 50 câu, `dung` nằm trong `chon`, lựa chọn không trùng nhau, các đề cùng bài không trùng câu.
 * ⛔ `nguon: "socrative"` (câu chép nguyên văn đề Socrative của cô) bị TỪ CHỐI: tệp ra nằm ở phần CÔNG KHAI của web.
 * 10/12/2026 đã thay 82 câu như thế bằng câu viết mới (phong-thi/viet-lai-socrative.py); bản gốc chỉ ở mục riêng mã hoá.
 * Bài 1–2 → deThiB12.ts (5 đề, phong-thi/de.json); Bài 3–10 → deThiB310.ts (3 đề, de-3-10/de-3-10.json — tao-de-3-10.py, 10/12/2026).
 * Ra `src/app/language/[code]/dekiru/bai/deThiB12.ts` — web tải CHẬM (dynamic import), bộ xuất JSON cho app
 * (sach-hoc-xuat.mts) nhúng vào khối `nganHang` dưới khoá `deThi`.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'src/app/language/[code]/dekiru/bai', process.argv[3] ?? 'deThiB12.ts');
const NGUON = resolve(process.argv[2] ?? join(process.env.HOME ?? '', 'Documents/claude-scratch-ae6/on-jpd-0812/phong-thi/de.json'));

type Cau = { chuDe: string; de: string; chon: string[]; dung: number; giaiThich: string; nguon: string };
const NGUON_HOP_LE = new Set(['luyen', 'sinh', 'tay']); // 'socrative' = chép đề của cô ⇒ không vào tệp công khai

let raw: { taoLuc?: string; bai: Record<string, { de: Cau[][] }> };
try {
  raw = JSON.parse(readFileSync(NGUON, 'utf8'));
} catch (e) {
  console.error(`✗ không đọc được ${NGUON}: ${(e as Error).message}`);
  process.exit(1);
}

const loi: string[] = [];
const out: Record<number, Cau[][]> = {};
for (const [k, v] of Object.entries(raw.bai ?? {})) {
  const n = Number(k);
  if (!Number.isInteger(n) || n < 1) { loi.push(`bài "${k}" không phải số`); continue; }
  const des = v.de ?? [];
  if (des.length < 3 || des.length > 5) loi.push(`Bài ${n}: ${des.length} đề (cần 3–5)`);
  const thay = new Map<string, string>();
  out[n] = des.map((de, i) => {
    if (de.length !== 50) loi.push(`Bài ${n} Đề ${i + 1}: ${de.length} câu (cần 50)`);
    return de.map((c, j) => {
      const o = `Bài ${n} Đề ${i + 1} Câu ${j + 1}`;
      if (!c.de?.trim() || !c.chuDe?.trim() || !c.giaiThich?.trim()) loi.push(`${o}: thiếu đề/chủ đề/giải thích`);
      if (!Array.isArray(c.chon) || c.chon.length < 2 || c.chon.length > 4) loi.push(`${o}: ${c.chon?.length} lựa chọn`);
      if (new Set(c.chon).size !== c.chon.length) loi.push(`${o}: lựa chọn trùng nhau`);
      if (!Number.isInteger(c.dung) || c.dung < 0 || c.dung >= c.chon.length) loi.push(`${o}: dung=${c.dung} ngoài khoảng`);
      if (!NGUON_HOP_LE.has(c.nguon)) loi.push(`${o}: nguon "${c.nguon}" ${c.nguon === 'socrative' ? 'là câu chép đề của cô — viết lại câu mới' : 'lạ'}`);
      const khoa = `${c.de}\u0001${c.chon.join('\u0001')}`;
      if (thay.has(khoa)) loi.push(`${o}: trùng với ${thay.get(khoa)}`);
      thay.set(khoa, o);
      return { chuDe: c.chuDe, de: c.de, chon: c.chon, dung: c.dung, giaiThich: c.giaiThich, nguon: c.nguon };
    });
  });
}
if (!Object.keys(out).length) loi.push('không có bài nào');
if (loi.length) {
  console.error(`✗ ${loi.length} lỗi trong ${NGUON}:\n  ${loi.slice(0, 30).join('\n  ')}`);
  process.exit(1);
}

// Mỗi câu một dòng ⇒ diff đọc được khi sinh lại.
const veBai = Object.entries(out)
  .map(([n, d]) => ` ${n}: [\n${d.map((de, i) => `  // Đề ${i + 1}\n  [\n${de.map((c) => `   ${JSON.stringify(c)},`).join('\n')}\n  ],`).join('\n')}\n ],\n`)
  .join('');
const dem = Object.entries(out).map(([n, d]) => `Bài ${n}: ${d.length} đề × ${d[0]?.length ?? 0} câu`).join(' · ');
const ts = `/**
 * 📝 ĐỀ THI 50 CÂU — Kiểm tra Dekiru Bài ${Object.keys(out)[0]}–${Object.keys(out).slice(-1)[0]} (phòng thi kiểu Socrative, JPD113). ${dem}.
 * TỆP SINH — đừng sửa tay: \`npm run dekiru:de-thi -- <de.json> [tên-tệp-ra]\` (scripts/dekiru-de-thi.mts). Nguồn de.json tạo ${raw.taoLuc ?? '?'}.
 * Mỗi câu: chủ đề · đề · 2–4 lựa chọn · \`dung\` = vị trí đáp án · giải thích · nguồn (luyen/sinh/tay — mọi câu đều tự soạn, không chép đề của cô).
 * Các đề cùng bài không trùng câu. Web tải chậm (nhat/DeThi50.tsx); app nhận qua khối \`nganHang\` khoá \`deThi\`.
 *
 * ⚠️ Tệp nạp bởi trình duyệt (dynamic import) — chỉ \`import type\`.
 */
import type { CauDeThi } from '@/components/sach-hoc/types';

export const DE_THI: Record<number, CauDeThi[][]> = {
${veBai}};
`;
writeFileSync(OUT, ts);
console.log(`✓ ${dem} → ${OUT.slice(ROOT.length + 1)} (${(ts.length / 1024).toFixed(0)} KB)`);
