/**
 * huong-dan-game-len-r2.mjs — đẩy video hướng dẫn chơi (~30 s) của trò chơi CT Language lên R2 (bucket THẬT, cố ý):
 *   <thư mục>/<mã game>-<ja|zh|en>.mp4  →  videos/huong-dan-game/<phiên bản>/<mã game>-<nn>.mp4
 *
 *   node --env-file=.env scripts/huong-dan-game-len-r2.mjs --dir <thư mục mp4> --ban v1
 *
 * App iOS (`VideoHuongDanGameCTL.swift`) và web (`tro-choi/VideoHuongDan.tsx`) đọc cùng khoá này. Dựng lại video ⇒ dùng
 * PHIÊN BẢN mới (--ban v2) rồi đổi hằng phiên bản ở hai nơi — Cloudflare giữ bản cũ của khoá bị ghi đè.
 * ⚠️ Cloudflare nhớ cả 404 (cf-cache-status HIT): ai mở URL trước lúc tải lên ⇒ khoá đó trả 404 hàng giờ dù HEAD báo 200 —
 * 08/12/2026 dính ở v1 ⇒ lên v2. Script kiểm bằng GET (không chỉ HEAD). Tải lên TRƯỚC, mở URL SAU.
 * Chạy lại an toàn: đối tượng đã có cùng kích thước thì bỏ qua. In URL công khai + mã HTTP kiểm lại.
 */
import { S3Client, PutObjectCommand, HeadObjectCommand } from '@aws-sdk/client-s3';
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const val = (f) => { const i = args.indexOf(f); return i >= 0 ? args[i + 1] : undefined; };
const DIR = val('--dir');
const BAN = val('--ban') ?? 'v1';
if (!DIR) { console.error('cần --dir <thư mục chứa <mã>-<nn>.mp4>'); process.exit(1); }
if (process.env.STORAGE_SANDBOX === '1' || process.env.NODE_ENV === 'test') { console.error('✗ đang ở sandbox/test — script này cố ý ghi bucket thật'); process.exit(1); }
const required = ['R2_BUCKET_NAME', 'R2_ENDPOINT_URL', 'R2_ACCESS_KEY_ID', 'R2_SECRET_ACCESS_KEY', 'R2_PUBLIC_URL'];
const missing = required.filter((k) => !process.env[k]);
if (missing.length) { console.error(`✗ thiếu env: ${missing.join(', ')}`); process.exit(1); }

const s3 = new S3Client({
  region: process.env.R2_REGION || 'auto',
  endpoint: process.env.R2_ENDPOINT_URL,
  credentials: { accessKeyId: process.env.R2_ACCESS_KEY_ID, secretAccessKey: process.env.R2_SECRET_ACCESS_KEY },
});
const tep = fs.readdirSync(DIR).filter((f) => /^[a-z0-9-]+-(ja|zh|en)\.mp4$/.test(f)).sort();
if (!tep.length) { console.error(`✗ ${DIR} không có tệp <mã>-<nn>.mp4`); process.exit(1); }
const goc = 'https://media.cuongthai.com';
for (const f of tep) {
  const key = `videos/huong-dan-game/${BAN}/${f}`;
  const body = fs.readFileSync(path.join(DIR, f));
  let co = false;
  try { co = (await s3.send(new HeadObjectCommand({ Bucket: process.env.R2_BUCKET_NAME, Key: key }))).ContentLength === body.length; } catch { /* chưa có */ }
  if (!co) {
    await s3.send(new PutObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME, Key: key, Body: body, ContentType: 'video/mp4',
      CacheControl: 'public, max-age=31536000, immutable',
    }));
  }
  const url = `${goc}/${key}`;
  const r = await fetch(url);
  const nhan = Buffer.from(await r.arrayBuffer());
  const khop = r.ok && nhan.equals(body);
  console.log(`${co ? '=' : '↑'} ${url}  ${(body.length / 1e6).toFixed(2)} MB  HTTP ${r.status} ${khop ? '✓ đúng byte' : '✗ CDN trả khác tệp (404 bị nhớ?) — dùng --ban mới'}`);
}
