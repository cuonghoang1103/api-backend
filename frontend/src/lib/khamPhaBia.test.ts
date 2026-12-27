import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { RONG_BIA_VE, SLUG_CO_BIA, biaVe, srcSetBiaVe } from './khamPhaBia';

const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../public');
test('mỗi slug đã khai đều có đủ hai cỡ bìa trên đĩa', () => {
  for (const s of SLUG_CO_BIA) for (const r of RONG_BIA_VE) assert.ok(fs.existsSync(path.join(GOC, `images/kham-pha/${s}-${r}.webp`)), `${s}-${r}`);
  for (const s of SLUG_CO_BIA) assert.ok(fs.existsSync(path.join(GOC, `images/kham-pha/${s}-chia-se.jpg`)), `${s}-chia-se`);
});
test('mọi chủ đề Khám phá đều có bìa', async () => {
  const kho = (await import(path.resolve(GOC, '../../content/kham-pha/index.mjs'))) as { video: { slug: string }[] };
  for (const v of kho.video) assert.ok(biaVe(v.slug), `${v.slug} chưa có bìa`);
});
test('srcset đúng hai cỡ, ảnh khác thì bỏ qua', () => {
  assert.equal(srcSetBiaVe('/images/kham-pha/a-1280.webp'), '/images/kham-pha/a-640.webp 640w, /images/kham-pha/a-1280.webp 1280w');
  assert.equal(srcSetBiaVe('https://i.ytimg.com/vi/x/hqdefault.jpg'), null);
  assert.equal(biaVe('khong-co'), undefined);
});
