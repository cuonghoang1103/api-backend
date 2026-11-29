/**
 * Đẩy ảnh vẽ bằng APP GEMINI (gemini.google.com trên Chrome, hạn mức vẽ riêng với Antigravity) lên R2 (29/11/2026).
 * Ảnh tải về `~/Downloads/<tên ai-…>.png` (Claude điều khiển Chrome, tải bằng đúng tên trong scripts/hinh/ai/*.json).
 * Mỗi ảnh: kiểm tên có khai prompt ⇒ thu 384×384 webp nền trắng (y như ve-ai.mts) ⇒ `hoc/hinh/<tên>.webp` ⇒ dời vào `~/Downloads/gemini-anh-da-len/`.
 *   npx tsx scripts/hinh/gemini-web-len.mts [thư mục]      # một lượt
 *   npx tsx scripts/hinh/gemini-web-len.mts --ke 20        # in 20 tên ai-* tiếp theo còn thiếu trên R2 (theo thứ tự tệp) + prompt
 */
import 'dotenv/config';
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import { headObject, putObject } from '../../src/config/r2.js';

const DIR_AI = path.join(import.meta.dirname, 'ai');
const P: Record<string, string> = {};
for (const f of readdirSync(DIR_AI).filter((x) => x.endsWith('.json'))) Object.assign(P, JSON.parse(readFileSync(path.join(DIR_AI, f), 'utf8')));
const KHOA = (s: string) => `hoc/hinh/${s}.webp`;
const args = process.argv.slice(2);

if (args[0] === '--ke') {
  const n = Number(args[1] ?? 20); const bo = new Set(args.slice(2));
  const tu = JSON.parse(readFileSync(path.join(DIR_AI, 'tu-vung.json'), 'utf8')) as Record<string, string>;
  const ra: { ten: string; prompt: string }[] = [];
  for (const s of Object.keys(tu)) {
    if (ra.length >= n) break;
    if (bo.has(s) || (await headObject(KHOA(s)))) continue;
    ra.push({ ten: s, prompt: tu[s]! });
  }
  console.log(JSON.stringify(ra));
  process.exit(0);
}

const DIR = args[0] ?? path.join(os.homedir(), 'Downloads'); // Chrome tải thẳng vào ~/Downloads
const XONG = path.join(DIR, 'gemini-anh-da-len'); mkdirSync(XONG, { recursive: true });
let len = 0;
for (const f of existsSync(DIR) ? readdirSync(DIR).filter((x) => /^ai-[a-z0-9-]+( \(\d+\))?\.(png|jpe?g|webp)$/i.test(x)) : []) {
  const s = f.replace(/\.(png|jpe?g|webp)$/i, '').replace(/ \(\d+\)$/, '');
  if (!P[s]) { console.error(`✗ ${f}: tên không khớp prompt nào — bỏ qua`); continue; }
  const webp = await sharp(path.join(DIR, f)).resize(384, 384, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 1 } }).webp({ quality: 84 }).toBuffer();
  await putObject(KHOA(s), webp, 'image/webp');
  renameSync(path.join(DIR, f), path.join(XONG, f));
  len++; console.log(`↑ ${s} (${(webp.length / 1024).toFixed(1)} KB)`);
}
console.log(`✓ đẩy ${len} ảnh`);
