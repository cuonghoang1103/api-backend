#!/usr/bin/env node
/**
 * Rải vị trí đáp án đúng của phần "Tự kiểm tra" (content/lesson-preview/*.json) cho đều ba chỗ.
 *
 *   node scripts/xep-dap-an.mjs            # mọi khoá
 *   node scripts/xep-dap-an.mjs mongodb    # một khoá
 *   node scripts/xep-dap-an.mjs mongodb mgo-1-1 mgo-1-2   # chỉ các bài mới soạn, bài cũ đứng yên
 *
 * Vì sao: người soạn hay đặt câu đúng ở giữa (soát 23/12/2026: 87%), bấm nút giữa là gần như đúng hết.
 * Thứ tự lấy theo băm của bài + số câu nên chạy lại ra y như cũ; hai thứ tiếng xếp giống hệt nhau.
 * Phương án kiểu "Cả hai", "Như nhau", "Tuỳ" luôn đứng cuối, vì đọc lên phải sau hai phương án kia.
 */
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';

const CUOI = /^(?:Cả (?:hai|ba)(?: bên| nơi| đều.*| cùng lúc)?|Như nhau|Tuỳ(?: .*)?|Không (?:cái|dạng|lệnh|bên) nào|Loại nào cũng được|Đâu cũng được|Lớp nào cũng được)$/;
const bam = (s) => createHash('sha256').update(s).digest('hex');

/** Đổi chỗ các phương án trong một khoá (hoặc chỉ các bài `chi`, tính cả bài cũ khi đếm). Trả về số câu mỗi vị trí. */
export function xepKhoa(bai, chi = null) {
  const cau = Object.entries(bai).flatMap(([slug, b]) => (b.vi?.cauHoi3 ?? []).map((c, i) => ({ slug, i, vi: c, en: b.en?.cauHoi3?.[i], khoa: bam(`${slug}#${i}`) })))
    .filter((x) => x.vi.dapAn.length === 3 && (!x.en || x.en.dapAn.length === 3));
  for (const x of cau) {
    const d = x.vi.dapAn; const neo = d.findIndex((t) => CUOI.test(t));
    x.duoc = neo < 0 ? [0, 1, 2] : neo === x.vi.dung ? [2] : [0, 1]; x.neo = neo;
  }
  const dem = [0, 0, 0]; const trongBai = new Map();
  if (chi) for (const x of cau) if (!chi.includes(x.slug)) dem[x.vi.dung] += 1;
  for (const x of cau.filter((x) => !chi || chi.includes(x.slug)).sort((a, b) => a.duoc.length - b.duoc.length || (a.khoa < b.khoa ? -1 : 1))) {
    const lech = parseInt(x.khoa.slice(0, 6), 16);
    // Trong một bài, ba câu nên rơi vào ba chỗ khác nhau: bấm một nút cho cả ba câu không được trúng hết.
    const daDung = trongBai.get(x.slug) ?? trongBai.set(x.slug, [0, 0, 0]).get(x.slug);
    const cho = [...x.duoc].sort((a, b) => daDung[a] - daDung[b] || dem[a] - dem[b] || ((a + lech) % 3) - ((b + lech) % 3))[0];
    dem[cho] += 1; daDung[cho] += 1;
    // Hai phương án sai cũng xếp theo chữ chứ không theo chỗ cũ, để chạy lại không đổi.
    const sai = [0, 1, 2].filter((j) => j !== x.vi.dung).sort((a, b) => (a === x.neo ? 1 : b === x.neo ? -1 : bam(x.vi.dapAn[a]) < bam(x.vi.dapAn[b]) ? -1 : 1));
    const moi = [...sai]; moi.splice(cho, 0, x.vi.dung);
    for (const c of [x.vi, x.en]) if (c) { c.dapAn = moi.map((j) => c.dapAn[j]); c.dung = cho; }
  }
  return dem;
}

/** Soi một khoá: vị trí đúng có dồn một chỗ không, câu đúng có hay là câu dài nhất không. */
export function soiDapAn(bai) {
  const loi = [];
  for (const n of ['vi', 'en']) {
    const cau = Object.values(bai).filter((b) => b.trangThai === 'da-soat').flatMap((b) => b[n]?.cauHoi3 ?? []);
    if (cau.length < 3) continue;
    const tran = Math.ceil(cau.length * 0.4);
    for (const p of [0, 1, 2]) { const c = cau.filter((x) => x.dung === p).length; if (c > tran) loi.push(`[${n}] ${c}/${cau.length} câu có đáp án đúng ở vị trí ${p + 1} (tối đa ${tran}): chạy node scripts/xep-dap-an.mjs`); }
    const dai = cau.filter((x) => x.dapAn.every((t, j) => j === x.dung || t.length < x.dapAn[x.dung].length)).length;
    if (dai > tran) loi.push(`[${n}] ${dai}/${cau.length} câu có đáp án đúng dài nhất (tối đa ${tran}): viết phương án sai đủ ý hơn`);
  }
  return loi;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const thu = 'content/lesson-preview';
  for (const f of fs.readdirSync(thu).filter((x) => x.endsWith('.json') && !x.startsWith('_'))) {
    const p = path.join(thu, f); const t = JSON.parse(fs.readFileSync(p, 'utf8'));
    if (process.argv[2] && t.khoa !== process.argv[2]) continue;
    const chi = process.argv.slice(3);
    const dem = xepKhoa(t.bai, chi.length ? chi : null);
    fs.writeFileSync(p, JSON.stringify(t, null, 1));
    console.log(`${t.khoa}: ${dem.join(' / ')}`);
  }
}
