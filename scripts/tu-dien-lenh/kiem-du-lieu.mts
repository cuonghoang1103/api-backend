#!/usr/bin/env -S npx tsx
/**
 * ⌨️ Từ điển lệnh — soát dữ liệu `content/tu-dien-lenh/` (08/12/2026). Chạy từ gốc repo:
 *
 *   npx tsx scripts/tu-dien-lenh/kiem-du-lieu.mts
 *
 * Kiểm (dùng chung `kiemKho` với test backend): slug không trùng + đúng dạng; nhóm chính / nhóm phụ có thật; HĐH ∈
 * linux|macos|windows; mức ∈ co-ban|trung-cap|chuyen-gia; đủ khuôn (≥ 2 ví dụ, muonLam…); lienQuan trỏ lệnh có thật;
 * nhóm hub (có `danhMuc`) — mọi lệnh trong đó có danh mục hợp lệ, không lệnh nào thuộc hai hub. Thêm: tệp nhóm khai
 * `"nhom"` khớp tên tệp, không còn tệp `<nhom>.json` lạ ngoài `_nhom.json`. In số lệnh theo nhóm; lỗi ⇒ exit 1.
 */
import fs from 'node:fs';
import path from 'node:path';
import { napTuDienLenh, THU_MUC_TDL } from '../../src/services/tuDienLenh/tuDienLenh.js';
import { kiemKho, thuocNhom } from '../../src/services/tuDienLenh/tuDienLenhThuan.js';

const kho = napTuDienLenh();
const loi = kiemKho(kho);

const idNhom = new Set(kho.nhom.map((g) => g.id));
for (const f of fs.readdirSync(THU_MUC_TDL)) {
  if (!f.endsWith('.json') || f.startsWith('_')) continue;
  const id = f.replace(/\.json$/, '');
  if (!idNhom.has(id)) { loi.push(`tệp ${f}: không có nhóm "${id}" trong _nhom.json (lệnh trong đó bị bỏ qua)`); continue; }
  const d = JSON.parse(fs.readFileSync(path.join(THU_MUC_TDL, f), 'utf8')) as { nhom?: string };
  if (d.nhom && d.nhom !== id) loi.push(`tệp ${f}: "nhom": "${d.nhom}" khác tên tệp`);
}
if (!kho.lenh.length) loi.push('kho rỗng — không đọc được dữ liệu');

console.log(`Từ điển lệnh ${kho.phienBan}: ${kho.lenh.length} lệnh, ${kho.nhom.length} nhóm`);
for (const g of kho.nhom) {
  const chinh = kho.lenh.filter((l) => l.nhom === g.id).length;
  const tong = kho.lenh.filter((l) => thuocNhom(l, g.id)).length;
  console.log(`  ${g.icon} ${g.ten.padEnd(34)} ${String(tong).padStart(4)}  (chính ${chinh}${tong > chinh ? `, phụ ${tong - chinh}` : ''})`);
  for (const dm of g.danhMuc ?? []) {
    console.log(`      ${(dm.icon ?? '·')} ${dm.ten.padEnd(44)} ${kho.lenh.filter((l) => thuocNhom(l, g.id) && l.danhMuc === dm.id).length}`);
  }
}
if (loi.length) {
  console.error(`\n✗ ${loi.length} lỗi:`);
  for (const e of loi) console.error(`  - ${e}`);
  process.exit(1);
}
console.log('\n✓ dữ liệu hợp lệ');
