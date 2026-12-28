/** Từ gốc repo: npx tsx --test frontend/src/lib/khongLoMaNguon.test.ts — bản đồ mã nguồn (.js.map) không được ra ngoài. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const FE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const require = createRequire(import.meta.url);

/** @sentry/nextjs 7 đọc `hideSourceMaps` ở tham số THỨ BA (hoặc khoá `sentry` của cấu hình), không phải thứ hai. */
test('withSentryConfig nhận hideSourceMaps đúng chỗ', () => {
  const goc = require.resolve('@sentry/nextjs', { paths: [FE] });
  const that = require(goc) as { withSentryConfig: (...a: unknown[]) => unknown };
  const cu = that.withSentryConfig;
  let thamSo: unknown[] = [];
  const gia = new Proxy(that, { get: (o, k) => (k === 'withSentryConfig' ? (...a: unknown[]) => { thamSo = a; return cu(...a); } : Reflect.get(o, k)) });
  const nho = require.cache[goc]!;
  const giu = nho.exports;
  nho.exports = gia;
  try {
    const cau = path.join(FE, 'next.config.js');
    delete require.cache[cau];
    require(cau);
  } finally { nho.exports = giu; }
  assert.equal((thamSo[2] as { hideSourceMaps?: boolean } | undefined)?.hideSourceMaps, true, 'đặt ở tham số thứ hai là bị bỏ qua, không có cảnh báo nào');
});

test('Dockerfile xoá .map khỏi static TRƯỚC khi chép sang ảnh chạy', () => {
  const d = readFileSync(path.join(FE, 'Dockerfile'), 'utf8');
  const xoa = d.search(/^RUN find \.next\/static -type f -name '\*\.map' -delete/m);
  assert.ok(xoa > d.indexOf('npm run build') && xoa < d.indexOf('AS runner'), 'bước xoá phải nằm sau build, trước ảnh chạy');
});
