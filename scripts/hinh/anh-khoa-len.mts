/**
 * Đẩy ảnh minh hoạ BÀI KHOÁ HỌC (/courses) vẽ bằng app Gemini lên R2 (29/11/2026).
 * Tên tệp tải về: `~/Downloads/kh-<slug khoá>__<id ảnh>.png` (Claude điều khiển Chrome đặt tên).
 * Mỗi ảnh: thu về rộng ≤ 1280 px (giữ tỉ lệ, nền trắng), webp q82 ⇒ `images/courses/<slug>/<id>.webp`
 * ⇒ dời vào `~/Downloads/gemini-anh-da-len/`. Bài web trỏ `https://media.cuongthai.com/images/courses/<slug>/<id>.webp`.
 * ⚠ CDN nhớ cả 404: chỉ deploy bài trỏ tới ảnh SAU KHI ảnh đã lên (curl kiểm 200).
 *   npx tsx scripts/hinh/anh-khoa-len.mts [thư mục]
 */
import 'dotenv/config';
import { existsSync, mkdirSync, readdirSync, renameSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import { putObject } from '../../src/config/r2.js';

const DIR = process.argv[2] ?? path.join(os.homedir(), 'Downloads');
const XONG = path.join(DIR, 'gemini-anh-da-len'); mkdirSync(XONG, { recursive: true });
const MAU = /^kh-([a-z0-9-]+)__([a-z0-9-]+)( \(\d+\))?\.(png|jpe?g|webp)$/i;
let len = 0;
for (const f of existsSync(DIR) ? readdirSync(DIR).filter((x) => MAU.test(x)) : []) {
  const [, slug, id] = f.match(MAU)!;
  const webp = await sharp(path.join(DIR, f))
    .flatten({ background: '#ffffff' })
    .resize({ width: 1280, withoutEnlargement: true })
    .webp({ quality: 82 }).toBuffer();
  await putObject(`images/courses/${slug}/${id}.webp`, webp, 'image/webp');
  renameSync(path.join(DIR, f), path.join(XONG, f));
  len++; console.log(`↑ ${slug}/${id} (${(webp.length / 1024).toFixed(1)} KB)`);
}
console.log(`✓ đẩy ${len} ảnh khoá học`);
