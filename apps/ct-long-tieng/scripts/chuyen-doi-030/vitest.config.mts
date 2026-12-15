/**
 * Cấu hình RIÊNG để sinh fixture dự án 0.3.0 bằng CHÍNH mã 0.3.0 (commit 996482a11).
 * `@ban/` trỏ vào thư mục `src` của bản 0.3.0 (biến CTLT_SRC_030) — xem README.md cạnh tệp này.
 */
import path from 'node:path';
import { defineConfig } from 'vitest/config';

const src = process.env.CTLT_SRC_030;
if (!src) throw new Error('Cần CTLT_SRC_030=<worktree 996482a11>/apps/ct-long-tieng/src');

export default defineConfig({
  root: path.resolve(__dirname, '../..'),
  resolve: { alias: [{ find: /^@ban\//, replacement: `${path.resolve(src)}/` }] },
  test: { include: ['scripts/chuyen-doi-030/sinh.test.ts'], environment: 'node', testTimeout: 120_000 },
});
