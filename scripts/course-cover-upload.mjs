/**
 * course-cover-upload.mjs — đẩy ảnh bìa ĐÃ DỰNG SẴN lên R2.
 * ─────────────────────────────────────────────────────────────────────────────
 * VÌ SAO CÓ FILE NÀY. `course-cover.mjs` làm ba việc trong container: kéo logo
 * từ cdn.simpleicons.org → vẽ SVG bằng sharp (cần font DejaVu Sans) → đẩy R2.
 * Ba việc, ba chỗ có thể chết, và nó đã chết câm nhiều lần: script chạy đủ,
 * deploy xanh, smoke-test sạch, mà redis.png vẫn 404 trên R2. Ảnh bìa của
 * postgresql/typescript/nextjs làm được là vì HỒI ĐÓ container còn ra được
 * CDN kia; các khoá làm sau thì không.
 *
 * File này giữ lại đúng MỘT việc: đọc PNG trên đĩa rồi PUT lên R2. Không mạng
 * ngoài, không sharp, không font, không SVG. Ảnh đã dựng sẵn ở scripts/covers/
 * bằng `course-cover-offline.mjs` — cùng bố cục, cùng bộ với ảnh cũ.
 *
 * ⚠️ THAY ảnh cũ thì PHẢI bump `?v=` trong thumbnailUrl của khoá, nếu không
 * không ai thấy ảnh mới. PUT ở dưới đặt `max-age=31536000, immutable`, nên
 * trình duyệt và biên Cloudflare giữ ảnh cũ MỘT NĂM. Thêm ảnh MỚI thì không
 * cần gì — lần gọi đầu đã là 200 và 200 được cache, đúng như mong muốn.
 *
 * 26/08/2026: 19 ảnh đẩy lên thành công mà trang vẫn vỡ ảnh, vì URL đã bị gọi
 * hàng chục lần lúc còn 404 và biên Cloudflare cache luôn cái 404 đó. Phải vào
 * dashboard Purge Everything mới hiện. Từ đó mọi thumbnailUrl mang `?v=3`.
 *
 * PHẢI chạy trong container backend (cần biến R2_*):
 *   docker exec cuonghoangdev_backend node scripts/course-cover-upload.mjs
 *   docker exec cuonghoangdev_backend node scripts/course-cover-upload.mjs --slug redis
 *   docker exec cuonghoangdev_backend node scripts/course-cover-upload.mjs --dry
 *   # từ máy local (khoá R2 thật trong .env), tiền tố mới, không ghi đè:
 *   node --env-file=.env scripts/course-cover-upload.mjs --slug nestjs --tien-to images/course-covers/v2-2012/
 */
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const val = (f, d) => { const i = args.indexOf(f); return i >= 0 ? args[i + 1] : d; };
const has = (f) => args.includes(f);
const ONLY = val('--slug', null);
const DRY = has('--dry');
const XOA_RAC = has('--xoa-rac');
// --tien-to <khoá>/ (21/12/2026, ANHWEB2012): đẩy vào tiền tố MỚI thay vì `images/course-covers/` — dùng khi URL cũ đã bị
// GET lúc còn 404 (biên Cloudflare có thể đã nhớ 404). Có --tien-to thì KHÔNG BAO GIỜ ghi đè: HeadObject trước, có rồi ⇒ bỏ qua.
const TIEN_TO = (val('--tien-to', 'images/course-covers/') || '').replace(/^\/+/, '').replace(/\/?$/, '/');
const KHONG_DE = has('--tien-to');
const DIR = val('--dir', fileURLToPath(new URL('./covers', import.meta.url)));

if (!existsSync(DIR)) {
  console.error(`✗ không thấy thư mục ảnh: ${DIR}`);
  console.error('  Ảnh nằm ở scripts/covers/ — thư mục scripts/ CÓ được tầng runner của');
  console.error('  Dockerfile.backend chép vào ảnh chạy (assets/ thì KHÔNG).');
  process.exit(1);
}

