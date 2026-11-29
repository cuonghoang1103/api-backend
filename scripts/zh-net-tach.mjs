#!/usr/bin/env node
/**
 * Tách dữ liệu NÉT CHỮ HÁN giản thể cho chữ HSK 1–4 ⇒ content/ctlanguage/zh-net/ (29/11/2026).
 *
 * Nguồn: gói npm `hanzi-writer-data` (đã là phụ thuộc của backend, bản 2.0.1) — dữ liệu của dự án
 * Make Me a Hanzi, trích từ phông Arphic, giấy phép **Arphic Public License** (ARPHICPL.TXT, chép NGUYÊN
 * VĂN vào thư mục đích). Script CHỈ ĐỌC các tệp `<chữ>.json` của gói (không require/chạy mã của gói).
 *
 * APL mục 2(a) buộc ghi rõ "sửa gì, khi nào" trong MỖI tệp đã sửa ⇒ trường `_banQuyen` đầu mỗi tệp.
 * Ta chỉ LỌC bớt chữ (giữ nguyên `strokes` / `medians` / `radStrokes` của từng chữ, không đổi một toạ độ).
 *
 *   node scripts/zh-net-tach.mjs           # dựng lại
 *   node scripts/zh-net-tach.mjs --kiem    # chỉ kiểm: đủ chữ, khớp nguồn, có thông báo
 */
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const NGUON = path.join(GOC, 'node_modules/hanzi-writer-data');
const DICH = path.join(GOC, 'content/ctlanguage/zh-net');
const DS_CHU = path.join(GOC, 'content/ctlanguage/chuan/zh/hsk30-chu.json');
const CAP = ['1', '2', '3', '4'];
const NGAY = '2026-11-29';

const banQuyen = (cap) =>
  `Tệp đã SỬA từ dữ liệu "hanzi-writer-data" 2.0.1 (Make Me a Hanzi, © Arphic Technology Co., Ltd. 1999) theo ` +
  `Arphic Public License — xem ARPHICPL.TXT cùng thư mục. Sửa ngày ${NGAY} bởi cuongthai.com: chỉ GIỮ các chữ ` +
  `thuộc HSK 3.0 cấp ${cap} (GF0025-2021) và gộp vào một tệp; nét (strokes/medians/radStrokes) giữ nguyên. ` +
  `Bản sửa này được cung cấp tự do theo cùng giấy phép tại https://cuongthai.com/api/v1/ctlanguage/zh-net/cap/${cap}/net`;

const docNguon = (c) => {
  const p = path.join(NGUON, `${c}.json`);
  if (!existsSync(p)) return null;
  const j = JSON.parse(readFileSync(p, 'utf8'));
  if (!Array.isArray(j.strokes) || !Array.isArray(j.medians) || j.strokes.length !== j.medians.length) return null;
  return { strokes: j.strokes, medians: j.medians, radStrokes: Array.isArray(j.radStrokes) ? j.radStrokes : [] };
};

const kiem = process.argv.includes('--kiem');
const ds = JSON.parse(readFileSync(DS_CHU, 'utf8')).chu;
if (!existsSync(NGUON)) { console.error('Thiếu node_modules/hanzi-writer-data — chạy npm ci trước.'); process.exit(1); }
if (!kiem) mkdirSync(DICH, { recursive: true });

let loi = 0;
const tom = {};
for (const cap of CAP) {
  const chuCap = [...new Set([...ds[cap]])];
  const chu = {};
  const thieu = [];
  for (const c of chuCap) {
    const d = docNguon(c);
    if (d) chu[c] = d; else thieu.push(c);
  }
  const tep = path.join(DICH, `hsk-${cap}.json`);
  if (kiem) {
    const cu = JSON.parse(readFileSync(tep, 'utf8'));
    if (!cu._banQuyen?.includes('Arphic Public License')) { console.error(`✗ ${tep}: thiếu _banQuyen`); loi++; }
    for (const [c, d] of Object.entries(chu)) {
      if (JSON.stringify(cu.chu?.[c]) !== JSON.stringify(d)) { console.error(`✗ cấp ${cap} chữ ${c} lệch nguồn`); loi++; }
    }
  } else {
    writeFileSync(tep, JSON.stringify({ _banQuyen: banQuyen(cap), cap, soChu: Object.keys(chu).length, thieu, chu }) + '\n');
  }
  tom[cap] = { co: Object.keys(chu).length, tong: chuCap.length, thieu };
}
if (!kiem) copyFileSync(path.join(NGUON, 'ARPHICPL.TXT'), path.join(DICH, 'ARPHICPL.TXT'));
else if (readFileSync(path.join(DICH, 'ARPHICPL.TXT'), 'utf8') !== readFileSync(path.join(NGUON, 'ARPHICPL.TXT'), 'utf8')) {
  console.error('✗ ARPHICPL.TXT không còn nguyên văn'); loi++;
}
for (const [cap, t] of Object.entries(tom)) console.log(`HSK ${cap}: ${t.co}/${t.tong} chữ có nét${t.thieu.length ? ` · thiếu ${t.thieu.join('')}` : ''}`);
if (loi) { console.error(`${loi} lỗi`); process.exit(1); }
console.log(kiem ? '✓ khớp nguồn' : `✓ đã ghi ${DICH}`);
