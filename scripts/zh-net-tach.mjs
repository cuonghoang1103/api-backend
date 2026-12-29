#!/usr/bin/env node
/**
 * Tách dữ liệu NÉT CHỮ HÁN giản thể cho 3.000 chữ HSK 3.0 ⇒ content/ctlanguage/zh-net/
 * (cấp 1–4: 29/11/2026 · cấp 5, 6 và nhóm 7–9: 29/12/2026).
 *
 * Chuẩn GF0025-2021 gộp chung cấp 7–9 (1.200 chữ, không tách từng cấp) ⇒ ta chia nhóm này làm 4 phần 300 chữ theo
 * đúng thứ tự pinyin của danh sách, CHỈ để tệp không quá nặng: phần 1–4 không phải là cấp 7, 8, 9.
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
const NHOM_CAO = '7-9';
const PHAN_CAO = 4;
const CAP = ['1', '2', '3', '4', '5', '6', ...Array.from({ length: PHAN_CAO }, (_, i) => `${NHOM_CAO}-${i + 1}`)];
/** Ngày sửa ghi trong từng tệp (APL 2a). Cấp 1–4 giữ ngày cũ: nội dung không đổi một byte. */
const ngay = (cap) => (['1', '2', '3', '4'].includes(cap) ? '2026-11-29' : '2026-12-29');
const tenCap = (cap) => (cap.startsWith(`${NHOM_CAO}-`) ? `nhóm 7–9, phần ${cap.slice(NHOM_CAO.length + 1)}/${PHAN_CAO}` : `cấp ${cap}`);

const banQuyen = (cap) =>
  `Tệp đã SỬA từ dữ liệu "hanzi-writer-data" 2.0.1 (Make Me a Hanzi, © Arphic Technology Co., Ltd. 1999) theo ` +
  `Arphic Public License — xem ARPHICPL.TXT cùng thư mục. Sửa ngày ${ngay(cap)} bởi cuongthai.com: chỉ GIỮ các chữ ` +
  `thuộc HSK 3.0 ${tenCap(cap)} (GF0025-2021) và gộp vào một tệp; nét (strokes/medians/radStrokes) giữ nguyên. ` +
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

/** Chữ của một cấp, đúng thứ tự danh sách. Nhóm 7–9 cắt đều làm PHAN_CAO phần. */
const chuCua = (cap) => {
  if (!cap.startsWith(`${NHOM_CAO}-`)) return [...new Set([...ds[cap]])];
  const het = [...new Set([...ds[NHOM_CAO]])];
  const moi = Math.ceil(het.length / PHAN_CAO);
  const i = Number(cap.slice(NHOM_CAO.length + 1)) - 1;
  return het.slice(i * moi, (i + 1) * moi);
};

let loi = 0;
const tom = {};
// Mục lục nhỏ (chữ + số nét, KHÔNG có nét): máy chủ trả danh sách một cấp mà không phải mở tệp nét của cấp đó.
const mucLuc = {};
for (const cap of CAP) {
  const chuCap = chuCua(cap);
  const chu = {};
  const thieu = [];
  for (const c of chuCap) {
    const d = docNguon(c);
    if (d) chu[c] = d; else thieu.push(c);
  }
  mucLuc[cap] = { thieu, chu: Object.entries(chu).map(([c, d]) => [c, d.strokes.length]) };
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
const tepMucLuc = path.join(DICH, 'muc-luc.json');
const thoMucLuc = `{\n${Object.entries(mucLuc).map(([cap, m]) => `  ${JSON.stringify(cap)}: ${JSON.stringify(m)}`).join(',\n')}\n}\n`;
if (!kiem) writeFileSync(tepMucLuc, thoMucLuc);
else if (!existsSync(tepMucLuc) || readFileSync(tepMucLuc, 'utf8') !== thoMucLuc) { console.error('✗ muc-luc.json lệch — dựng lại'); loi++; }
if (!kiem) copyFileSync(path.join(NGUON, 'ARPHICPL.TXT'), path.join(DICH, 'ARPHICPL.TXT'));
else if (readFileSync(path.join(DICH, 'ARPHICPL.TXT'), 'utf8') !== readFileSync(path.join(NGUON, 'ARPHICPL.TXT'), 'utf8')) {
  console.error('✗ ARPHICPL.TXT không còn nguyên văn'); loi++;
}
for (const [cap, t] of Object.entries(tom)) console.log(`HSK ${cap}: ${t.co}/${t.tong} chữ có nét${t.thieu.length ? ` · thiếu ${t.thieu.join('')}` : ''}`);
if (loi) { console.error(`${loi} lỗi`); process.exit(1); }
console.log(kiem ? '✓ khớp nguồn' : `✓ đã ghi ${DICH}`);
