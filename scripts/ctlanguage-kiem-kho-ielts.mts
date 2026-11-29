/**
 * Kiểm KHO ĐỀ IELTS NÓI + VIẾT (`content/ctlanguage/kho-ielts/{noi,viet}/*.json`) — luật ở `src/services/ctlanguage/khoIeltsThuan.ts`:
 * đúng khuôn, độ dài bài mẫu (Task 1 ≥ 150 · Task 2 ≥ 250 · Part 2 ~250–300 từ), số liệu trong bài mẫu Task 1 khớp hình, không trùng
 * đề (trong kho + với 13 bộ đề phòng thi `de-thi-noi/ielts-noi-*`, `de-thi/ielts-viet-*`).
 *
 *   npx tsx scripts/ctlanguage-kiem-kho-ielts.mts                       # cả kho
 *   npx tsx scripts/ctlanguage-kiem-kho-ielts.mts a.json b.json …       # từng tệp (dây chuyền Gemini) — so trùng với cả kho
 *   … --them-thu-muc <dir>                                               # so trùng thêm với các tệp ở thư mục khác (bản nháp)
 * Thoát 1 nếu có lỗi (✗). `!` = nghi, không chặn.
 */
import fs from 'node:fs';
import path from 'node:path';
import { kiemDeViet, kiemTheNoi, trungTrongKho, type DeVietKho, type TheNoiKho } from '../src/services/ctlanguage/khoIeltsThuan.js';

const GOC = path.join(process.cwd(), 'content', 'ctlanguage');
const KHO = path.join(GOC, 'kho-ielts');
const arg = process.argv.slice(2);
const them: string[] = [];
const tepChi: string[] = [];
for (let i = 0; i < arg.length; i++) { if (arg[i] === '--them-thu-muc') them.push(arg[++i]!); else tepChi.push(arg[i]!); }

const docJson = (f: string) => JSON.parse(fs.readFileSync(f, 'utf8'));
const jsonTrong = (d: string) => { try { return fs.readdirSync(d).filter((f) => f.endsWith('.json')).map((f) => path.join(d, f)); } catch { return []; } };

const khoTep = [...jsonTrong(path.join(KHO, 'noi')), ...jsonTrong(path.join(KHO, 'viet')), ...them.flatMap(jsonTrong)];
const kiemTep = tepChi.length ? tepChi.map((f) => path.resolve(f)) : khoTep.filter((f) => f.startsWith(KHO));

const theo = new Map<string, TheNoiKho | DeVietKho>();
for (const f of [...khoTep, ...kiemTep]) { try { const x = docJson(f); if (x?.id) theo.set(x.id, x); } catch { /* báo ở dưới */ } }

// Đề phòng thi (ngoài kho) để so trùng.
const ngoai = { noi: [] as { id: string; text: string }[], viet: [] as { id: string; text: string }[] };
for (const f of jsonTrong(path.join(GOC, 'de-thi-noi'))) {
  const d = docJson(f);
  for (const b of d.buoc ?? []) if (b.kieu === 'the') ngoai.noi.push({ id: `${d.id}(phòng thi)`, text: b.the.de });
}
for (const f of jsonTrong(path.join(GOC, 'de-thi')).filter((x) => /ielts-viet-de/.test(x))) {
  const d = docJson(f);
  for (const p of d.phan ?? []) for (const n of p.nhom ?? []) for (const c of n.cau ?? []) if (c.kieu === 'viet') ngoai.viet.push({ id: `${d.id}/T${c.vietTask}(phòng thi)`, text: String(c.de).split('\n').filter((x: string) => x && !/^(Summarise|Write at least|Give reasons)/.test(x)).join(' ') });
}

let hong = 0, nghiTong = 0;
const trung = trungTrongKho(
  [...theo.values()].filter((x): x is TheNoiKho => /^noi-/.test(x.id)),
  [...theo.values()].filter((x): x is DeVietKho => /^viet[12]-/.test(x.id)),
  ngoai,
);
const trungCua = (id: string) => trung.filter((c) => c.a === id || c.b === id).map((c) => `trùng đề với ${c.a === id ? c.b : c.a} (độ giống ${c.doGiong})`);

for (const f of kiemTep) {
  let x: TheNoiKho | DeVietKho;
  try { x = docJson(f); } catch (e) { console.error(`✗ ${path.basename(f)}: JSON hỏng — ${(e as Error).message}`); hong++; continue; }
  const r = /^noi-/.test(String(x?.id)) ? kiemTheNoi(x as TheNoiKho) : kiemDeViet(x as DeVietKho);
  const loi = [...r.loi, ...trungCua(x.id).map((s) => `${x.id}: ${s}`)];
  if (x.id !== path.basename(f, '.json')) loi.push(`${x.id}: id khác tên tệp ${path.basename(f)}`);
  nghiTong += r.nghi.length;
  if (loi.length) { hong++; for (const l of loi) console.error(`✗ ${l}`); }
  for (const l of r.nghi) console.log(`! ${l}`);
  if (!loi.length) console.log(`✓ ${x.id}`);
}
console.log(`\n${kiemTep.length} tệp · ${hong ? `${hong} tệp LỖI` : 'tất cả hợp lệ'} · ${nghiTong} điểm nghi`);
if (hong) process.exit(1);
