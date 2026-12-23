#!/usr/bin/env node
/**
 * ke-khai-slide.mjs — chụp bảng kê slide đang có THẬT trên R2 vào scripts/so-slide.json (đưa vào git).
 * Nhờ bảng này, scripts/kiem-slide.test.mjs kiểm được "bài gắn slide 11 mà bộ slide chỉ có 9 trang" không cần mạng.
 *
 *   npm run slide:ke-khai          # chạy sau MỖI lần tải slide mới lên R2, rồi commit so-slide.json
 *
 * CHỈ ĐỌC R2 (ListObjects). Tệp: { "academy/AUTH/v1/auth-07-5": 9, … } = số trang liên tục từ 001;
 * bộ nào thủng giữa chừng thì ghi danh sách số trang có thật.
 */
import { S3Client, ListObjectsV2Command } from '@aws-sdk/client-s3';
import fs from 'node:fs';

const thieu = ['R2_BUCKET_NAME', 'R2_ENDPOINT_URL', 'R2_ACCESS_KEY_ID', 'R2_SECRET_ACCESS_KEY'].filter((k) => !process.env[k]);
if (thieu.length) { console.error(`✗ thiếu env: ${thieu.join(', ')}`); process.exit(1); }
const s3 = new S3Client({ region: process.env.R2_REGION || 'auto', endpoint: process.env.R2_ENDPOINT_URL,
  credentials: { accessKeyId: process.env.R2_ACCESS_KEY_ID, secretAccessKey: process.env.R2_SECRET_ACCESS_KEY } });
const bo = new Map();
for (const Prefix of ['images/academy/', 'images/courses/']) {
  let t;
  do {
    const r = await s3.send(new ListObjectsV2Command({ Bucket: process.env.R2_BUCKET_NAME, Prefix, ContinuationToken: t }));
    for (const o of r.Contents ?? []) {
      const m = /^images\/(.+)\/(\d{3})\.webp$/.exec(o.Key);
      if (m) bo.set(m[1], [...(bo.get(m[1]) ?? []), Number(m[2])]);
    }
    t = r.NextContinuationToken;
  } while (t);
}
const ra = {};
for (const k of [...bo.keys()].sort()) {
  const s = bo.get(k).sort((a, b) => a - b);
  ra[k] = s[0] === 1 && s.at(-1) === s.length ? s.length : s;
}
const tep = new URL('./so-slide.json', import.meta.url);
const cu = fs.existsSync(tep) ? JSON.parse(fs.readFileSync(tep, 'utf8')) : {};
fs.writeFileSync(tep, `{\n${Object.entries(ra).map(([k, v]) => `${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n')}\n}\n`);
const moi = Object.keys(ra).filter((k) => JSON.stringify(ra[k]) !== JSON.stringify(cu[k])).length;
console.log(`✓ ${Object.keys(ra).length} bộ slide, ${Object.values(ra).reduce((a, v) => a + (Array.isArray(v) ? v.length : v), 0)} trang (${moi} bộ mới hoặc đổi).`);
