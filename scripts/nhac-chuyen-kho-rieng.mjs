#!/usr/bin/env node
/**
 * Chuyển tệp của trang nhạc sang tiền tố riêng `nhac-rieng/` với tên mới không đoán được (MUS-14, 22/12/2026).
 *
 * VÌ SAO: link `media.cuongthai.com/audio/songs/...` từng được API trả cho khách. API nay đã kín, nhưng ai lưu link cũ vẫn
 * tải được vì tên miền media đọc thẳng bucket. Đổi tên rồi xoá tệp cũ là link cũ chết (bản nằm trong bộ đệm Cloudflare có
 * thể còn sống tới khi hết hạn đệm), không cần đụng cấu hình Cloudflare.
 *
 * MẶC ĐỊNH CHỈ ĐỌC. Chạy trong container backend, theo thứ tự:
 *   node scripts/nhac-chuyen-kho-rieng.mjs               in kế hoạch, không ghi gì
 *   node scripts/nhac-chuyen-kho-rieng.mjs --chep        chép sang tên mới rồi trỏ CSDL sang tên mới; tệp cũ còn nguyên
 *   node scripts/nhac-chuyen-kho-rieng.mjs --kiem        so từng cặp cũ/mới (cỡ + etag) và tìm mọi cột còn trỏ link cũ; chỉ đọc
 *   node scripts/nhac-chuyen-kho-rieng.mjs --xoa-cu      tự chạy --kiem trước; còn MỘT tệp chưa khớp là từ chối, không xoá gì
 * Nghe thử vài bài sau --chep. Sổ ghi ở --so=<đường dẫn> (mặc định /tmp/nhac-chuyen-kho.json) — GIỮ LẠI: mất sổ là không
 * còn biết tệp cũ nào đã chuyển.
 */
import fs from 'node:fs';
import { createHash, randomBytes } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PrismaClient } from '@prisma/client';

const co = (c) => process.argv.includes(c);
const [CHEP, KIEM, XOA] = [co('--chep'), co('--kiem'), co('--xoa-cu')];
if ([CHEP, KIEM, XOA].filter(Boolean).length > 1) { console.error('Mỗi lần chỉ chạy một chế độ.'); process.exit(2); }
const SO = process.argv.find((a) => a.startsWith('--so='))?.slice(5) ?? '/tmp/nhac-chuyen-kho.json';

const goc = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const nap = (m) => import(fs.existsSync(path.join(goc, 'dist')) ? `../dist/${m}.js` : `../src/${m}.ts`);
const { getStorageProvider } = await nap('storage/StorageProvider');
const { getR2Client } = await nap('config/r2');
const { config } = await nap('config/env');
const { HeadObjectCommand } = await import('@aws-sdk/client-s3');
const prisma = new PrismaClient();
const kho = getStorageProvider();

const so = fs.existsSync(SO) ? JSON.parse(fs.readFileSync(SO, 'utf8')) : [];
const ghiSo = () => { fs.writeFileSync(`${SO}.moi`, JSON.stringify(so, null, 1)); fs.renameSync(`${SO}.moi`, SO); };
const khoaCua = (t) => (t.localPath && !/^(https?:|\/|uploads\/)/.test(t.localPath) ? t.localPath : kho.keyFromUrl(t.audioUrl));
const layBai = async () => (await prisma.musicTrack.findMany({ select: { id: true, title: true, localPath: true, audioUrl: true } }))
  .map((t) => ({ ...t, khoa: khoaCua(t) })).filter((t) => t.khoa);

