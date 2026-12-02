/**
 * 02/12/2026 — chèn phần ĐỌC TO (READING, 30 điểm) vào mọi đề thi nói JPD113 (content/ctlanguage/de-thi-noi/jpd113-noi-de-*.json).
 * Bài đọc = ngân hàng 13 bài THẬT của môn, đã chia cụm + kana ở frontend/src/app/tech-trends/on-thi-jpd113/data/readaloud.ts.
 * Đề số N nhận bài ((N-1) mod 13) + 1. Chạy lại an toàn (đề đã có bước đọc to thì bỏ qua).
 *
 *   npx tsx scripts/ctlanguage/sinh-jpd113-tranh.mts && npx tsx scripts/ctlanguage/them-doc-to-jpd113.mts
 *
 * Bước đọc to giữ kieu 'hoi' (app 1.0.8 đã phát hành hiện `hien` + ghi âm như câu thường); app mới vẽ theo cụm từ `docTo`.
 */
import fs from 'node:fs';
import path from 'node:path';
import { READ_PIECES } from '../../frontend/src/app/tech-trends/on-thi-jpd113/data/readaloud.ts';
import { kiemDeNoi, type BuocNoi, type DeNoi } from '../../src/services/ctlanguage/thiNoiThuan.ts';

const THU_MUC = path.join(process.cwd(), 'content/ctlanguage/de-thi-noi');
const tep = fs.readdirSync(THU_MUC).filter((f) => /^jpd113-noi-de-\d+\.json$/.test(f));
let doi = 0;
for (const f of tep) {
  const de = JSON.parse(fs.readFileSync(path.join(THU_MUC, f), 'utf8')) as DeNoi;
  if (de.buoc.some((b) => b.docTo)) continue;
  const so = Number(f.match(/(\d+)\.json$/)![1]);
  const bai = READ_PIECES.find((p) => p.n === ((so - 1) % 13) + 1)!;
  const dong = bai.lines.map((l) => ({ ...(l.speaker ? { vai: l.speaker } : {}), cum: l.chunks.map((c) => ({ jp: c.jp, kana: c.kana, romaji: c.romaji, vi: c.vi })) }));
  const chu = dong.map((d) => `${d.vai ? `${d.vai}：` : ''}${d.cum.map((c) => c.jp).join('')}`).join('\n');
  const kana = dong.map((d) => `${d.vai ? `${d.vai}：` : ''}${d.cum.map((c) => c.kana).join(' ')}`).join('\n');
  const buocDoc: BuocNoi = {
    phan: 'p0', kieu: 'hoi',
    loi: 'では、この ぶんを よんで ください。',
    hoi: `Đọc to bài ${bai.n}: ${bai.title}`,
    hien: `📖 Bài đọc ${bai.n} — ${bai.title}\n\n${chu}\n\n(Cách đọc)\n${kana}\nNghĩa: Hãy đọc to bài này — đọc theo cụm, không ngắt từng chữ.`,
    mau: kana,
    dapAn: 'Đọc hết bài, đúng chữ Hán và kana (trường âm, âm ngắt, biến âm số), ngắt theo cụm — trôi chảy, không đọc từng chữ.',
    diem: 30, giayNoi: 150,
    docTo: { tieuDe: `Bài đọc ${bai.n} — ${bai.title}`, dong },
  };
  const chao = de.buoc[0]!;
  de.phan = [{ id: 'p0', ten: 'Đọc to (Reading)', moTa: `Đọc to một bài trong ngân hàng 13 bài của môn (bài ${bai.n}) — 30 điểm`, giayToiDa: 0 }, ...de.phan];
  de.buoc = [{ ...chao, phan: 'p0' }, buocDoc, ...de.buoc.slice(1)];
  de.moTa = de.moTa.replace(' Chưa có phần đọc to (Reading).', '').replace(/^Phần hỏi–đáp của bài thi nói/, 'Bài thi nói');
  de.moTa = `${de.moTa.replace(/\. Quy về thang 100\.$/, '')} + đọc to bài ${bai.n} (30 điểm). Quy về thang 100.`.slice(0, 300);
  de.phut = Math.max(de.phut, 9);
  const loi = kiemDeNoi(de);
  if (loi.length) throw new Error(`${de.id}: ${loi.join('; ')}`);
  fs.writeFileSync(path.join(THU_MUC, f), JSON.stringify(de, null, 2) + '\n');
  doi++;
  console.log(`✓ ${de.id} + đọc to bài ${bai.n}`);
}
console.log(`xong: ${doi}/${tep.length} đề thêm phần đọc to`);
