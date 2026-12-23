/** npx tsx --test frontend/src/components/chuDeMua/v2/lichTro.test.ts */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { it } from 'node:test';
import { BUOC, DS_TRO, doiTro } from './lichTro';
import { BO, BO_LE } from './boLe';
import { TRO_NUT, buocNut, daiTro, gocVo, lechCanh, xNut } from './lichTroNut';

const KHUNG = { dapTuyet: [0, 1, 3], truot: [0, 1, 2], ngoi: [0, 1], hungTuyet: [0, 1, 2, 3], cam: [0, 1] };
const MOI = Object.keys(BUOC) as (keyof typeof BUOC)[];
it('mọi bước dùng đúng khung robot có, robot không ra ngoài cảnh, không bước nào nhanh hơn 150 ms', () => { for (const t of MOI) { assert.ok(BUOC[t].length >= 4 || t === 'chaoCo' || t === 'camCo'); for (const b of BUOC[t]) { assert.ok((KHUNG[b.dang] as number[]).includes(b.khung), `${t} ${b.dang} ${b.khung}`); assert.ok(b.x >= 0 && b.x + 52 <= 108, `${t} x ${b.x}`); assert.ok(b.ms >= 150); assert.ok((b.truot ?? 0) <= Math.max(b.ms, 180)); } } });
it('người tuyết chỉ cao dần rồi tan; mỗi giây không quá ba lần dựng lại trên trung bình', () => { let m = 0; for (const b of BUOC.tuyet) if (b.muc !== undefined) { assert.ok(b.muc >= m && b.muc <= 5); m = b.muc; } assert.equal(m, 5); assert.equal(BUOC.tuyet.at(-1)!.muc, undefined); for (const t of DS_TRO) assert.ok(BUOC[t].length / (BUOC[t].reduce((a, b) => a + b.ms, 0) / 1000) < 3, t); });
it('mỗi mùa, mỗi lễ có ít nhất bốn trò riêng, không lễ nào đắp người tuyết ngoài mùa đông; trò trên nút là trò của mùa đó', () => {
  for (const [ten, b] of [...Object.entries(BO), ...Object.entries(BO_LE)]) { if (ten === 'quocLe') continue; assert.ok(b.tro.length >= 4, ten); if (b.dong !== 'tuyet') { assert.ok(!b.tro.some((t) => DS_TRO.includes(t)), ten); assert.ok(b.troNut.length >= 2, ten); } for (const t of b.troNut) { assert.ok(b.tro.includes(t), `${ten} ${t}`); const l = lechCanh(t); for (const q of BUOC[t]) assert.ok(q.x + l >= -16 && q.x + l + 52 <= 96, `${ten} ${t} ${q.x}`); } }
});
it('quốc lễ: không rơi, không đọng, không quét, không ném; phông không vẽ cờ mờ', () => { const q = BO_LE.quocLe!; assert.deepEqual([q.roi, q.dong, q.bay, q.day, q.canvas], [null, null, null, null, null]); assert.deepEqual([...q.tro, ...q.troNut], ['chaoCo', 'camCo']); const v = readFileSync(new URL('./vePhong.ts', import.meta.url), 'utf8'); assert.doesNotMatch(v, /#da251d/i); });
it('đổi trò không lặp trò vừa chơi', () => { for (const t of DS_TRO) for (const r of [0, 0.34, 0.67, 0.999]) assert.notEqual(doiTro(t, DS_TRO, r), t); });
it('robot không đặt hoạt ảnh lên svg, không vòng lặp', () => { const css = readFileSync(new URL('./cuongMini.module.css', import.meta.url), 'utf8'); assert.doesNotMatch(css, /svg[^{,]*\{[^}]*animation/); assert.doesNotMatch(readFileSync(new URL('./CuongMiniDong.tsx', import.meta.url), 'utf8'), /requestAnimationFrame|setInterval/); });
it('trò trên nút trợ lý: robot nằm trong nút 80 px, trượt xong về chỗ cũ, cầu tuyết vỡ ở mép màn', () => {
  for (const t of TRO_NUT) { const x = buocNut(t).map((b) => xNut(t, b.x)); if (t === 'truot') { assert.ok(Math.min(...x) >= -6 && Math.max(...x) <= 34); assert.equal(x[0], x.at(-1)); } else assert.ok(x.every((v) => v >= 0 && v + 52 <= 80)); assert.ok(daiTro(t) >= 4000 && daiTro(t) <= 16_000, t); }
  for (const r of [0, 0.5, 0.999]) { const [x, y] = gocVo(1400, 850, 1440, 900, 64, r); assert.ok((x < 60 || x > 1380) && y >= 64 && y <= 900 && Math.hypot(x - 1400, y - 850) > 240); }
  const css = readFileSync(new URL('./troTrenNut.module.css', import.meta.url), 'utf8'); assert.match(css, /pointer-events: none/); assert.doesNotMatch(css, /infinite|svg[^{,]*\{[^}]*animation/);
});