// ⛔ BỎ FILE `._*`. macOS gói kèm AppleDouble (resource fork) khi tar, nên
// một cú `tar czf - scripts/covers | ssh …` từ Mac đẩy lên R2 cả 19 file rác
// `._redis.png` 0,2 KB bên cạnh 19 ảnh thật — đo thật 26/08, log báo "38 ảnh".
// Chúng vô hại với trang web (thumbnailUrl trỏ `redis.png`) nhưng làm bẩn
// bucket. Lọc ở đây để nguồn nào đưa file vào cũng sạch; phía Mac thì đặt
// COPYFILE_DISABLE=1 trước `tar`.
const files = readdirSync(DIR)
  .filter((f) => f.endsWith('.png') && !f.startsWith('._'))
  .filter((f) => !ONLY || f === `${ONLY}.png`);
if (!files.length) { console.error(`✗ không có PNG nào trong ${DIR}`); process.exit(1); }

// Thiếu biến thì nói ngay tên biến thiếu, đừng để AWS SDK ném lỗi khó đọc.
const CAN = ['R2_ENDPOINT_URL', 'R2_ACCESS_KEY_ID', 'R2_SECRET_ACCESS_KEY', 'R2_BUCKET_NAME'];
const thieu = CAN.filter((k) => !process.env[k]);
if (thieu.length && !DRY) {
  console.error(`✗ thiếu biến môi trường: ${thieu.join(', ')}`);
  console.error('  Script này phải chạy TRONG container backend, không phải trên máy trần.');
  process.exit(1);
}

const s3 = DRY ? null : new S3Client({
  region: process.env.R2_REGION || 'auto',
  endpoint: process.env.R2_ENDPOINT_URL,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
  },
});

// --xoa-rac: dọn những `._*.png` đã lỡ đẩy lên. Danh sách suy từ chính tên
// ảnh thật, nên không cần liệt kê bucket và không thể xoá nhầm ảnh thật.
if (XOA_RAC && !DRY) {
  const { DeleteObjectsCommand } = await import('@aws-sdk/client-s3');
  const Objects = files.map((f) => ({ Key: `images/course-covers/._${f}` }));
  const r = await s3.send(new DeleteObjectsCommand({
    Bucket: process.env.R2_BUCKET_NAME, Delete: { Objects, Quiet: false },
  }));
  console.log(`· dọn rác: xoá ${(r.Deleted || []).length} file ._*.png`);
  for (const e of r.Errors || []) console.error(`  ✗ ${e.Key}: ${e.Message}`);
}

let ok = 0, loi = 0;
for (const f of files.sort()) {
  const slug = f.replace(/\.png$/, '');
  const key = `${TIEN_TO}${f}`;
  const body = readFileSync(path.join(DIR, f));
  if (DRY) { console.log(`DRY ${slug.padEnd(26)} ${(body.length / 1024).toFixed(1)} KB → ${key}`); ok++; continue; }
  try {
    if (KHONG_DE) {
      const { HeadObjectCommand } = await import('@aws-sdk/client-s3');
      const co = await s3.send(new HeadObjectCommand({ Bucket: process.env.R2_BUCKET_NAME, Key: key }))
        .then(() => true, (e) => { if (e?.$metadata?.httpStatusCode === 404 || e?.name === 'NotFound') return false; throw e; });
      if (co) { console.log(`= ${slug.padEnd(26)} đã có ${key} — không ghi đè`); ok++; continue; }
    }
    await s3.send(new PutObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME,
      Key: key,
      Body: body,
      ContentType: 'image/png',
      CacheControl: 'public, max-age=31536000, immutable',
    }));
    console.log(`✓ ${slug.padEnd(26)} ${(body.length / 1024).toFixed(1).padStart(6)} KB → ${key}`);
    ok++;
  } catch (e) {
    console.error(`✗ ${slug}: ${e.name} — ${e.message}`);
    loi++;
  }
}

const base = (process.env.R2_PUBLIC_URL || '').replace(/\/$/, '');
console.log(`\n${ok} ảnh đã đẩy · ${loi} lỗi`);
if (ok && base) console.log(`Kiểm (SAU khi đẩy): ${base}/${TIEN_TO}${files[0]}`);
process.exit(loi > 0 ? 1 : 0);
