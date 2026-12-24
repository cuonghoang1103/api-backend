#!/usr/bin/env node
/**
 * codelab-sua-vi-du.mjs — sửa ví dụ sai của đề Code Lab chỉ có trong CSDL (WEB-64, 24/12/2026, CLVIDU2412).
 * Khoảng 7.500 đề do công cụ sinh hàng loạt ghi thẳng vào CSDL, repo không có nguồn, nên không sửa bằng codelab-seed-authored.mjs được.
 * Danh sách sửa: content/codelab/_sua-vi-du.json, mỗi mục thay trọn MỘT ô của MỘT ví dụ, MỘT gợi ý, hoặc MỘT cột chữ của đề.
 * Chữ mới từ LOIMAY2412 trở đi do scripts/codelab-giai/ tính ra: `python3 scripts/codelab-giai/chay.py` để kiểm lại.
 *   ô đang đúng từng chữ như `cu`   ⇒ ghi `moi`
 *   ô đã là `moi`                    ⇒ bỏ qua (chạy lại bao nhiêu lần cũng được)
 *   ô đúng như một chữ trong `cuKhac` (bản vá trước) ⇒ cũng ghi `moi`
 *   mục có `cho`                     ⇒ bỏ qua, đang chờ người quyết (lý do nằm ngay đó)
 *   khác cả hai (đã sửa tay ở admin) ⇒ KHÔNG ghi, in cảnh báo
 *
 *   node scripts/codelab-sua-vi-du.mjs            # chạy thử, chỉ đọc
 *   node scripts/codelab-sua-vi-du.mjs --apply    # ghi; deploy.sh gọi bước này ngay sau khi nạp Code Lab
 * Chỉ đụng các cột chữ của đề (ví dụ, gợi ý, mã mẫu, đề bài, đầu vào, đầu ra, ràng buộc); không đổi slug, lời giải, tiến độ hay bài nộp.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const docHet = (tep = path.join(GOC, 'content/codelab/_sua-vi-du.json')) => JSON.parse(fs.readFileSync(tep, 'utf8')).muc;
/** Các mục được áp. Mục còn chờ người quyết (`cho`) nằm riêng ở docDangCho(). */
export const docDanhSach = (tep) => docHet(tep).filter((m) => !m.cho);
export const docDangCho = (tep) => docHet(tep).filter((m) => m.cho);

/** Cột được phép sửa ngoài ví dụ. Mục có `viDu` sửa một ô của ví dụ đó, có `goiY` sửa gợi ý thứ mấy, có `maMau` sửa tệp mã mẫu thứ mấy, không có thì sửa trọn cột. */
export const COT = ['problemHtml', 'inputSpec', 'outputSpec', 'constraints'];
const viTri = (m) => (m.viDu ? `ví dụ ${m.viDu}, ô ${m.truong}` : m.goiY ? `gợi ý ${m.goiY}` : m.maMau ? `mã mẫu ${m.maMau}` : `cột ${m.truong}`);

/** Áp các mục của một đề. `de` = { examplesJson, hintsJson, problemHtml… }. Trả bản mới và các cột có đổi, không sửa bản cũ. */
export function vaDe(de, muc) {
  const moi = structuredClone(de); const cot = new Set(); const kq = { sua: 0, daXong: 0, lech: [] };
  for (const m of muc) {
    const [c, o, k] = m.viDu ? ['examplesJson', moi.examplesJson?.[m.viDu - 1], m.truong] : m.goiY ? ['hintsJson', moi.hintsJson, m.goiY - 1] : m.maMau ? ['starterCodeJson', moi.starterCodeJson?.[m.maMau - 1], 'code'] : [m.truong, COT.includes(m.truong) ? moi : null, m.truong];
    if (o && (o[k] === m.cu || m.cuKhac?.includes(o[k]))) { o[k] = m.moi; cot.add(c); kq.sua += 1; } else if (o && o[k] === m.moi) kq.daXong += 1; else kq.lech.push(viTri(m));
  }
  return { moi, cot: [...cot], ...kq };
}
export const vaViDu = (viDu, muc) => { const r = vaDe({ examplesJson: viDu ?? [] }, muc.filter((m) => m.viDu)); return { ...r, moi: r.moi.examplesJson }; };

if (process.argv[1] && fileURLToPath(import.meta.url) === fs.realpathSync(process.argv[1])) {
  const GHI = process.argv.includes('--apply'); const theoDe = Map.groupBy(docDanhSach(), (m) => m.slug);
  for (const [slug, muc] of Map.groupBy(docDangCho(), (m) => m.slug)) console.log(`~ ${slug}: đang chờ, ${muc.length} ô chưa sửa. ${muc[0].cho}`);
  const { PrismaClient } = await import('@prisma/client'); const db = new PrismaClient();
  const tong = { de: 0, o: 0, daXong: 0, lech: 0, thieu: 0 };
  try {
    for (const [slug, muc] of theoDe) {
      const de = await db.codeExercise.findUnique({ where: { slug }, select: { id: true, examplesJson: true, hintsJson: true, starterCodeJson: true, ...Object.fromEntries(COT.map((c) => [c, true])) } });
      if (!de) { tong.thieu += 1; console.log(`! ${slug}: không có trong CSDL`); continue; }
      const r = vaDe(de, muc); tong.o += r.sua; tong.daXong += r.daXong; tong.lech += r.lech.length;
      for (const l of r.lech) console.log(`! ${slug}: ${l} khác cả bản cũ lẫn bản mới, để nguyên`);
      if (!r.sua) continue;
      tong.de += 1; if (GHI) await db.codeExercise.update({ where: { id: de.id }, data: Object.fromEntries(r.cot.map((c) => [c, r.moi[c]])), select: { id: true } });
      console.log(`${GHI ? '✓' : '·'} ${slug}: ${r.sua} ô`);
    }
  } finally { await db.$disconnect(); }
  console.log(`done — ${GHI ? 'đã sửa' : 'sẽ sửa'} ${tong.o} ô ở ${tong.de} đề · đã đúng từ trước ${tong.daXong} ô · lệch ${tong.lech} · thiếu đề ${tong.thieu}${GHI ? '' : ' (chạy thử, thêm --apply để ghi)'}`);
}
