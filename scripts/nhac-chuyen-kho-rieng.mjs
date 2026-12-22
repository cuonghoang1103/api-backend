#!/usr/bin/env node
/**
 * Chuyển tệp của trang nhạc sang tiền tố riêng `nhac-rieng/` với tên mới không đoán được (MUS-14, 22/12/2026).
 *
 * VÌ SAO: 83 link `media.cuongthai.com/audio/songs/...` từng được API trả cho khách. API nay đã kín, nhưng ai lưu link cũ vẫn
 * tải được vì tên miền media đọc thẳng bucket. Đổi tên tệp là link cũ chết, không cần đụng cấu hình Cloudflare.
 *
 * MẶC ĐỊNH CHỈ ĐỌC. Ba bước, chạy trong container backend:
 *   node scripts/nhac-chuyen-kho-rieng.mjs               in kế hoạch, không ghi gì
 *   node scripts/nhac-chuyen-kho-rieng.mjs --chep        chép sang tên mới, đọc lại đối chiếu cỡ, rồi trỏ CSDL sang tên mới
 *   node scripts/nhac-chuyen-kho-rieng.mjs --xoa-cu      xoá tệp cũ của những bài ĐÃ chuyển (đọc sổ nhac-chuyen-kho.json)
 * Nghe thử vài bài giữa bước 2 và 3. Sổ ghi ở --so=<đường dẫn> (mặc định /tmp/nhac-chuyen-kho.json) — GIỮ LẠI sổ này.
 */
import fs from 'node:fs';
import { randomBytes } from 'node:crypto';
import path from 'node:path';
import { PrismaClient } from '@prisma/client';

const CHEP = process.argv.includes('--chep');
const XOA = process.argv.includes('--xoa-cu');
const SO = process.argv.find((a) => a.startsWith('--so='))?.slice(5) ?? '/tmp/nhac-chuyen-kho.json';
const { getStorageProvider } = await import('../dist/storage/StorageProvider.js');
const prisma = new PrismaClient();
const kho = getStorageProvider();
const so = fs.existsSync(SO) ? JSON.parse(fs.readFileSync(SO, 'utf8')) : [];
const ghiSo = () => fs.writeFileSync(SO, JSON.stringify(so, null, 1));
const khoaCua = (t) => (t.localPath && !/^(https?:|\/|uploads\/)/.test(t.localPath) ? t.localPath : kho.keyFromUrl(t.audioUrl));

const bai = (await prisma.musicTrack.findMany({ select: { id: true, title: true, localPath: true, audioUrl: true } }))
  .map((t) => ({ ...t, khoa: khoaCua(t) })).filter((t) => t.khoa);
const canChuyen = bai.filter((t) => !t.khoa.startsWith('nhac-rieng/'));
console.log(`${bai.length} bài có tệp trên R2 · ${canChuyen.length} bài còn ở tên cũ · sổ: ${so.length} dòng`);

if (XOA) {
  const dangDung = new Set(bai.map((t) => t.khoa));
  let n = 0;
  for (const d of so) {
    if (d.daXoa || dangDung.has(d.cu) || !dangDung.has(d.moi)) continue;
    // Tệp cũ còn được chỗ khác dùng (bài nghe ngoại ngữ, nhạc bảng tin chưa trỏ lại) thì GIỮ.
    const url = kho.publicUrl(d.cu);
    if (await prisma.song.count({ where: { audioUrl: url } })) { console.log(`giữ ${d.cu} — bảng tin còn trỏ`); continue; }
    if (await prisma.langListeningItem.count({ where: { audioUrl: url } })) { console.log(`giữ ${d.cu} — bài nghe ngoại ngữ dùng`); continue; }
    await kho.delete(d.cu); d.daXoa = true; n += 1; ghiSo();
  }
  console.log(`Đã xoá ${n} tệp cũ.`);
} else {
  for (const t of canChuyen) {
    const u = /(?:^|\/)(u\d+)\//.exec(t.khoa)?.[1];
    const moi = `nhac-rieng/${u ? `${u}/` : ''}${randomBytes(12).toString('hex')}${path.extname(t.khoa) || '.mp3'}`;
    if (!CHEP) { console.log(`[thử] #${t.id} ${t.title} — ${t.khoa} → nhac-rieng/…`); continue; }
    const { stream, contentType } = await kho.readStream(t.khoa);
    const manh = []; for await (const c of stream) manh.push(c);
    const buf = Buffer.concat(manh);
    await kho.put(moi, buf, contentType);
    const lai = await kho.readStream(moi, { range: 'bytes=0-0' });
    lai.stream.destroy?.();
    if (!buf.length || (lai.tong ?? buf.length) !== buf.length) { console.error(`#${t.id} cỡ không khớp — bỏ qua, CSDL giữ nguyên`); await kho.delete(moi); continue; }
    so.push({ id: t.id, cu: t.khoa, moi }); ghiSo();
    await prisma.$transaction([
      prisma.musicTrack.update({ where: { id: t.id }, data: { localPath: moi, fileSize: BigInt(buf.length), ...(kho.keyFromUrl(t.audioUrl) ? { audioUrl: null } : {}) } }),
      prisma.song.updateMany({ where: { audioUrl: kho.publicUrl(t.khoa) }, data: { audioUrl: kho.publicUrl(moi) } }),
    ]);
    console.log(`#${t.id} ${t.title} — xong (${(buf.length / 1048576).toFixed(1)} MB)`);
  }
  if (!CHEP) console.log('Chạy thử, chưa ghi gì. Thêm --chep để chuyển.');
}
await prisma.$disconnect();
process.exit(0);
