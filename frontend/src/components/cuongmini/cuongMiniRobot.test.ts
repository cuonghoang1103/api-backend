/** npx tsx --test frontend/src/components/cuongmini/cuongMiniRobot.test.ts */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { it } from 'node:test';
import { chonViec, huongNhin, nghiGiua } from './dieuKhienRobot';

const css = fs.readFileSync(new URL('./cuongMiniRobot.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const hinh = fs.readFileSync(new URL('./hinhRobot.tsx', import.meta.url), 'utf8');
it('việc lúc rảnh: không lặp việc vừa làm, hứng tuyết chỉ có mùa đông, nghỉ thưa', () => {
  for (let i = 0; i < 100; i += 1) { assert.notEqual(chonViec('sach', true, i / 100), 'sach'); assert.notEqual(chonViec(null, false, i / 100), 'tuyet'); }
  assert.ok(Array.from({ length: 100 }, (_, i) => chonViec(null, true, i / 100)).includes('tuyet')); assert.ok(nghiGiua(false, 0) >= 15_000 && nghiGiua(true, 0) >= 5_000);
});
it('mắt nhìn theo chuột trong khoảng nhỏ, xa quá thì nhìn thẳng', () => { assert.deepEqual(huongNhin(2000, 0), [0, 0]); const [x, y] = huongNhin(300, -300); assert.ok(x > 0 && x <= 3 && y < 0 && y >= -2.1); });
it('nhẹ máy: keyframes chỉ có transform và opacity, translate không dùng phần trăm, không chọn phần tử trong svg để chạy hoạt hình', () => {
  for (const k of css.matchAll(/@keyframes (cmr-(?!fab)[\w-]+) \{([\s\S]*?\})\s*\}/g)) for (const t of k[2].matchAll(/([a-z-]+)\s*:/g)) assert.match(t[1], /^(transform|opacity)$/, `${k[1]}: ${t[1]}`);
  assert.ok(!/translate[XY]?\([^)]*[\d.]%/.test(css)); assert.ok(!/cmr-[\w-]+ (?:svg|path|rect|circle|ellipse|g)\b[^{]*\{[^}]*animation:/.test(css));
  assert.ok(!/<(?:g|path|rect|circle|ellipse)[^>]*className/.test(hinh), 'phần cử động phải là <Lop>, không gắn lớp vào phần tử svg');
});
it('mọi hoạt hình vô hạn chỉ thuộc lúc nghĩ hoặc lúc trả lời', () => {
  const vo = [...css.matchAll(/([^{}]+)\{[^{}]*infinite[^{}]*\}/g)].map((m) => m[1].trim());
  assert.deepEqual(vo.filter((x) => !/nghi|noi|cmr-den|cmr-mieng|cmr-viet|cmr-dong|cmr-nhap/.test(x)), []);
});
