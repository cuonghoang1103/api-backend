/** npx tsx --test frontend/src/components/chuDeMua/v2/lichTro.test.ts */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { it } from 'node:test';
import { BUOC, DS_TRO, doiTro } from './lichTro';
import { TRO_NUT, buocNut, daiTro, gocVo, xNut } from './lichTroNut';

import { DANG } from '../../cuongmini/dang';
const KHUNG = Object.fromEntries(Object.entries(DANG).map(([k, ds]) => [k, ds.map((_, i) => i)]));
it('mọi bước dùng đúng khung robot có, robot không ra ngoài cảnh, không bước nào nhanh hơn 150 ms', () => { for (const t of DS_TRO) { assert.ok(BUOC[t].length >= 4); for (const b of BUOC[t]) { assert.ok((KHUNG[b.dang] as number[]).includes(b.khung), `${t} ${b.dang} ${b.khung}`); assert.ok(b.x >= 0 && b.x + 52 <= 108, `${t} x ${b.x}`); assert.ok(b.ms >= 150); assert.ok((b.truot ?? 0) <= Math.max(b.ms, 180)); } } });
it('người tuyết chỉ cao dần rồi tan; mỗi giây không quá ba lần dựng lại trên trung bình', () => { let m = 0; for (const b of BUOC.tuyet) if (b.muc !== undefined) { assert.ok(b.muc >= m && b.muc <= 5); m = b.muc; } assert.equal(m, 5); assert.equal(BUOC.tuyet.at(-1)!.muc, undefined); for (const t of DS_TRO) assert.ok(BUOC[t].length / (BUOC[t].reduce((a, b) => a + b.ms, 0) / 1000) < 3, t); });
it('đổi trò không lặp trò vừa chơi', () => { for (const t of DS_TRO) for (const r of [0, 0.34, 0.67, 0.999]) assert.notEqual(doiTro(t, r), t); });
it('robot không đặt hoạt ảnh lên svg, không vòng lặp', () => { const css = readFileSync(new URL('./cuongMini.module.css', import.meta.url), 'utf8'); assert.doesNotMatch(css, /svg[^{,]*\{[^}]*animation/); assert.doesNotMatch(readFileSync(new URL('./CuongMiniDong.tsx', import.meta.url), 'utf8'), /requestAnimationFrame|setInterval/); });
it('trò trên nút trợ lý: robot nằm trong nút 80 px, trượt xong về chỗ cũ, cầu tuyết vỡ ở mép màn', () => {
  for (const t of TRO_NUT) { const x = buocNut(t).map((b) => xNut(t, b.x)); if (t === 'truot') { assert.ok(Math.min(...x) >= -6 && Math.max(...x) <= 34); assert.equal(x[0], x.at(-1)); } else assert.ok(x.every((v) => v >= 0 && v + 52 <= 80)); assert.ok(daiTro(t) >= 4000 && daiTro(t) <= 16_000, t); }
  for (const r of [0, 0.5, 0.999]) { const [x, y] = gocVo(1400, 850, 1440, 900, 64, r); assert.ok((x < 60 || x > 1380) && y >= 64 && y <= 900 && Math.hypot(x - 1400, y - 850) > 240); }
  const css = readFileSync(new URL('./troTrenNut.module.css', import.meta.url), 'utf8'); assert.match(css, /pointer-events: none/); assert.doesNotMatch(css, /infinite|svg[^{,]*\{[^}]*animation/);
});
