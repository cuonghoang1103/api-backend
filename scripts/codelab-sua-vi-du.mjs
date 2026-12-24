#!/usr/bin/env node
/**
 * codelab-sua-vi-du.mjs — sửa ví dụ sai của đề Code Lab chỉ có trong CSDL (WEB-64, 24/12/2026, CLVIDU2412).
 * Khoảng 7.500 đề do công cụ sinh hàng loạt ghi thẳng vào CSDL, repo không có nguồn, nên không sửa bằng codelab-seed-authored.mjs được.
 * Danh sách sửa: content/codelab/_sua-vi-du.json, mỗi mục thay trọn MỘT ô (input, output, explanation) của MỘT ví dụ.
 *   ô đang đúng từng chữ như `cu`   ⇒ ghi `moi`
 *   ô đã là `moi`                    ⇒ bỏ qua (chạy lại bao nhiêu lần cũng được)
 *   khác cả hai (đã sửa tay ở admin) ⇒ KHÔNG ghi, in cảnh báo
 *
 *   node scripts/codelab-sua-vi-du.mjs            # chạy thử, chỉ đọc
 *   node scripts/codelab-sua-vi-du.mjs --apply    # ghi; deploy.sh gọi bước này ngay sau khi nạp Code Lab
 * Chỉ đụng cột examples_json; không đổi slug, tiến độ hay bài nộp.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const docDanhSach = (tep = path.join(GOC, 'content/codelab/_sua-vi-du.json')) => JSON.parse(fs.readFileSync(tep, 'utf8')).muc;

/** Áp các mục của một đề lên examplesJson. Trả bản mới, không sửa bản cũ. */
export function vaViDu(viDu, muc) {
  const moi = structuredClone(viDu ?? []); const kq = { sua: 0, daXong: 0, lech: [] };
  for (const m of muc) {
    const o = moi[m.viDu - 1];
    if (o && o[m.truong] === m.cu) { o[m.truong] = m.moi; kq.sua += 1; } else if (o && o[m.truong] === m.moi) kq.daXong += 1; else kq.lech.push(`ví dụ ${m.viDu}, ô ${m.truong}`);
  }
  return { moi, ...kq };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === fs.realpathSync(process.argv[1])) {
  const GHI = process.argv.includes('--apply'); const theoDe = Map.groupBy(docDanhSach(), (m) => m.slug);
  const { PrismaClient } = await import('@prisma/client'); const db = new PrismaClient();
  const tong = { de: 0, o: 0, daXong: 0, lech: 0, thieu: 0 };
  try {
    for (const [slug, muc] of theoDe) {
      const de = await db.codeExercise.findUnique({ where: { slug }, select: { id: true, examplesJson: true } });
      if (!de) { tong.thieu += 1; console.log(`! ${slug}: không có trong CSDL`); continue; }
      const r = vaViDu(Array.isArray(de.examplesJson) ? de.examplesJson : [], muc); tong.o += r.sua; tong.daXong += r.daXong; tong.lech += r.lech.length;
      for (const l of r.lech) console.log(`! ${slug}: ${l} khác cả bản cũ lẫn bản mới, để nguyên`);
      if (!r.sua) continue;
      tong.de += 1; if (GHI) await db.codeExercise.update({ where: { id: de.id }, data: { examplesJson: r.moi }, select: { id: true } });
      console.log(`${GHI ? '✓' : '·'} ${slug}: ${r.sua} ô`);
    }
  } finally { await db.$disconnect(); }
  console.log(`done — ${GHI ? 'đã sửa' : 'sẽ sửa'} ${tong.o} ô ở ${tong.de} đề · đã đúng từ trước ${tong.daXong} ô · lệch ${tong.lech} · thiếu đề ${tong.thieu}${GHI ? '' : ' (chạy thử, thêm --apply để ghi)'}`);
}
