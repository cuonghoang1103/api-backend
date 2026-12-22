/** npx tsx --test frontend/src/lib/hopCaiApp.test.ts */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { choHienHopCai, coHopThoai } from './hopCaiApp';

test('hộp cài app: không hiện ở trang học, trang làm bài; vẫn hiện ở trang giới thiệu', () => {
  for (const p of ['/language/ja/dekiru', '/language/en/ielts/tap-3', '/language/zh/ch', '/academy/swe201c', '/courses/docker/learn/bai-1', '/exam/12', '/cv', '/hoc-tap/hom-nay']) assert.equal(choHienHopCai(p), false, p);
  for (const p of ['/', '/language', '/academy', '/courses', '/courses/docker', '/blog/x', '/languages', null]) assert.equal(choHienHopCai(p), true, String(p));
});

test('hộp cài app nhường mọi hộp thoại; màn chào mỗi ngày có aria-modal', () => {
  let hoi = '';
  assert.equal(coHopThoai({ querySelector: ((q: string) => { hoi = q; return {}; }) as Document['querySelector'] }), true);
  assert.match(hoi, /\[aria-modal="true"\]/);
  assert.match(readFileSync('frontend/src/components/sach-hoc/ChaoBuoiSang.tsx', 'utf8'), /role="dialog" aria-modal="true"/);
  assert.match(readFileSync('frontend/src/components/providers/PWAInstallPrompt.tsx', 'utf8'), /visible = dungTrang && !vuong/);
});

test('thanh trên của khoá sách: nút không co dưới chữ, thiếu chỗ thì bỏ nhãn theo bề ngang của thanh', () => {
  const css = readFileSync('frontend/src/components/sach-hoc/course.module.css', 'utf8');
  assert.match(css, /container: thanhkhoa \/ inline-size/);
  assert.match(css, /\.barInner > :not\(\.barTitle\) \{ flex-shrink: 0; \}/);
  assert.match(css, /@container thanhkhoa \(max-width: 1279px\) \{\s*\.barInner \.btnLabel \{ display: none; \}/);
});
