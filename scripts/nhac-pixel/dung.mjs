/**
 * Dựng hình pixel của trang nhạc ra frontend/public/nhac-pixel. Chạy lại khi sửa hình:  node scripts/nhac-pixel/dung.mjs
 * Mỗi con là một dải 8 khung nằm ngang; bìa là tấm 3 cột (bảng màu) × 9 hàng (loại nhạc) ở ba cỡ lưới 44, 88, 132.
 */
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CAC_LOAI, bia } from './bia.mjs';
import { xep } from './may-ve.mjs';
import { chim, dia, gau, meo, mini, miniDau, not } from './nhan-vat.mjs';
const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), RA = path.join(GOC, 'frontend/public/nhac-pixel'), sharp = createRequire(path.join(GOC, 'package.json'))('sharp');
fs.mkdirSync(RA, { recursive: true });
const luu = async (ten, ds, cot) => { const x = xep(ds, cot), f = path.join(RA, `${ten}.png`); await sharp(x.b, { raw: { width: x.w, height: x.h, channels: 4 } }).png({ palette: true, colours: 256, dither: 0, compressionLevel: 9, effort: 10 }).toFile(f); console.log(ten, `${x.w}×${x.h}`, (fs.statSync(f).size / 1024).toFixed(1) + ' KB'); };
const K = [0, 1, 2, 3, 4, 5, 6, 7];
for (const [ten, f] of Object.entries({ mini, 'mini-dau': miniDau, gau, meo, chim, dia })) await luu(ten, K.map(f));
await luu('not', [not()]);
for (const k of [1, 2, 3]) await luu(`bia-${44 * k}`, CAC_LOAI.flatMap((l) => [0, 1, 2].map((v) => bia(l, v, k))), 3);