async function dau(khoa) {
  try {
    const r = await getR2Client().send(new HeadObjectCommand({ Bucket: config.r2.bucketName, Key: khoa }));
    return { co: Number(r.ContentLength), etag: String(r.ETag ?? '').replace(/"/g, '') };
  } catch (e) {
    if (e?.$metadata?.httpStatusCode === 404 || e?.name === 'NotFound' || e?.name === 'NoSuchKey') return null;
    throw e; // mất mạng / hết quyền ≠ tệp không tồn tại
  }
}
async function doc(khoa) {
  const { stream, contentType } = await kho.readStream(khoa);
  const manh = []; for await (const c of stream) manh.push(c);
  return { buf: Buffer.concat(manh), contentType };
}
const md5 = (b) => createHash('md5').update(b).digest('hex');

/** Mọi cột chữ/JSON trong CSDL còn chứa một trong các khoá cũ. */
async function noiConTro(khoaCu) {
  const cot = await prisma.$queryRaw`
    SELECT c.table_name AS bang, c.column_name AS cot FROM information_schema.columns c
    JOIN information_schema.tables t ON t.table_schema = c.table_schema AND t.table_name = c.table_name
    WHERE c.table_schema = 'public' AND t.table_type = 'BASE TABLE'
      AND (c.data_type IN ('text', 'character varying', 'json', 'jsonb') OR (c.data_type = 'ARRAY' AND c.udt_name IN ('_text', '_varchar')))`;
  const ra = [];
  const q = (s) => `"${s.replace(/"/g, '""')}"`;
  for (const { bang, cot: c } of cot) {
    const rows = await prisma.$queryRawUnsafe(`SELECT ${q(c)}::text AS v FROM ${q(bang)} WHERE ${q(c)}::text LIKE '%audio/songs/%'`);
    for (const r of rows) for (const k of khoaCu) if (r.v.includes(k)) ra.push({ bang, cot: c, khoa: k });
  }
  return ra;
}

async function kiem() {
  const bai = await layBai();
  const dangDung = new Set(bai.map((t) => t.khoa));
  const loi = [];
  for (const t of bai.filter((x) => !x.khoa.startsWith('nhac-rieng/'))) loi.push(`#${t.id} ${t.title} — chưa chép sang nhac-rieng/`);
  let khop = 0;
  for (const d of so.filter((x) => !x.daXoa)) {
    if (!dangDung.has(d.moi)) { loi.push(`#${d.id} CSDL không trỏ tới tệp mới ${d.moi}`); continue; }
    const [cu, moi] = [await dau(d.cu), await dau(d.moi)];
    if (!moi) { loi.push(`#${d.id} không thấy tệp mới ${d.moi}`); continue; }
    if (!cu) { loi.push(`#${d.id} không thấy tệp cũ ${d.cu} để đối chiếu`); continue; }
    if (cu.co !== moi.co) { loi.push(`#${d.id} cỡ lệch: cũ ${cu.co}, mới ${moi.co}`); continue; }
    if (cu.etag !== moi.etag) {
      // Etag có dấu "-" là tệp tải nhiều phần, không phải MD5 nội dung ⇒ đọc cả hai để so. Còn lại, lệch etag là lệch nội dung.
      if (!cu.etag.includes('-') && !moi.etag.includes('-')) { loi.push(`#${d.id} etag lệch`); continue; }
      if (md5((await doc(d.cu)).buf) !== md5((await doc(d.moi)).buf)) { loi.push(`#${d.id} nội dung lệch`); continue; }
    }
    khop += 1;
  }
  const con = await noiConTro(so.filter((x) => !x.daXoa).map((x) => x.cu));
  console.log(`Khớp ${khop}/${so.filter((x) => !x.daXoa).length} tệp trong sổ · ${loi.length} chỗ chưa ổn · ${con.length} chỗ trong CSDL còn trỏ link cũ`);
  for (const l of loi) console.log(`  ✗ ${l}`);
  for (const c of con) console.log(`  → ${c.bang}.${c.cot} còn trỏ ${c.khoa}`);
  return { loi, con };
}

let ma = 0;
if (KIEM) {
  const { loi, con } = await kiem();
  ma = loi.length || con.length ? 1 : 0;
} else if (XOA) {
  const { loi, con } = await kiem();
  if (!so.length) { console.error('Sổ trống — chưa có gì để xoá.'); ma = 1; }
  else if (loi.length) { console.error('TỪ CHỐI xoá: còn tệp chưa khớp. Chưa xoá tệp nào.'); ma = 1; }
  else {
    const giu = new Set(con.map((c) => c.khoa));
    let n = 0;
    for (const d of so) {
      if (d.daXoa) continue;
      if (giu.has(d.cu)) { console.log(`Giữ ${d.cu} — CSDL còn chỗ trỏ tới`); ma = 1; continue; }
      await kho.delete(d.cu); d.daXoa = true; n += 1; ghiSo();
    }
    console.log(`Đã xoá ${n} tệp cũ, giữ ${giu.size}.`);
  }
} else {
  const bai = await layBai();
  const canChuyen = bai.filter((t) => !t.khoa.startsWith('nhac-rieng/'));
  console.log(`${bai.length} bài có tệp trên R2 · ${canChuyen.length} bài còn ở tên cũ · sổ: ${so.length} dòng`);
  for (const t of canChuyen) {
    if (!CHEP) { console.log(`[thử] #${t.id} ${t.title} — ${t.khoa} → nhac-rieng/…`); continue; }
    // Hai bài chung một tệp: dùng lại bản mới đã chép.
    const daCo = so.find((x) => x.cu === t.khoa && !x.daXoa)?.moi;
    const u = /(?:^|\/)(u\d+)\//.exec(t.khoa)?.[1];
    const moi = daCo ?? `nhac-rieng/${u ? `${u}/` : ''}${randomBytes(12).toString('hex')}${path.extname(t.khoa) || '.mp3'}`;
    const { buf, contentType } = await doc(t.khoa);
    if (!buf.length) { console.error(`✗ #${t.id} tệp cũ rỗng — bỏ qua`); ma = 1; continue; }
    if (!daCo) {
      await kho.put(moi, buf, contentType);
      if (md5((await doc(moi)).buf) !== md5(buf)) { console.error(`✗ #${t.id} đọc lại không khớp — bỏ qua, CSDL giữ nguyên`); await kho.delete(moi); ma = 1; continue; }
    }
    so.push({ id: t.id, cu: t.khoa, moi }); ghiSo();
    const urlCu = kho.publicUrl(t.khoa);
    await prisma.$transaction([
      prisma.musicTrack.update({ where: { id: t.id }, data: { localPath: moi, fileSize: BigInt(buf.length), ...(kho.keyFromUrl(t.audioUrl) ? { audioUrl: null } : {}) } }),
      prisma.song.updateMany({ where: { audioUrl: urlCu }, data: { audioUrl: kho.publicUrl(moi) } }),
    ]);
    console.log(`✓ #${t.id} ${t.title} (${(buf.length / 1048576).toFixed(1)} MB)`);
  }
  console.log(CHEP ? 'Xong phần chép, tệp cũ còn nguyên. Chạy tiếp với --kiem.' : 'Chạy thử, chưa ghi gì. Thêm --chep để chuyển.');
}
await prisma.$disconnect();
process.exit(ma);
