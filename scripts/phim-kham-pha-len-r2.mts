/**
 * Đẩy một phim Khám phá lên R2, KHÔNG ghi đè tệp đã có.
 *   DOTENV_CONFIG_PATH=<.env> npx tsx scripts/phim-kham-pha-len-r2.mts <phim.mp4> videos/kham-pha/<slug>-<băm>.mp4
 * Rồi mới chạy scripts/kham-pha-dang.mjs: CDN nhớ cả lỗi 404, nên không được mở địa chỉ trước khi tệp có thật.
 */
import 'dotenv/config';
import { readFile, stat } from 'node:fs/promises';
import { headObject, putObject } from '../src/config/r2.js';

const [tep, khoa] = process.argv.slice(2);
if (!tep || !khoa || !/^videos\/kham-pha\/[a-z0-9-]+\.mp4$/.test(khoa)) { console.error('Dùng: <phim.mp4> videos/kham-pha/<tên>.mp4'); process.exit(2); }
const co = (await stat(tep)).size;
const cu = await headObject(khoa);
if (cu) { console.log(cu.size === co ? `✓ đã có sẵn ${khoa}` : `✗ ${khoa} đã có, cỡ khác — không ghi đè`); process.exit(cu.size === co ? 0 : 1); }
await putObject(khoa, await readFile(tep), 'video/mp4', 'public, max-age=31536000, immutable');
const h = await headObject(khoa);
if (h?.size !== co) { console.error('✗ cỡ trên kho không khớp'); process.exit(1); }
console.log(`✓ ${khoa} (${h.size} B)`);
