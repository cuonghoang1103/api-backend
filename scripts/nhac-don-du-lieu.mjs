#!/usr/bin/env node
/**
 * Dọn dữ liệu bài cũ của trang nhạc (đợt 2). MẶC ĐỊNH chỉ in; --ghi mới sửa. Chạy lại được.
 *   1. tên bài / ca sĩ còn mã HTML (&amp; &#39;) ⇒ giải mã (MUS-05)
 *   2. bài có tệp R2 chưa đo độ to ⇒ đo LUFS + đỉnh bằng ffmpeg, ghi hai con số (KHÔNG sửa tệp)
 *   3. --bia: bìa hình chữ nhật có viền đen ⇒ cắt vuông, ghi tệp MỚI lên R2 (tệp cũ giữ nguyên) (MUS-10)
 * Tên bị đảo với ca sĩ (MUS-11) không sửa ở đây: duyệt từng bài ở /admin/music.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const GHI = process.argv.includes('--ghi'); const BIA = process.argv.includes('--bia');
const goc = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const nap = (m) => import(fs.existsSync(path.join(goc, 'dist')) ? `../dist/${m}.js` : `../src/${m}.ts`);
const { sachChu } = await nap('services/nhac/chuBai');
const { doAmLuong } = await nap('services/nhac/amLuong');
const { nguonPhat } = await nap('services/nhac/nguonPhat');
const { catBiaVuong } = await nap('services/nhac/catBia');
const { getStorageProvider } = await nap('storage/StorageProvider');
const { uploadImage } = await nap('storage/uploadService');
const { prisma } = await nap('config/database');
const kho = getStorageProvider();
const dem = { ten: 0, do: 0, bia: 0, loi: 0 };
for (const t of await prisma.musicTrack.findMany({ where: { active: true }, orderBy: { id: 'asc' } })) {
  const data = {};
  const title = sachChu(t.title); const artist = sachChu(t.artist);
  if (title !== t.title || artist !== t.artist) { console.log(`#${t.id} tên: "${t.title}" / "${t.artist}" → "${title}" / "${artist}"`); data.title = title; data.artist = artist; dem.ten += 1; }
  const n = nguonPhat(t);
  if (t.lufs === null && n?.loai === 'r2') {
    try {
      const am = await doAmLuong((await kho.readStream(n.khoa)).stream);
      if (am) { console.log(`#${t.id} ${am.lufs} LUFS, đỉnh ${am.dinhDb} dB`); data.lufs = am.lufs; data.dinhDb = am.dinhDb; dem.do += 1; } else { console.log(`#${t.id} không đo được`); dem.loi += 1; }
    } catch (e) { console.log(`#${t.id} không đọc được tệp: ${e.message}`); dem.loi += 1; }
  }
  const khoaBia = BIA ? kho.keyFromUrl(t.coverImage) : null;
  if (khoaBia) {
    try {
      const manh = []; for await (const c of (await kho.readStream(khoaBia)).stream) manh.push(c);
      const vuong = await catBiaVuong(Buffer.concat(manh));
      if (vuong) {
        dem.bia += 1; console.log(`#${t.id} bìa cần cắt vuông`);
        if (GHI) data.coverImage = (await uploadImage({ buffer: vuong, originalName: 'bia.jpg', mimetype: 'image/jpeg', size: vuong.length }, 'images/playlist-covers')).url;
      }
    } catch (e) { console.log(`#${t.id} không đọc được bìa: ${e.message}`); dem.loi += 1; }
  }
  if (GHI && Object.keys(data).length) await prisma.musicTrack.update({ where: { id: t.id }, data });
}
console.log(`${GHI ? 'Đã sửa' : 'Sẽ sửa'}: ${dem.ten} tên, ${dem.do} số đo, ${dem.bia} bìa; ${dem.loi} lỗi.${GHI ? '' : ' Thêm --ghi để sửa thật.'}`);
await prisma.$disconnect(); process.exit(0);
