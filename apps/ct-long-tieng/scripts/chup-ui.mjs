/**
 * Chụp ĐỦ màn hình để soát giao diện (trang chủ, thư viện, hàng việc, trình phát, trình dựng + tab, hộp xuất, cài đặt,
 * lịch đăng; sáng + tối) — app THỬ: userData trong /tmp, cửa sổ tàng hình (CTLT_AN_CUA_SO=1), không đụng dữ liệu thật.
 *   npm run build && node scripts/chup-ui.mjs <thư mục ảnh>
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import electronPath from 'electron';

const goc = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ra = path.resolve(process.argv[2] ?? path.join(os.tmpdir(), 'ctlt-chup-ui'));
const ud = fs.mkdtempSync(path.join('/tmp', 'ctlt-chup-ud-'));
fs.mkdirSync(ra, { recursive: true });
const r = spawnSync(electronPath, [goc, '--mock'], {
  stdio: 'inherit',
  env: {
    ...process.env, CTLT_CHUP: ra, CTLT_CHUP_DU: '1', CTLT_USER_DATA: ud, CTLT_AN_CUA_SO: '1',
    CTLT_MOCK_MA: 'ctlt_anhchupmau01', TMPDIR: ud,
  },
  timeout: 420_000,
});
fs.rmSync(ud, { recursive: true, force: true });
console.log(`Ảnh: ${ra}`);
process.exit(r.status ?? 1);
