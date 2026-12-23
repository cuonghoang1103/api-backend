/** npx tsx --test frontend/src/components/music/pixel/loaiBia.test.ts */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { it } from 'node:test';
import { CAC_LOAI, chonTam, loaiBia, oBia } from './loaiBia';

const b = (title: string, o: object = {}) => loaiBia({ id: 7, title, artist: 'Ai đó', ...o });
it('loại bìa theo mục, thẻ, tên bài, rồi ngôn ngữ', () => {
  assert.equal(b('Bay phòng', { category: 'REMIX' }), 'remix'); assert.equal(b('Lạc trôi (Remix)'), 'remix'); assert.equal(b('Chopin, Nocturne số 5'), 'piano'); assert.equal(b('x', { tamTrang: 'ngu,khong-loi' }), 'piano');
  assert.equal(b('Bên hiên nhà (Acoustic)'), 'dan'); assert.equal(b('月亮代表我的心', { artist: '' }), 'nui'); assert.equal(b('abc', { artist: '', language: 'zh' }), 'nui'); assert.ok(['den', 'sen', 'dan', 'bien'].includes(b('Trống vắng')));
});
it('cùng một bài luôn ra cùng một ô; nhiều bài thì rải đều, không dồn vào một hình', () => {
  assert.deepEqual(oBia({ id: '12', title: 'a' }), oBia({ id: 12, title: 'a' })); const dem = new Map<string, number>(); for (let i = 0; i < 120; i++) { const k = oBia({ id: i, title: 'Mưa đầu mùa' }).join(); dem.set(k, (dem.get(k) ?? 0) + 1); }
  assert.ok(dem.size >= 10, String(dem.size)); assert.ok(Math.max(...dem.values()) < 30);
});
it('ô nào cũng nằm trong tấm; thứ tự loại khớp tệp vẽ; cỡ hiện là bội số nguyên của lưới', () => {
  const ve = readFileSync(new URL('../../../../../scripts/nhac-pixel/bia.mjs', import.meta.url), 'utf8'), ds = /CAC_LOAI = \[([^\]]+)\]/.exec(ve)![1].replace(/['\s]/g, '').split(','); assert.deepEqual([...CAC_LOAI], ds);
  for (const co of [32, 36, 40, 44, 48, 56, 67, 80, 88, 176, 300]) { const { tam, hien } = chonTam(co); assert.ok(hien >= co); assert.ok(Number.isInteger((hien * 2) / tam), `${co} → ${hien}/${tam}`); }
});
